"""Harmonisation des quartiers."""

import pytest

from preparation import districts


@pytest.mark.parametrize("region, written, expected", [
    ("Tunis", "L Aouina", "L'Aouina"),
    ("Tunis", "Aouina 2", "L'Aouina"),
    ("Tunis", "Les Berges Du Lac 1", "Lac 1"),
    ("Tunis", "Le Lac 2", "Lac 2"),
    ("Ariana", "Cité Ennasr 2", "Ennasr"),
    ("Monastir", "Sta7 jeber", "Stah Jabeur"),
    ("Monastir", "سطح جابر", "Stah Jabeur"),
    ("Monastir", "المنستير العمران", "El Omrane"),
    ("Sousse", "Khezema Est", "Khezama"),
    ("Mahdia", "Mahdia", districts.UNKNOWN),
    ("Manouba", "La Manouba", districts.UNKNOWN),
    ("Sousse", "", districts.UNKNOWN),
    ("Bizerte", "Bizerte Ville", districts.CENTRE),
    ("Nabeul", "Nabeul Centre-Ville", districts.CENTRE),
    ("Ben Arous", "Ezzahra", "Ezzahra"),
    # Une écriture connue ne vaut que dans son gouvernorat
    ("Sfax", "Soukra", "Soukra"),
])
def test_canonical(region, written, expected):
    assert districts.canonical(region, written) == expected


def records(*written, region="Sfax"):
    return [{"gouvernorat": region, "quartier_saisi": name} for name in written]


def test_rare_districts_are_grouped():
    rows = records(*["Gremda"] * 3, "gremda", "GREMDA", "Texte libre", "Sfax", "")
    district = districts.harmonize(rows, minimum=5)
    assert [r["quartier"] for r in rows] == ["Gremda"] * 5 + [districts.OTHER] + [districts.UNKNOWN] * 2
    # Une ligne écartée suit les mêmes effectifs
    assert district(records("gremda")[0]) == "Gremda"
    assert district(records("Ailleurs")[0]) == districts.OTHER


def test_counts_are_per_governorate():
    rows = records(*["Centre"] * 2) + records(*["Centre"] * 2, region="Gabès")
    districts.harmonize(rows, minimum=3)
    assert {r["quartier"] for r in rows} == {districts.OTHER}


def test_each_alias_is_unique_per_governorate():
    for region, names in districts.ALIASES.items():
        slugs = [slug for text in names.values() for slug in text.split()]
        assert len(slugs) == len(set(slugs)), region
        assert slugs == [districts.slug(slug) for slug in slugs], region
