"""Variables du modèle, à partir du jeu nettoyé ou d'une annonce de l'application."""

import pandas as pd

from preparation import clean, districts, load

NUMERIC = ["surface", "pieces", "etage"]
FLAGS = ["meuble", "parking", "climatisation", "chauffage", "ascenseur"]
CATEGORICAL = ["gouvernorat", "quartier", "type", *FLAGS, "nature_prix"]
COLUMNS = [*NUMERIC, *CATEGORICAL]
TARGET = "loyer"
YES, NOT_STATED = "oui", "pas indiqué"

# Colonne de l'application, puis variable du modèle
APP_FLAGS = {
    "furnished": "meuble", "parking": "parking", "air_conditioning": "climatisation",
    "heating": "chauffage", "elevator": "ascenseur",
}
# Types d'annonce de l'application couverts par le modèle
TYPES = ("appartement", "studio", "maison")


def place(governorate, district):
    # Un même nom de quartier peut exister dans plusieurs gouvernorats
    return f"{governorate} · {district}"


def read_dataset(path):
    return pd.read_csv(path, encoding="utf-8-sig", dtype={column: "str" for column in FLAGS})


def features(data, three_states=False):
    """Tableau des variables. `three_states` distingue « non » de « pas indiqué »."""
    result = pd.DataFrame(index=data.index)
    for column in NUMERIC:
        result[column] = pd.to_numeric(data[column], errors="coerce").astype(float)
    result["gouvernorat"] = data["gouvernorat"].astype(str)
    result["quartier"] = [place(g, q) for g, q in zip(data["gouvernorat"], data["quartier"])]
    result["type"] = data["type"].astype(str)
    kept = (YES, "non") if three_states else (YES,)
    for column in FLAGS:
        values = data[column].astype(object)
        result[column] = values.where(values.isin(kept), NOT_STATED)
    result["nature_prix"] = data["nature_prix"].astype(str)
    return result[COLUMNS]


def districts_known(data):
    """{gouvernorat: [quartiers connus du modèle]}"""
    return {g: sorted(set(group["quartier"])) for g, group in data.groupby("gouvernorat")}


def district_of(governorate, written, known):
    """Quartier saisi dans l'application, ramené aux noms connus du modèle."""
    name = districts.canonical(governorate, written or "")
    if name == districts.UNKNOWN:
        return name
    names = {districts.slug(value): value for value in known.get(governorate, [])}
    return names.get(districts.slug(name), districts.OTHER)


def from_listing(listing, known):
    """Une annonce de l'application (colonnes de la table « listings »), en une ligne de variables.

    Le loyer d'une annonce est un prix demandé.
    """
    kind, governorate = listing.get("property_type"), listing.get("region")
    surface = listing.get("surface")
    low, high = clean.SURFACE_BOUNDS
    # L'application compte « 1 = S+1 » ; un studio est un S+0 et 4 vaut « S+4 ou plus »
    rooms = 0 if kind == "studio" else listing.get("rooms")
    row = {
        "gouvernorat": governorate,
        "quartier": district_of(governorate, listing.get("district"), known),
        "type": kind,
        "surface": surface if surface and low <= surface <= high else None,
        "pieces": None if rooms is None else min(rooms, 4),
        "etage": listing.get("floor"),
        "nature_prix": load.ASKED,
        **{name: YES if listing.get(column) else NOT_STATED for column, name in APP_FLAGS.items()},
    }
    return features(pd.DataFrame([row]))
