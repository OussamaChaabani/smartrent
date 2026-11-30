"""Lecture des annonces et du formulaire, sur des données inventées."""

import csv
from datetime import datetime

import openpyxl
import pytest

from preparation import load
from scraping import dedup

FORM_HEADER = [
    "En-tête quelconque", "Gouvernorat | الولاية", "Ville ou quartier | المدينة", "Type de logement | نوع",
    "Nombre de pièces | عدد", "Meublé ? | مفروشة", "Loyer mensuel TOTAL en dinars", "Transport en commun",
    "Depuis quand ?", "Surface en m²", "Colocation : nombre", "Équipements | التجهيزات",
]


def answer(**changes):
    values = {
        "stamp": datetime(2026, 11, 29, 17, 0), "region": "Monastir", "district": " Omran ", "kind": "Appartement",
        "rooms": "S+2", "furnished": "Oui", "rent": 600.0, "transport": "Oui", "since": 2026.0,
        "surface": None, "occupants": 3.0, "equipment": "Climatisation, Parking",
    }
    values.update(changes)
    return list(values.values())


def write_form(path, *answers, header=FORM_HEADER):
    book = openpyxl.Workbook()
    for row in (header, *answers):
        book.active.append(row)
    book.save(path)


def write_ads(path, **changes):
    row = {column: "" for column in dedup.RESULT_COLUMNS}
    row.update({
        "Source": "Tayara", "Gouvernorat": "Sousse", "Ville ou quartier": "Sahloul", "Type de logement": "Maison",
        "Nombre de pièces": "S+4 ou plus", "Meublé": "Non", "Loyer mensuel (DT)": "1500", "Surface (m²)": "200",
        "Parking": "VRAI", "Ascenseur": "FAUX", "Mois de l'annonce": "2026-10", "Étage": "0",
        "Lien de l'annonce": "https://exemple.test/a",
    })
    row.update(changes)
    with path.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=dedup.RESULT_COLUMNS)
        writer.writeheader()
        writer.writerow(row)


def test_ads(tmp_path):
    write_ads(tmp_path / "annonces.csv")
    (record,) = load.read_ads(tmp_path / "annonces.csv")
    assert record == {
        "origine": "annonces:2", "source": "Tayara", "nature_prix": "demandé", "gouvernorat": "Sousse",
        "quartier_saisi": "Sahloul", "type": "maison", "pieces": 4, "surface": 200, "etage": 0, "meuble": "non",
        "parking": "oui", "climatisation": "", "chauffage": "", "ascenseur": "non", "annee": 2026, "mois": 10,
        "loyer": 1500, "occupants": None, "ancien": False,
    }
    assert "https://exemple.test/a" not in record.values()


def test_form(tmp_path):
    write_form(tmp_path / "formulaire.xlsx", answer(),
               answer(region="Sfax | صفاقس", kind="Studio", rooms="S+0 / studio", since="2024 ou avant",
                      furnished="Non", equipment=None, surface=40.0, occupants=None))
    first, second = load.read_form(tmp_path / "formulaire.xlsx")
    assert first == {
        "origine": "formulaire:2", "source": "formulaire", "nature_prix": "payé", "gouvernorat": "Monastir",
        "quartier_saisi": "Omran", "type": "appartement", "pieces": 2, "surface": None, "etage": None,
        "meuble": "oui", "parking": "oui", "climatisation": "oui", "chauffage": "", "ascenseur": "",
        "annee": 2026, "mois": None, "loyer": 600, "occupants": 3, "ancien": False,
    }
    assert (second["gouvernorat"], second["pieces"], second["ancien"], second["annee"]) == ("Sfax", 0, True, None)
    assert (second["surface"], second["parking"], second["meuble"]) == (40, "", "non")


@pytest.mark.parametrize("changes", [{"region": "Atlantide"}, {"kind": "Château"}])
def test_form_refuses_unknown_values(tmp_path, changes):
    write_form(tmp_path / "formulaire.xlsx", answer(**changes))
    with pytest.raises(ValueError):
        load.read_form(tmp_path / "formulaire.xlsx")


def test_form_refuses_unknown_columns(tmp_path):
    write_form(tmp_path / "formulaire.xlsx", answer(), header=[*FORM_HEADER[:6], "Autre", *FORM_HEADER[7:]])
    with pytest.raises(SystemExit):
        load.read_form(tmp_path / "formulaire.xlsx")


def test_read_all(tmp_path):
    with pytest.raises(SystemExit):
        load.read_all(tmp_path)
    write_ads(tmp_path / "annonces.csv")
    log = []
    assert len(load.read_all(tmp_path, log.append)) == 1 and log
    write_form(tmp_path / "formulaire.xlsx.xlsx", answer())
    assert [r["source"] for r in load.read_all(tmp_path)] == ["Tayara", "formulaire"]
