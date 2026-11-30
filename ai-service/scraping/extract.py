"""Lecture des pages de Tayara et extraction des seules informations factuelles autorisées."""

import json
import re
from urllib.parse import quote

from .client import NEXT_DATA
from .features import (
    CATEGORIES, COLLECTOR, COLUMNS, DEMAND, EQUIPMENTS, RENT, RENT_BOUNDS, SALE, SHARED_RENT_BOUNDS,
    SHARED_TYPES, SHORT_STAY, equipment, floor, furnished, governorate_name, housing_type, near_transport,
    plain, price_value, rooms, surface_from_text,
)

BASE_URL = "https://www.tayara.tn"
SOURCE = "Tayara"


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

def list_rejection(hit):
    """Motif d'abandon visible dès la page de résultats (évite une requête), ou None."""
    price = price_value(hit.get("price"))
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

    price = price_value(ad.get("price"))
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
