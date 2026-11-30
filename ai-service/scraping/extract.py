"""Extraction des seules informations factuelles autorisées.

Le titre et la description sont lus en mémoire pour déduire quelques caractéristiques.
Ils ne sont jamais renvoyés, enregistrés ni affichés.
"""

import json
import re
import unicodedata
from urllib.parse import quote

from .client import NEXT_DATA

BASE_URL = "https://www.tayara.tn"
SOURCE = "Tayara"
COLLECTOR = "SCRAPER"

# Colonnes du Google Sheet de collecte manuelle, dans le même ordre, puis « Étage »
COLUMNS = [
    "Date de collecte", "Collecteur (initiales)", "Source", "Lien de l'annonce", "Mois de l'annonce",
    "Gouvernorat", "Ville ou quartier", "Type de logement", "Nombre de pièces", "Meublé",
    "Loyer mensuel (DT)", "Surface (m²)", "Transport < 10 min", "Climatisation", "Chauffage",
    "Parking", "Ascenseur", "Remarque", "Étage",
]

CATEGORIES = {"appartements": "Appartement", "maisons-et-villas": "Maison", "colocations": "Chambre en colocation"}
SHARED_TYPES = {"Chambre en colocation", "Foyer privé"}

# Loyers mensuels acceptés : en dehors, il s'agit d'une vente ou d'un prix fictif
RENT_BOUNDS = (150, 10_000)
SHARED_RENT_BOUNDS = (80, 1_500)

GOVERNORATES = [
    "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte", "Béja", "Jendouba",
    "Le Kef", "Siliana", "Sousse", "Monastir", "Mahdia", "Sfax", "Kairouan", "Kasserine",
    "Sidi Bouzid", "Gabès", "Médenine", "Tataouine", "Gafsa", "Tozeur", "Kébili",
]


def plain(text):
    """Minuscules sans accents, apostrophes et espaces unifiés."""
    decomposed = unicodedata.normalize("NFD", str(text or ""))
    without_accents = "".join(c for c in decomposed if not unicodedata.combining(c))
    return re.sub(r"[ \t]+", " ", without_accents.lower().replace("’", "'"))


_GOVERNORATE_KEYS = {re.sub(r"[^a-z]", "", plain(name)): name for name in GOVERNORATES}
_GOVERNORATE_KEYS.update({"mannouba": "Manouba", "lamanouba": "Manouba", "kef": "Le Kef", "elkef": "Le Kef"})


def governorate_name(value):
    return _GOVERNORATE_KEYS.get(re.sub(r"[^a-z]", "", plain(value)), "")


# --- Lecture des pages ------------------------------------------------------

def page_props(html):
    return json.loads(NEXT_DATA.search(html).group(1))["props"]["pageProps"]


def clean_link(path):
    """Adresse de l'annonce ; un titre contenant un numéro de téléphone est retiré du lien."""
    parts = path.strip("/").split("/")
    if len(parts) >= 2 and re.search(r"(\d[-_ .]*){8,}", parts[-2]):
        parts[-2] = "annonce"
    return f"{BASE_URL}/{quote('/'.join(parts), safe='/%')}/"


def listing_hits(html):
    """(annonces d'une page de résultats, nombre d'annonces nouvelles de la page)."""
    search = page_props(html)["searchedListingsAction"]
    links = {ad_id: path for path, ad_id in re.findall(r'href="(/item/[^"]+/([0-9a-f]{24})/)"', html)}
    hits = [
        {**hit, "link": clean_link(links[hit["id"]])}
        for hit in [*search.get("newHits", []), *search.get("premiumHits", [])]
        if hit.get("id") in links
    ]
    return hits, len(search.get("newHits", []))


def ad_details(html):
    return page_props(html).get("adDetails")


# --- Filtres ----------------------------------------------------------------

SHORT_STAY = re.compile(
    r"(par|/) ?(nuit|nuitee|jour|journee|semaine)s?\b|\bnuitees?\b|\ba la (nuitee|journee|semaine)\b"
    r"|\bvacances\b|\bestiva(l|le|ux|nt|nts)\b|\bsaisonni|\bcourte duree\b"
)
SALE = re.compile(r"\ba vendre\b|\bvente\b|\bvends?\b")
RENT = re.compile(r"\blouer\b|\blocation\b")
DEMAND = re.compile(r"^\W*(je |nous )?(re)?cherche (a louer|un appartement|une maison|un studio|un logement|une chambre|une location|une villa)")


def _price(value):
    return value if isinstance(value, (int, float)) and value > 0 else None


def list_rejection(hit):
    """Motif d'abandon visible dès la page de résultats (évite une requête), ou None."""
    price = _price(hit.get("price"))
    if price is None:
        return "sans loyer"
    if not SHARED_RENT_BOUNDS[0] <= price <= RENT_BOUNDS[1]:
        return "prix hors des loyers acceptés"
    title = plain(hit.get("title"))
    if SALE.search(title) and not RENT.search(title):
        return "vente"
    if DEMAND.search(title):
        return "demande de logement"
    if SHORT_STAY.search(f"{title}\n{plain(hit.get('description'))}"):
        return "courte durée"
    return None


# --- Caractéristiques déduites du texte --------------------------------------

def housing_type(category, title):
    if re.search(r"\bfoyer\b", title):
        return "Foyer privé"
    if category == "colocations" or re.search(r"\bcoloc|^\W*(une )?chambre (a louer|meublee)", title):
        return "Chambre en colocation"
    if category == "appartements" and re.search(r"\bstudio\b|\bs ?\+ ?0\b", title):
        return "Studio"
    return CATEGORIES[category]


def _rooms_label(count):
    if count == 0:
        return "S+0 / studio"
    return "S+4 ou plus" if count >= 4 else f"S+{count}"


def rooms(kind, title, description, bedrooms):
    """(valeur de la colonne, remarque)."""
    if kind in SHARED_TYPES:
        return "Une chambre", ""
    if kind == "Studio":
        return "S+0 / studio", ""
    # Dans le titre « s2 » est accepté ; dans la description, seulement « s+2 »
    for text, pattern in ((title, r"\bs ?\+? ?(\d)\b"), (description, r"\bs ?\+ ?(\d)\b")):
        found = {int(n) for n in re.findall(pattern, text)}
        if len(found) == 1:
            return _rooms_label(found.pop()), ""
        if found:
            return "", "Plusieurs types de pièces cités"
    if bedrooms and bedrooms.isdigit() and int(bedrooms) > 0:
        return _rooms_label(int(bedrooms)), "Pièces d'après le champ Chambres"
    return "", ""


def furnished(title, description):
    """Oui, Non, ou vide quand le texte ne le dit pas clairement."""
    unclear = r"\bmeuble[es]* ou (non|pas|vide)|\bvide ou meuble|\b(possibilite|option)\b[^.;\n]{0,25}\bmeuble|\bmeuble[es]* (sur demande|en option)"
    if re.search(unclear, f"{title}\n{description}"):
        return ""
    for text in (title, description):
        # Une cuisine meublée ne rend pas le logement meublé
        text = re.sub(r"\bcuisine[^.,;\n]{0,30}?meublee?s?\b", " ", text)
        if re.search(r"\b(semi|partiellement|partie)[ -]?meuble", text):
            return ""
        no = r"\b(non|pas|sans)[ -]meuble[es]*\b|\b(appartement|maison|villa|studio) vide\b"
        negative = bool(re.search(no, text))
        positive = bool(re.search(r"\bmeublee?s?\b", re.sub(no, " ", text)))
        if negative or positive:
            return "" if negative and positive else ("Oui" if positive else "Non")
    return ""


EQUIPMENTS = {
    "Climatisation": r"(climatisation|climatiseurs?|climatisee?s?|clims?)",
    "Chauffage": r"(chauffage)",
    "Parking": r"(parking|garage|place de stationnement)",
    "Ascenseur": r"(ascenseur)",
}


def equipment(text, name):
    """VRAI si l'équipement est cité, FAUX s'il est explicitement absent, vide sinon."""
    word = EQUIPMENTS[name]
    absent = rf"\b(sans|ni|pas d'|pas de|aucun) ?{word}\b"
    if re.search(rf"\b{word}\b", re.sub(absent, " ", text)):
        return "VRAI"
    return "FAUX" if re.search(absent, text) else ""


def near_transport(text):
    pattern = r"\b(proche|pres|a cote|a proximite)\b[^.;\n]{0,30}?\b(metro|bus|transports?|tgm|station (de )?(metro|bus|train)|gare)\b"
    return "Oui" if re.search(pattern, text) else ""


ORDINALS = {"premier": 1, "deuxieme": 2, "second": 2, "troisieme": 3, "quatrieme": 4, "cinquieme": 5, "sixieme": 6}


def floor(text):
    """Étage unique cité, 0 pour le rez-de-chaussée, vide sinon."""
    found = {int(n) for n in re.findall(r"\b(\d{1,2}) ?(?:er|ere|eme|em|e) etage\b", text)}
    found |= {int(n) for n in re.findall(r"\bau (\d{1,2}) etage\b", text)}
    found |= {ORDINALS[w] for w in re.findall(rf"\b({'|'.join(ORDINALS)}) etage\b", text)}
    if re.search(r"\brdc\b|\brez[ -]?de[ -]?chaussee\b", text):
        found.add(0)
    return str(found.pop()) if len(found) == 1 else ""


# Surface lue dans le texte, seulement si le champ « Superficie » manque
SURFACE_BOUNDS = (15, 500)
SURFACE = re.compile(
    r"(?<![\d.,])(?<!\d )(\d{1,4})(?:[.,]\d+)? ?"
    r"(?:(?P<square>(?:m|metres?) ?(?:²|2|carres?))(?![a-z0-9])|metres?(?![a-z]))"
)
# Surfaces qui ne sont pas celle du logement
OUTSIDE = r"(terrasse|jardin|terrain|balcon|cour|garage|cave)s?"
ROOMS_INSIDE = r"(salon|sejour|chambre|cuisine|suite|salle)s?"


def surface_from_text(text, shared=False):
    """Surface unique et plausible clairement citée, sinon vide."""
    # En colocation, la surface annoncée est souvent celle de la chambre
    other = OUTSIDE if shared else rf"({OUTSIDE}|{ROOMS_INSIDE})"
    found = set()
    for match in SURFACE.finditer(text):
        before, after = text[: match.start()][-30:], text[match.end() :][:30]
        if re.search(rf"\b{other}\b[^.,;:\n\d]{{0,20}}$", before) or re.match(rf" ?(de |d')?{other}\b", after):
            continue
        # « 200 mètres » sans « carrés » peut être une distance
        if not match.group("square") and (
            re.search(r"(\ba|\bdistance de|\bmoins de)( environ)? ?$", before)
            or re.match(r" ?(de|du|des|d')\b(?! ?(surface|superficie))| (a pied|seulement)", after)
        ):
            continue
        value = int(match.group(1))
        if SURFACE_BOUNDS[0] <= value <= SURFACE_BOUNDS[1]:
            found.add(value)
    return str(found.pop()) if len(found) == 1 else ""


# --- Annonce ----------------------------------------------------------------

def judge(ad, category, link, today):
    """(ligne CSV, None) si l'annonce est retenue, sinon (None, motif)."""
    if not ad or ad.get("deleted") or ad.get("sold"):
        return None, "annonce retirée"
    params = {p.get("label"): str(p.get("value") or "").strip() for p in ad.get("adParams") or []}
    transaction = plain(params.get("Type de transaction"))
    if transaction and "louer" not in transaction:
        return None, "vente"
    if not transaction and category != "colocations":
        return None, "type de transaction absent"

    price = _price(ad.get("price"))
    if price is None:
        return None, "sans loyer"
    title, description = plain(ad.get("title")), plain(ad.get("description"))
    text = f"{title}\n{description}"
    if SHORT_STAY.search(text):
        return None, "courte durée"
    if DEMAND.search(title):
        return None, "demande de logement"

    kind = housing_type(category, title)
    low, high = SHARED_RENT_BOUNDS if kind in SHARED_TYPES else RENT_BOUNDS
    if not low <= price <= high:
        return None, "prix hors des loyers acceptés"

    location = ad.get("location") or {}
    district = str(location.get("delegation") or "").strip()
    room_value, room_remark = rooms(kind, title, description, params.get("Chambres"))
    furnished_value = furnished(title, description)
    surface = params.get("Superficie", "")
    surface = surface if surface.isdigit() and int(surface) > 0 else ""
    deduced = "" if surface else surface_from_text(text, shared=kind in SHARED_TYPES)
    remarks = [
        room_remark,
        "Surface d'après le texte" if deduced else "",
        "Meublé d'après le texte" if furnished_value else "",
    ]

    row = {
        "Date de collecte": today.strftime("%d/%m/%Y"),
        "Collecteur (initiales)": COLLECTOR,
        "Source": SOURCE,
        "Lien de l'annonce": link,
        "Mois de l'annonce": str(ad.get("publishedOn") or "")[:7],
        "Gouvernorat": governorate_name(location.get("governorate")),
        "Ville ou quartier": "" if plain(district) == "autres villes" else district,
        "Type de logement": kind,
        "Nombre de pièces": room_value,
        "Meublé": furnished_value,
        "Loyer mensuel (DT)": int(price) if float(price).is_integer() else price,
        "Surface (m²)": surface or deduced,
        "Transport < 10 min": near_transport(text),
        **{name: equipment(text, name) for name in EQUIPMENTS},
        "Remarque": " ; ".join(r for r in remarks if r),
        "Étage": floor(text),
    }
    return {column: row[column] for column in COLUMNS}, None
