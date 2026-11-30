"""Collecte des annonces de location de Tecnocasa (appartements et villas).

Usage, depuis ai-service/ :
    .venv\\Scripts\\python -m scraping.tecnocasa --test
    .venv\\Scripts\\python -m scraping.tecnocasa
    .venv\\Scripts\\python -m scraping.tecnocasa --purge

Les adresses viennent du plan du site ; chaque fiche contient ses données en JSON. L'agence,
ses contacts, l'adresse exacte, les coordonnées et les photos ne sont jamais lus ni enregistrés.
Le titre et la description sont lus en mémoire seulement.
"""

import html
import json
import re
import sys
from collections import Counter
from datetime import date

from . import common, features
from .client import PoliteClient

SOURCE = "Tecnocasa"
DATA_DIR = common.DATA_DIR
CSV_NAME = "tecnocasa.csv"
STATE_NAME = "tecnocasa_etat.json"

HOSTS = {"www.tecnocasa.tn", "tecnocasa.tn"}
ROBOTS_URL = "https://www.tecnocasa.tn/robots.txt"
SITEMAP_URL = "https://www.tecnocasa.tn/sitemap/residentiel.xml.gz"
SITEMAP_MARKER = re.compile(r"<urlset|<loc>")
ESTATE = re.compile(r':estate="([^"]*)"')
# Contenu des annonces, écarté avant de chercher un contrôle anti-robot
LISTING_DATA = re.compile(r':estates?="[^"]*"')
AD_LINK = re.compile(r"https://www\.tecnocasa\.tn/louer/(appartement|villa)/([a-z0-9-]+)/[a-z0-9-]+/(\d+)\.html")
CATEGORIES = {"appartement": "appartements", "villa": "maisons-et-villas"}

# Villes du « Grand Tunis » de Tecnocasa ; les autres régions du site portent le nom du gouvernorat
GREATER_TUNIS = {
    "Tunis": ("ain-zaghouan", "aouina", "carthage", "el-menzah", "gammarth", "jardins-de-carthage", "la-goulette",
              "la-marsa", "lafayette-centre-ville", "le-bardo", "le-kram", "les-berges-du-lac", "manar",
              "mutuelleville", "sidi-bou-said"),
    "Ariana": ("ariana", "ennasr", "jardins-d-el-menzah", "la-soukra"),
    "Ben Arous": ("ben-arous", "borj-cedria", "bou-mhel-el-bassatine", "el-mourouj", "hammam-lif", "medina-jedida",
                  "megrine", "mornag", "rades"),
    "Manouba": ("la-manouba",),
}
# Ces quartiers du Menzah relèvent du gouvernorat de l'Ariana
ARIANA_DISTRICTS = re.compile(r"^el-menzah-[5-8](?!\d)")
NO_VALUE = re.compile(r"^(non|aucun[e]?|absent[e]?|pas |sans |0$)")


def ad_id(link):
    match = AD_LINK.fullmatch(link)
    return match.group(3) if match else link


class Store(common.Store):
    def __init__(self, directory):
        super().__init__(directory, CSV_NAME, STATE_NAME, features.SITE_COLUMNS, ad_id)


def sitemap_ads(xml):
    """Adresses des locations d'appartements et de villas, hors Grand Tunis d'abord."""
    links = [link.strip() for link in re.findall(r"<loc>(.*?)</loc>", xml, re.DOTALL)]
    ads = list(dict.fromkeys(link for link in links if AD_LINK.fullmatch(link)))
    return sorted(ads, key=lambda link: AD_LINK.fullmatch(link).group(2) == "grand-tunis")


def ad_data(page):
    match = ESTATE.search(page)
    return json.loads(html.unescape(match.group(1))) if match else None


def _slug(value):
    return str((value or {}).get("slug") or "")


def governorate(ad):
    province = _slug(ad.get("province"))
    if province == "grand-tunis":
        city, district = _slug(ad.get("city")), _slug(ad.get("district"))
        if ARIANA_DISTRICTS.match(district):
            return "Ariana"
        return next((name for name, cities in GREATER_TUNIS.items() if city in cities), "")
    if province == "cap-bon":
        return "Nabeul"
    return features.governorate_name(province)


def _declared(value):
    """Équipement d'après les champs de l'annonce : VRAI, FAUX ou vide s'ils ne disent rien."""
    text = features.plain(value).strip()
    if not text:
        return ""
    return "FAUX" if NO_VALUE.match(text) else "VRAI"


def _declared_furnished(value):
    text = features.plain(value).strip()
    if re.match(r"(non|vide|pas )", text):
        return "Non"
    return "Oui" if re.match(r"(oui|meuble|entierement meuble|totalement meuble)", text) else ""


def _floor(value, text):
    if isinstance(value, int):
        return str(value)
    declared = features.plain(value).strip()
    number = re.match(r"(\d{1,2})\b", declared)
    if number:
        return number.group(1)
    if declared in ("terre", "rez-de-chaussee", "rdc"):
        return "0"
    return features.floor(text)


def _number(value):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return int(number) if number.is_integer() else number


def judge(ad, link, today):
    """(ligne CSV, None) si l'annonce est retenue, sinon (None, motif)."""
    if not ad:
        return None, "annonce retirée"
    if _slug(ad.get("contract")) != "louer":
        return None, "vente"
    category = CATEGORIES.get(_slug(ad.get("type")))
    if not category:
        return None, "autre type de bien"

    # Le prix affiché fait foi : les données contiennent un montant même quand le site le masque
    shown = features.plain(str((ad.get("costs") or {}).get("price") or "").replace("\xa0", " "))
    if ad.get("private_negotiation") or not re.search(r"\d", re.sub(r"<[^>]*>", " ", shown)):
        return None, "loyer non affiché"
    if not re.search(r"/ ?mois\b", shown):
        return None, "loyer non mensuel"
    price = features.price_value(_number(ad.get("numeric_price")))
    if price is None:
        return None, "sans loyer"

    raw_title = str(ad.get("title") or "")
    raw_description = html.unescape(re.sub(r"<[^>]+>", " ", str(ad.get("description") or "")))
    title, description = features.plain(raw_title), features.plain(raw_description)
    text = f"{title}\n{description}"
    if features.SHORT_STAY.search(text):
        return None, "courte durée"

    kind = features.housing_type(category, title)
    low, high = features.SHARED_RENT_BOUNDS if kind in features.SHARED_TYPES else features.RENT_BOUNDS
    if not low <= price <= high:
        return None, "prix hors des loyers acceptés"

    details = ad.get("features") or {}
    # Le champ « Pièces » du site compte tantôt les chambres, tantôt le salon en plus : il est ignoré
    room_value, room_remark = features.rooms(kind, title, description, None)
    furnished = _declared_furnished(details.get("furnitured"))
    deduced_furnished = "" if furnished else features.furnished(title, description)
    surface = _number(ad.get("numeric_surface"))
    surface = str(int(surface)) if surface and surface >= 1 else ""
    deduced_surface = "" if surface else features.surface_from_text(text, shared=kind in features.SHARED_TYPES)

    equipments = {name: features.equipment(text, name) for name in features.EQUIPMENTS}
    declared = {
        "Climatisation": _declared(details.get("air_conditioning")),
        "Chauffage": _declared(details.get("heating")),
        "Ascenseur": _declared(details.get("elevator")),
        "Parking": _declared(details.get("car_places")) or _declared(details.get("box")),
    }
    # Le champ « chauffage » mentionne parfois la climatisation
    if "climatisation" in features.plain(details.get("heating")):
        declared["Climatisation"] = declared["Climatisation"] or "VRAI"
    equipments.update({name: value for name, value in declared.items() if value})

    remarks = [
        room_remark,
        "Surface d'après le texte" if deduced_surface else "",
        "Meublé d'après le texte" if deduced_furnished else "",
    ]
    district = (ad.get("district") or {}).get("title") or (ad.get("city") or {}).get("title")

    row = {
        "Date de collecte": today.strftime("%d/%m/%Y"),
        "Collecteur (initiales)": features.COLLECTOR,
        "Source": SOURCE,
        "Lien de l'annonce": link,
        # Dernière publication de l'annonce
        "Mois de l'annonce": str(ad.get("last_published_at") or "")[:7],
        "Gouvernorat": governorate(ad),
        "Ville ou quartier": str(district or "").strip(),
        "Type de logement": kind,
        "Nombre de pièces": room_value,
        "Meublé": furnished or deduced_furnished,
        "Loyer mensuel (DT)": price,
        "Surface (m²)": surface or deduced_surface,
        "Transport < 10 min": features.near_transport(text),
        **equipments,
        "Remarque": " ; ".join(r for r in remarks if r),
        "Étage": _floor(details.get("floor"), text),
        features.REFERENCE_COLUMN: features.reference_code(raw_title, raw_description),
    }
    return {column: row[column] for column in features.SITE_COLUMNS}, None


def read_sitemap(client):
    return sitemap_ads(client.get_page(SITEMAP_URL, marker=SITEMAP_MARKER) or "")


def read_ad(client, link, today):
    page = client.get_page(link, redirect_is_gone=True)
    return judge(ad_data(page) if page else None, link, today)


def collect(client, store, maximum, today, log=print, rejected=None):
    """Lit les annonces du plan du site non encore vues, jusqu'au maximum éventuel."""
    rejected = Counter() if rejected is None else rejected
    links = read_sitemap(client)
    todo = [link for link in links if ad_id(link) not in store.seen]
    log(f"{len(links)} annonces dans le plan du site, {len(todo)} à lire.")
    for number, link in enumerate(todo, 1):
        if maximum and store.total >= maximum:
            break
        row, reason = read_ad(client, link, today)
        if row:
            store.add(row)
        else:
            rejected[reason] += 1
        store.seen.add(ad_id(link))
        store.save()
        if number % 25 == 0:
            log(f"{number}/{len(todo)} lues, {store.total} retenues")
    return rejected


def test_sample(links, size=5):
    """Quelques annonces variées : régions différentes, une villa, puis le Grand Tunis."""
    parts = {link: AD_LINK.fullmatch(link).groups() for link in links}
    outside = [link for link in links if parts[link][1] != "grand-tunis"]
    inside = [link for link in links if parts[link][1] == "grand-tunis"]
    regions = list({parts[link][1]: link for link in outside if parts[link][0] == "appartement"}.values())[:2]
    villa = [link for link in outside if parts[link][0] == "villa"][:1]
    chosen = list(dict.fromkeys([*regions, *villa, *inside[:2]]))
    chosen += [link for link in links if link not in chosen]
    return chosen[:size]


def run_test(client, today, log=print):
    """Lit 5 annonces et affiche le résultat, sans rien écrire."""
    links = read_sitemap(client)
    sample = test_sample(links)
    log(f"\n{len(links)} annonces dans le plan du site, {len(sample)} lue(s)")
    for link in sample:
        row, reason = read_ad(client, link, today)
        log("")
        if row:
            common.show(row, log)
        else:
            log(f"  Écartée ({reason}) : {link}")


def make_client(**options):
    return PoliteClient(hosts=HOSTS, robots_url=ROBOTS_URL, marker=ESTATE, ignore=LISTING_DATA, **options)


def parse_arguments(argv):
    parser = common.parser("Collecte d'annonces de location Tecnocasa (usage académique).")
    parser.add_argument("--max", type=common.positive, default=None, help="nombre total d'annonces dans le CSV (défaut : toutes)")
    return parser.parse_args(argv)


def main(argv=None):
    args = parse_arguments(argv)
    client = make_client()
    return common.run(
        args,
        directory=DATA_DIR,
        names=(CSV_NAME, STATE_NAME),
        test=lambda: run_test(client, date.today()),
        open_store=lambda: Store(DATA_DIR),
        collect=lambda store, rejected: collect(client, store, args.max, date.today(), rejected=rejected),
    )


if __name__ == "__main__":
    sys.exit(main())
