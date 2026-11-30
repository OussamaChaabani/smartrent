"""Collecte des annonces de location d'immobiliere.tn (appartements et maisons, depuis 2025).

Usage, depuis ai-service/ :
    .venv\\Scripts\\python -m scraping.immobiliere --test
    .venv\\Scripts\\python -m scraping.immobiliere --max 600 --max-par-gouvernorat 100
    .venv\\Scripts\\python -m scraping.immobiliere --purge

La collecte se fait en deux temps : toutes les pages de liste, qui donnent la date, le loyer et
le gouvernorat, puis les fiches des annonces retenues, en servant d'abord les gouvernorats les
moins représentés. L'agence, ses contacts et les photos ne sont jamais lus ni enregistrés. Le
titre et la description sont lus en mémoire seulement.
"""

import html
import json
import re
import sys
from collections import Counter
from datetime import date

from . import common, features
from .client import PoliteClient

SOURCE = "immobiliere.tn"
DATA_DIR = common.DATA_DIR
CSV_NAME = "immobiliere.csv"
STATE_NAME = "immobiliere_etat.json"

HOSTS = {"immobiliere.tn", "www.immobiliere.tn"}
ROBOTS_URL = "https://immobiliere.tn/robots.txt"
LIST_URL = "https://immobiliere.tn/location/{category}?page={page}"
# Nom de la catégorie sur le site, puis dans les filtres communs
CATEGORIES = {"appartement": "appartements", "maison": "maisons-et-villas"}
AD_LINK = re.compile(r"https://immobiliere\.tn/annonce/[^\"'<>\s?#]+")
OLDEST = date(2025, 1, 1)
# Garde-fou contre une pagination sans fin
MAX_PAGES = 300

LIST_MARKER = re.compile(r'class="product-item"')
AD_MARKER = re.compile(r'"RealEstateListing"')
# Contenu des annonces, écarté avant de chercher un contrôle anti-robot
LISTING_DATA = re.compile(r'<script type="application/ld\+json">.*?</script>|>Description</h4>.*?</p>', re.DOTALL)
JSON_BLOCK = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.DOTALL)
NEXT_PAGE = re.compile(r'rel="next"')
# Le bloc de contact commence ici : rien n'est lu au-delà
CONTACT = re.compile(r"blog-comments-form|contact-card|Contact annonceur")
# Numéro tunisien (8 chiffres) écrit dans un titre, donc repris dans l'adresse de l'annonce
PHONE = re.compile(r"(?<!\d)[2-9]\d(?:[ .\-_/]{0,2}\d){6}(?!\d)")
PHONE_REASON = "numéro de téléphone dans le titre"


def ad_id(link):
    return link.rstrip("/").rsplit("/", 1)[-1]


class Store(common.Store):
    def __init__(self, directory):
        super().__init__(directory, CSV_NAME, STATE_NAME, features.SITE_COLUMNS, ad_id)
        self.pages = {category: self.state.get("pages", {}).get(category, 1) for category in CATEGORIES}
        self.finished = set(self.state.get("terminees", []))
        # Annonces repérées dans les listes, par identifiant
        self.candidates = self.state.get("candidates", {})

    def extra_state(self):
        return {"pages": self.pages, "terminees": sorted(self.finished), "candidates": self.candidates}


def _text(fragment):
    """Texte d'un morceau de page, une ligne par balise."""
    lines = html.unescape(re.sub(r"<[^>]+>", "\n", fragment or "")).split("\n")
    return "\n".join(line.strip() for line in lines if line.strip())


def _number(value):
    digits = re.sub(r"\s", "", str(value if value is not None else "")).replace(",", ".")
    try:
        number = float(digits)
    except ValueError:
        return None
    return int(number) if number.is_integer() else number


def list_cards(page, category):
    """Cartes d'une page de liste. Le nom de l'agence et la photo ne sont pas lus."""
    cards = []
    for block in re.split(r'<div class="product-item">', page)[1:]:
        link = AD_LINK.search(block)
        if not link:
            continue
        place = re.search(r'location\.png"\s+alt="([^"]*)"', block)
        governorate, _, district = html.unescape(place.group(1) if place else "").partition(",")
        published = re.search(r"\b(\d{2})/(\d{2})/(\d{4})\b", block)
        try:
            day = date(int(published.group(3)), int(published.group(2)), int(published.group(1))) if published else None
        except ValueError:
            day = None
        price = re.search(r'class="product-price">(.*?)</div>', block, re.DOTALL)
        title = re.search(r'\btitle="([^"]*)"', block)
        phone = bool(title and PHONE.search(html.unescape(title.group(1))))
        cards.append({
            **({"phone": True} if phone else {}),
            "link": link.group(0),
            "category": category,
            "governorate": features.governorate_name(governorate),
            "district": district.strip().title(),
            "date": day.isoformat() if day else "",
            "price": re.sub(r"\s+", " ", _text(price.group(1) if price else "")),
        })
    return cards


def card_rejection(card):
    """Motif d'écart connu dès la liste, sinon None."""
    if card.get("phone"):
        return PHONE_REASON
    if not card["date"]:
        return "date inconnue"
    if card["date"] < OLDEST.isoformat():
        return "annonce antérieure à 2025"
    price = features.plain(card["price"]).replace("\xa0", " ")
    amount = re.match(r"([\d ]+(?:[.,]\d+)?) ?(?:dt|tnd)", price)
    value = features.price_value(_number(amount.group(1))) if amount else None
    if value is None:
        return "sans loyer"
    if not re.search(r"/ ?mois\b", price):
        return "loyer non mensuel"
    # Bornes les plus larges : le type exact n'est connu qu'avec la fiche
    if not features.SHARED_RENT_BOUNDS[0] <= value <= features.RENT_BOUNDS[1]:
        return "prix hors des loyers acceptés"
    return None


def _section(page, title):
    """Contenu d'une rubrique de la fiche, jusqu'à la rubrique suivante ou au bloc de contact."""
    heading = f">{title}</h4>"
    start = page.find(heading)
    if start < 0:
        return ""
    rest = page[start + len(heading):]
    ends = [match.start() for match in (re.search(r"<h4\b", rest), CONTACT.search(rest)) if match]
    section = rest[: min(ends)] if ends else rest
    # Une balise coupée en fin de rubrique est écartée
    return re.sub(r"<[^<>]*$", "", section)


def ad_data(page):
    """Données utiles d'une fiche, ou None si elles manquent."""
    offer = None
    for block in JSON_BLOCK.findall(page):
        try:
            value = json.loads(block, strict=False)
        except ValueError:
            continue
        if isinstance(value, dict) and value.get("@type") == "Offer" and value.get("itemOffered"):
            offer = value
            break
    if offer is None:
        return None
    item = offer["itemOffered"]
    characteristics = _text(_section(page, "Caractéristiques")).split("\n")
    # La description des données structurées est tronquée : le texte complet est dans la page
    description = _text(_section(page, "Description")) or str(offer.get("description") or "")
    return {
        "title": str(offer.get("name") or ""),
        "description": description,
        "price": _number(offer.get("price")),
        "floor_size": _number((item.get("floorSize") or {}).get("value")),
        "characteristics": dict(zip(characteristics, characteristics[1:])),
        "equipments": [html.unescape(label) for label in
                       re.findall(r'<img[^>]*\balt="([^"]*)"', _section(page, "Équipements"))],
    }


def _surface(value):
    match = re.match(r"([\d ]+(?:[.,]\d+)?)", str(value if value is not None else ""))
    number = _number(match.group(1)) if match else None
    # 0, 1 et les autres valeurs minuscules tiennent lieu de « non renseigné »
    return str(int(number)) if number and number >= features.SURFACE_BOUNDS[0] else ""


def judge(ad, card, today):
    """(ligne CSV, None) si l'annonce est retenue, sinon (None, motif)."""
    if not ad:
        return None, "annonce retirée"
    price = features.price_value(ad.get("price"))
    if price is None:
        return None, "sans loyer"

    raw_title, raw_description = ad["title"], ad["description"]
    title, description = features.plain(raw_title), features.plain(raw_description)
    text = f"{title}\n{description}"
    if features.SHORT_STAY.search(text):
        return None, "courte durée"

    kind = features.housing_type(CATEGORIES[card["category"]], title)
    shared = kind in features.SHARED_TYPES
    low, high = features.SHARED_RENT_BOUNDS if shared else features.RENT_BOUNDS
    if not low <= price <= high:
        return None, "prix hors des loyers acceptés"

    fields = ad["characteristics"]
    room_value, room_remark = features.rooms(kind, title, description, fields.get("Chambres"))
    labels = features.plain("\n".join(ad["equipments"]))
    declared_furnished = "Oui" if re.search(r"^meuble", labels, re.MULTILINE) else ""
    deduced_furnished = "" if declared_furnished else features.furnished(title, description)

    surface = _surface(fields.get("Superficie Couverte"))
    surface_remark = ""
    if not surface:
        surface = _surface(ad.get("floor_size")) or _surface(fields.get("Superficie Totale"))
        if surface and kind == "Maison":
            surface_remark = "Surface totale, terrain possible"
    if not surface:
        surface = features.surface_from_text(text, shared=shared)
        surface_remark = "Surface d'après le texte" if surface else ""

    # Un équipement coché sur le site est présent ; sinon le texte décide
    equipments = {
        name: "VRAI" if re.search(rf"\b{word}\b", labels) else features.equipment(text, name)
        for name, word in features.EQUIPMENTS.items()
    }

    remarks = [room_remark, surface_remark, "Meublé d'après le texte" if deduced_furnished else ""]
    row = {
        "Date de collecte": today.strftime("%d/%m/%Y"),
        "Collecteur (initiales)": features.COLLECTOR,
        "Source": SOURCE,
        "Lien de l'annonce": card["link"],
        "Mois de l'annonce": card["date"][:7],
        "Gouvernorat": card["governorate"],
        "Ville ou quartier": card["district"],
        "Type de logement": kind,
        "Nombre de pièces": room_value,
        "Meublé": declared_furnished or deduced_furnished,
        "Loyer mensuel (DT)": price,
        "Surface (m²)": surface,
        "Transport < 10 min": features.near_transport(text),
        **equipments,
        "Remarque": " ; ".join(r for r in remarks if r),
        "Étage": features.floor(text),
        features.REFERENCE_COLUMN: features.reference_code(raw_title, raw_description),
    }
    return {column: row[column] for column in features.SITE_COLUMNS}, None


def read_list(client, category, page_number):
    """(cartes, y a-t-il une page suivante)."""
    page = client.get_page(LIST_URL.format(category=category, page=page_number), marker=LIST_MARKER)
    if page is None:
        return [], False
    return list_cards(page, category), bool(NEXT_PAGE.search(page))


def read_ad(client, card, today):
    page = client.get_page(card["link"], redirect_is_gone=True)
    if page is None:
        return None, "annonce retirée"
    data = ad_data(page)
    if data is None:
        return None, "fiche illisible"
    return judge(data, card, today)


def collect_lists(client, store, log, rejected):
    for category in CATEGORIES:
        while category not in store.finished:
            number = store.pages[category]
            cards, more = read_list(client, category, number)
            for card in cards:
                identifier = ad_id(card["link"])
                if identifier in store.seen or identifier in store.candidates:
                    continue
                reason = card_rejection(card)
                if reason:
                    rejected[reason] += 1
                    # L'identifiant reprend l'adresse : il n'est pas gardé s'il contient un numéro
                    if reason != PHONE_REASON:
                        store.seen.add(identifier)
                else:
                    store.candidates[identifier] = card
            store.pages[category] = number + 1
            if not more or not cards or number >= MAX_PAGES:
                store.finished.add(category)
            store.save()
            if number % 10 == 0 or category in store.finished:
                log(f"Liste « {category} » : {number} page(s) lue(s), {len(store.candidates)} annonce(s) à examiner")


def next_candidate(store, per_governorate):
    """L'annonce la plus récente du gouvernorat le moins représenté, hors quotas atteints."""
    available = [
        card for identifier, card in store.candidates.items()
        if identifier not in store.seen
        and not (per_governorate and store.by_governorate[card["governorate"]] >= per_governorate)
    ]
    if not available:
        return None
    fewest = min((store.by_governorate[card["governorate"]], card["governorate"]) for card in available)[1]
    return max((card for card in available if card["governorate"] == fewest),
               key=lambda card: (card["date"], card["link"]))


def collect(client, store, maximum, per_governorate, today, log=print, rejected=None):
    """Lit les listes, puis les fiches jusqu'au maximum, dans la limite du quota par gouvernorat."""
    rejected = Counter() if rejected is None else rejected
    collect_lists(client, store, log, rejected)
    read = 0
    while store.total < maximum:
        card = next_candidate(store, per_governorate)
        if card is None:
            break
        row, reason = read_ad(client, card, today)
        if row:
            store.add(row)
        else:
            rejected[reason] += 1
        store.seen.add(ad_id(card["link"]))
        store.save()
        read += 1
        if read % 25 == 0:
            log(f"{read} fiches lues, {store.total} retenues")
    return rejected


def test_sample(cards, size=5):
    """Quelques annonces retenues par la liste : gouvernorats différents et les deux catégories."""
    eligible = [card for card in cards if not card_rejection(card)]
    # La première annonce de chaque couple catégorie et gouvernorat, dans l'ordre de la liste
    varied = {}
    for card in eligible:
        varied.setdefault((card["category"], card["governorate"]), card)
    chosen = []
    for category, count in (("appartement", 3), ("maison", 2)):
        chosen += [card for (kind, _), card in varied.items() if kind == category][:count]
    chosen += [card for card in eligible if card not in chosen]
    return chosen[:size]


def run_test(client, today, log=print):
    """Lit la première page de chaque liste et 5 fiches, sans rien écrire."""
    cards = []
    for category in CATEGORIES:
        found, more = read_list(client, category, 1)
        log(f"Liste « {category} » : {len(found)} annonce(s) en page 1, page suivante : {'oui' if more else 'non'}")
        cards += found
    reasons = Counter(reason for reason in map(card_rejection, cards) if reason)
    if reasons:
        log("Écartées dès la liste : " + ", ".join(f"{k} {v}" for k, v in reasons.most_common()))
    for card in test_sample(cards):
        row, reason = read_ad(client, card, today)
        log("")
        if row:
            common.show(row, log)
        else:
            log(f"  Écartée ({reason}) : {card['link']}")


def make_client(**options):
    # Le site n'a pas de robots.txt (code 404) : rien n'est interdit ; tout autre échec arrête
    return PoliteClient(hosts=HOSTS, robots_url=ROBOTS_URL, marker=AD_MARKER, ignore=LISTING_DATA,
                        allow_missing_robots=True, **options)


def parse_arguments(argv):
    parser = common.parser("Collecte d'annonces de location immobiliere.tn (usage académique).")
    parser.add_argument("--max", type=common.positive, default=600, help="nombre total d'annonces dans le CSV (défaut : 600)")
    parser.add_argument("--max-par-gouvernorat", type=common.natural, default=100, help="0 : sans limite (défaut : 100)")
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
        collect=lambda store, rejected: collect(
            client, store, args.max, args.max_par_gouvernorat, date.today(), rejected=rejected),
    )


if __name__ == "__main__":
    sys.exit(main())
