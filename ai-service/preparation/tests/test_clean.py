"""Règles de nettoyage, sur des données inventées."""

import csv

import pytest

from preparation import clean, load, stats


def row(origin="annonces:2", **changes):
    record = {
        "origine": origin, "source": "Tayara", "nature_prix": "demandé", "gouvernorat": "Sousse",
        "quartier_saisi": "Sahloul", "type": "appartement", "pieces": 2, "surface": 100, "etage": 1, "meuble": "",
        "parking": "", "climatisation": "", "chauffage": "", "ascenseur": "", "annee": 2026, "mois": 10,
        "loyer": 1000, "occupants": None, "ancien": False,
    }
    record.update(changes)
    return record


def reasons(records):
    return [reason for reason, _, _ in clean.clean(records)[1]]


@pytest.mark.parametrize("changes, reason", [
    ({"gouvernorat": ""}, clean.NO_GOVERNORATE),
    ({"type": "colocation"}, clean.SHARED_HOUSING),
    ({"type": "foyer"}, clean.SHARED_HOUSING),
    ({"ancien": True}, clean.OLD_RENT),
    ({"loyer": None}, clean.NO_RENT),
])
def test_rejections(changes, reason):
    assert reasons([row(**changes)]) == [reason]


@pytest.mark.parametrize("surface, rent, expected", [
    (14, 800, None), (15, 300, 15), (500, 2000, 500), (501, 800, None), (None, 800, None),
])
def test_surface_is_cleared_not_rejected(surface, rent, expected):
    kept, rejected, _ = clean.clean([row(surface=surface, loyer=rent)])
    assert not rejected and kept[0]["surface"] == expected


@pytest.mark.parametrize("rent, rejected", [(299, True), (300, False), (6000, False), (6001, True)])
def test_rent_per_square_metre(rent, rejected):
    assert (reasons([row(loyer=rent, surface=100)]) == [clean.M2_REASON]) is rejected


@pytest.mark.parametrize("kind, rent, surface, rejected", [
    ("maison", 299, None, False),
    ("maison", 300, 100, False),
    ("maison", 6001, 100, True),
    ("studio", 299, 100, True),
])
def test_floor_and_ceiling_by_type(kind, rent, surface, rejected):
    kept, found, _ = clean.clean([row(type=kind, pieces=None, loyer=rent, surface=100)])
    assert ([reason for reason, _, _ in found] == [clean.M2_REASON]) is rejected
    if not rejected:
        assert kept[0]["surface"] == surface


def test_no_ratio_without_surface():
    assert reasons([row(loyer=9000, surface=None)]) == []


@pytest.mark.parametrize("pieces, expected", [(2, None), (1, None), (0, 0), (None, None)])
def test_studio_rooms(pieces, expected):
    kept, _, _ = clean.clean([row(type="studio", pieces=pieces, surface=40, loyer=400)])
    assert kept[0]["pieces"] == expected


def market(rent, occupants, count=5, **changes):
    others = [row(f"annonces:{i}", loyer=600) for i in range(count)]
    return [*others, row("formulaire:2", source="formulaire", loyer=rent, occupants=occupants, **changes)]


@pytest.mark.parametrize("rent, occupants, rejected", [
    (299, 2, True), (300, 2, False), (150, 1, False), (150, None, False),
])
def test_share_per_person(rent, occupants, rejected):
    records = market(rent, occupants, surface=None)
    kept, found, _ = clean.clean(records)
    assert ([reason for reason, _, _ in found] == [clean.SHARE_REASON]) is rejected
    # Le loyer n'est jamais recalculé
    assert all(r["loyer"] in (600, rent) for r in kept)


@pytest.mark.parametrize("options", [{"count": 4}, {"pieces": None}, {"pieces": 3}, {"gouvernorat": "Tunis"}])
def test_share_needs_comparable_rows(options):
    assert reasons(market(100, 3, surface=None, **options)) == []


def test_input_is_not_modified():
    records = [row(surface=900)]
    clean.clean(records)
    assert records[0]["surface"] == 900 and "quartier" not in records[0]


def test_run_and_report(tmp_path, monkeypatch):
    records = [row(f"annonces:{i}", gouvernorat=region, source=source, loyer=700 + 20 * i,
                   quartier_saisi="Saisie libre privée" if i == 0 else region)
               for i, (region, source) in enumerate(
                   [("Sousse", "Tayara"), ("Sousse", "Tecnocasa")] * 20)]
    records += [row(f"formulaire:{i}", gouvernorat="Monastir", source=source, nature_prix=nature, loyer=500 + i)
                for i, (source, nature) in enumerate(
                    [("formulaire", "payé"), ("Tayara", "demandé")] * 20)]
    records.append(row("annonces:99", type="colocation"))
    monkeypatch.setattr(load, "read_all", lambda directory, log=print: records)

    clean.run(tmp_path, tmp_path / "clean", log=lambda line: None)
    with (tmp_path / "clean" / "dataset.csv").open(encoding="utf-8-sig", newline="") as file:
        dataset = list(csv.DictReader(file))
    assert list(dataset[0]) == clean.COLUMNS and len(dataset) == 80
    for name in ("dataset.csv", "ecartees.csv"):
        text = (tmp_path / "clean" / name).read_text(encoding="utf-8-sig")
        assert "Saisie libre privée" not in text and "http" not in text

    old = tmp_path / "rapport" / "figures" / "ancien.png"
    old.parent.mkdir(parents=True)
    old.write_bytes(b"ancien")
    report = stats.run(tmp_path / "clean", tmp_path / "rapport", log=lambda line: None).read_text(encoding="utf-8")
    assert "2 gouvernorats atteignent 30 lignes" in report
    assert "Monastir : loyers payés et prix demandés" in report and "Écarts entre sources" in report
    assert not old.exists()
    for line in report.splitlines():
        if line.startswith("![]("):
            assert (tmp_path / "rapport" / line[4:-1]).stat().st_size > 0


def test_report_needs_the_dataset(tmp_path):
    with pytest.raises(SystemExit):
        stats.run(tmp_path, tmp_path / "rapport")
