"""Lecture des annonces dédoublonnées et du formulaire, au même format.

Les fichiers de data/raw/ ne sont jamais modifiés. Du formulaire, seules les réponses utiles au
modèle sont lues.
"""

import csv
import re
from pathlib import Path

from scraping import features

ADS_NAME = "annonces.csv"
# Windows ajoute parfois une seconde extension au fichier téléchargé
FORM_NAMES = ("formulaire.xlsx", "formulaire.xlsx.xlsx")
FORM_SOURCE = "formulaire"
ASKED, PAID = "demandé", "payé"

# Mêmes valeurs que les types d'annonce de l'application, plus « foyer »
TYPES = {
    "Appartement": "appartement", "Maison": "maison", "Studio": "studio",
    "Chambre en colocation": "colocation", "Foyer privé": "foyer",
}
# Colonne de l'annonce, puis nom dans le jeu de données
EQUIPMENTS = {"Parking": "parking", "Climatisation": "climatisation", "Chauffage": "chauffage", "Ascenseur": "ascenseur"}
ANSWERS = {"VRAI": "oui", "FAUX": "non", "Oui": "oui", "Non": "non"}
# Début attendu de chaque colonne du formulaire ; la première (horodatage) a un en-tête quelconque
FORM_HEADERS = [
    None, "Gouvernorat", "Ville ou quartier", "Type de logement", "Nombre de pièces", "Meublé",
    "Loyer mensuel TOTAL", "Transport", "Depuis quand", "Surface", "Colocation", "Équipements",
]
OLD_ANSWER = "2024 ou avant"


def number(value):
    """Entier ou décimal, sinon None."""
    if value in (None, ""):
        return None
    try:
        result = float(str(value).replace(",", "."))
    except ValueError:
        return None
    return int(result) if result.is_integer() else result


def rooms(value):
    """Nombre n de « S+n » (0 : studio, 4 : S+4 ou plus), sinon None."""
    match = re.match(r"S\+(\d)", str(value or "").strip())
    return int(match.group(1)) if match else None


def governorate(value):
    # Le formulaire ajoute la traduction arabe après « | »
    text = str(value or "").split("|")[0].strip()
    name = features.governorate_name(text)
    if text and not name:
        raise ValueError(f"Gouvernorat inconnu : {text}")
    return name


def housing_type(value):
    text = str(value or "").split("|")[0].strip()
    if text not in TYPES:
        raise ValueError(f"Type de logement inconnu : {text}")
    return TYPES[text]


def read_ads(path):
    records = []
    with Path(path).open(encoding="utf-8-sig", newline="") as file:
        for line, row in enumerate(csv.DictReader(file), 2):
            year, _, month = row["Mois de l'annonce"].partition("-")
            records.append({
                "origine": f"annonces:{line}",
                "source": row["Source"],
                "nature_prix": ASKED,
                "gouvernorat": governorate(row["Gouvernorat"]),
                "quartier_saisi": row["Ville ou quartier"],
                "type": housing_type(row["Type de logement"]),
                "pieces": rooms(row["Nombre de pièces"]),
                "surface": number(row["Surface (m²)"]),
                "etage": number(row["Étage"]),
                "meuble": ANSWERS.get(row["Meublé"], ""),
                **{name: ANSWERS.get(row[column], "") for column, name in EQUIPMENTS.items()},
                "annee": number(year),
                "mois": number(month),
                "loyer": number(row["Loyer mensuel (DT)"]),
                "occupants": None,
                "ancien": False,
            })
    return records


def read_form(path):
    # Importé ici : l'estimation d'une annonce n'a pas besoin de lire un classeur
    import openpyxl

    book = openpyxl.load_workbook(path, read_only=True, data_only=True)
    try:
        rows = list(book.worksheets[0].iter_rows(values_only=True))
    finally:
        book.close()
    header = [str(value or "") for value in rows[0]] if rows else []
    if len(header) < len(FORM_HEADERS) or any(
        expected and not header[i].startswith(expected) for i, expected in enumerate(FORM_HEADERS)
    ):
        raise SystemExit(f"Colonnes inattendues dans {path}.")

    records = []
    for line, values in enumerate(rows[1:], 2):
        if not any(value not in (None, "") for value in values):
            continue
        # Les cellules vides en fin de ligne peuvent manquer
        values = [*values, *[None] * len(FORM_HEADERS)][: len(FORM_HEADERS)]
        _, region, district, kind, size, furnished, rent, _, since, surface, occupants, equipment = values
        old = str(since or "").startswith(OLD_ANSWER)
        listed = str(equipment or "")
        records.append({
            "origine": f"formulaire:{line}",
            "source": FORM_SOURCE,
            "nature_prix": PAID,
            "gouvernorat": governorate(region),
            "quartier_saisi": str(district or "").strip(),
            "type": housing_type(kind),
            "pieces": rooms(str(size or "").split("|")[0]),
            "surface": number(surface),
            "etage": None,
            "meuble": ANSWERS.get(str(furnished or "").strip(), ""),
            # Un équipement non coché peut être absent ou oublié : il reste vide
            **{name: "oui" if column in listed else "" for column, name in EQUIPMENTS.items()},
            "annee": None if old else number(since),
            "mois": None,
            "loyer": number(rent),
            "occupants": number(occupants),
            "ancien": old,
        })
    return records


def read_all(directory, log=print):
    directory = Path(directory)
    ads = directory / ADS_NAME
    if not ads.exists():
        raise SystemExit(f"{ads} absent : lancez d'abord « python -m scraping.dedup ».")
    records = read_ads(ads)
    form = next((directory / name for name in FORM_NAMES if (directory / name).exists()), None)
    if form is None:
        log("Formulaire absent : seules les annonces sont prises en compte.")
    else:
        records += read_form(form)
    return records
