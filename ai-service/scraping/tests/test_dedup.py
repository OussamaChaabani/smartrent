"""Déduplication, sur des annonces inventées."""

import csv

import pytest

from scraping import dedup, features


def ad(source="Tecnocasa", link="https://exemple.test/a/1", **values):
    row = {column: "" for column in features.SITE_COLUMNS}
    row.update({
        "Source": source, "Lien de l'annonce": link, "Mois de l'annonce": "2026-10",
        "Gouvernorat": "Sousse", "Ville ou quartier": "Sahloul", "Type de logement": "Appartement",
        "Nombre de pièces": "S+2", "Loyer mensuel (DT)": "1000", "Surface (m²)": "90",
    })
    names = {"ref": features.REFERENCE_COLUMN, "rent": "Loyer mensuel (DT)", "surface": "Surface (m²)",
             "governorate": "Gouvernorat", "district": "Ville ou quartier", "rooms": "Nombre de pièces",
             "kind": "Type de logement", "furnished": "Meublé", "month": "Mois de l'annonce"}
    row.update({names.get(key, key): value for key, value in values.items()})
    return row


def levels(rows):
    return [level for _, removed in dedup.deduplicate(rows) for level, _ in removed]


def pair(**changes):
    return [ad(link="https://exemple.test/a/1"), ad("immobiliere.tn", "https://exemple.test/b/2", **changes)]


@pytest.mark.parametrize("link, expected", [
    ("https://www.tayara.tn/item/appartements/tunis/la-marsa/a-louer-mvl0366/0123456789abcdef01234567/", "MVL0366"),
    ("https://www.tayara.tn/item/appartements/tunis/la-marsa/wb4498-s2-meuble/0123456789abcdef01234567/", "WB4498"),
    # Mots courants, nombres isolés et codes multiples ne sont pas des références
    ("https://www.tayara.tn/item/appartements/tunis/la-marsa/studio-rdc-100/0123456789abcdef01234567/", ""),
    ("https://www.tayara.tn/item/appartements/tunis/la-marsa/pres-de-115/0123456789abcdef01234567/", ""),
    ("https://www.tayara.tn/item/appartements/tunis/la-marsa/mal1111-et-mal2222/0123456789abcdef01234567/", ""),
    # La ville et l'identifiant ne sont pas lus
    ("https://www.tayara.tn/item/appartements/tunis/abc123/studio/abc12345/", ""),
])
def test_reference_from_link(link, expected):
    assert dedup.reference_from_link(link) == expected


@pytest.mark.parametrize("rent, expected", [("1000", True), ("1100", True), ("900", True), ("1200", False), ("850", False)])
def test_certain_needs_close_rents(rent, expected):
    rows = pair(ref="MAL1111", rent=rent, surface="120")
    rows[0][features.REFERENCE_COLUMN] = "MAL1111"
    rows[0]["Surface (m²)"] = "80"
    assert (levels(rows) == ["Certain"]) is expected


@pytest.mark.parametrize("changes", [{"governorate": "Tunis"}, {"governorate": ""}, {"ref": "MAL2222"}, {"ref": ""}])
def test_certain_needs_same_reference_and_governorate(changes):
    rows = pair(**{"ref": "MAL1111", "surface": "120", **changes})
    rows[0][features.REFERENCE_COLUMN] = "MAL1111"
    assert levels(rows) == []


def test_probable_match():
    assert levels(pair()) == ["Probable"]


@pytest.mark.parametrize("first, second", [
    ({}, {"district": "Khezama"}),
    ({"furnished": "Oui"}, {"furnished": "Non"}),
    ({"ref": "MAL1111"}, {"ref": "MAL2222"}),
])
def test_probable_keeps_both_when_something_differs(first, second):
    rows = [ad(link="https://exemple.test/a/1", **first), ad("immobiliere.tn", "https://exemple.test/b/2", **second)]
    assert levels(rows) == []


def test_imprecise_row_does_not_join_two_districts():
    # La plus complète, sans quartier précis, est gardée ; un seul des deux quartiers la rejoint
    rows = [ad(link="https://exemple.test/a/1", district="Sousse", furnished="Oui"),
            ad(link="https://exemple.test/a/2", district="Sahloul"),
            ad(link="https://exemple.test/a/3", district="Khezama")]
    groups = dedup.deduplicate(rows)
    assert sorted(len(removed) for _, removed in groups) == [0, 1]


def test_certain_ignores_the_district():
    rows = pair(ref="MAL1111", district="Khezama")
    rows[0][features.REFERENCE_COLUMN] = "MAL1111"
    assert levels(rows) == ["Certain"]


@pytest.mark.parametrize("column", ["governorate", "kind", "rooms", "rent", "surface"])
def test_probable_needs_every_value_filled(column):
    rows = [ad(link="https://exemple.test/a/1", **{column: ""}), ad(link="https://exemple.test/a/2", **{column: ""})]
    assert levels(rows) == []


@pytest.mark.parametrize("changes", [
    {"governorate": "Tunis"}, {"kind": "Maison"}, {"rooms": "S+3"}, {"rent": "1010"}, {"surface": "91"},
])
def test_probable_needs_identical_values(changes):
    assert levels(pair(**changes)) == []


def test_placeholder_surface_is_not_a_match():
    rows = [ad(link="https://exemple.test/a/1", surface="1"), ad(link="https://exemple.test/a/2", surface="1")]
    assert levels(rows) == []


def test_same_numbers_written_differently():
    assert levels(pair(rent="1000.0", surface="90.0")) == ["Probable"]


def test_most_complete_row_is_kept():
    poor = ad("Tecnocasa", "https://exemple.test/a/1")
    rich = ad("Tayara", "https://exemple.test/c/3", furnished="Oui")
    (kept, removed), = dedup.deduplicate([poor, rich])
    assert kept is rich and removed == [("Probable", poor)]


def test_site_order_breaks_ties():
    rows = [ad(source, f"https://exemple.test/{i}") for i, source in enumerate(["Tayara", "immobiliere.tn", "Tecnocasa"])]
    (kept, removed), = dedup.deduplicate(rows)
    assert kept["Source"] == "Tecnocasa" and len(removed) == 2


def test_no_chain_between_rents():
    rows = [ad(link=f"https://exemple.test/{rent}", ref="MAL1111", rent=rent, surface=str(80 + i))
            for i, rent in enumerate(["1000", "1100", "1210"])]
    groups = dedup.deduplicate(rows)
    assert sorted(len(removed) for _, removed in groups) == [0, 1]


@pytest.mark.parametrize("changes, note", [
    ({"district": "Khezama"}, "quartiers différents"),
    ({"district": "Sahloul 4"}, ""),
    ({"furnished": "Non"}, "meublé différent"),
    ({"district": "Sousse"}, ""),
    ({"district": ""}, ""),
    ({"ref": "MAL2222"}, "références différentes"),
    ({"ref": ""}, ""),
])
def test_differences(changes, note):
    base = {"furnished": "Oui", "ref": "MAL1111"}
    assert dedup.differences(ad(**base), ad(**{**base, **changes})) == note


def write(path, columns, rows):
    with path.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=columns, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def test_run_writes_result_and_report(tmp_path):
    link = "https://www.tayara.tn/item/appartements/sousse/sahloul/s2-mal1111/0123456789abcdef01234567/"
    write(tmp_path / "tayara.csv", features.COLUMNS, [ad(dedup.TAYARA, link, surface="")])
    write(tmp_path / "immobiliere.csv", features.SITE_COLUMNS, [
        ad("immobiliere.tn", "https://exemple.test/b/1", ref="MAL1111"),
        ad("immobiliere.tn", "https://exemple.test/b/2", governorate="Tunis"),
    ])
    # Le formulaire et les autres fichiers du dossier ne sont pas lus
    (tmp_path / "formulaire.xlsx").write_bytes(b"autre")
    before = {path.name: path.read_bytes() for path in tmp_path.iterdir()}
    log = []

    dedup.run(tmp_path, log=log.append)
    dedup.run(tmp_path, log=log.append)

    assert all((tmp_path / name).read_bytes() == content for name, content in before.items())
    result = read(tmp_path / "annonces.csv")
    assert list(result[0]) == dedup.RESULT_COLUMNS
    assert sorted(row["Lien de l'annonce"] for row in result) == ["https://exemple.test/b/1", "https://exemple.test/b/2"]
    assert sorted(row["Doublon"] for row in result) == ["", "Certain : 1 retirée(s)"]
    report = read(tmp_path / "doublons.csv")
    assert [(row["Décision"], row["Niveau"], row["Source"]) for row in report] == [
        ("Gardée", "", "immobiliere.tn"), ("Retirée", "Certain", "Tayara")]
    assert any("tecnocasa.csv absent" in line for line in log)
    assert "Annonces uniques : 2" in "\n".join(log)


def test_run_refuses_unknown_columns(tmp_path):
    write(tmp_path / "tayara.csv", ["Source"], [{"Source": "Tayara"}])
    with pytest.raises(SystemExit):
        dedup.run(tmp_path, log=lambda line: None)
    assert not (tmp_path / "annonces.csv").exists()


def test_run_without_data(tmp_path):
    assert dedup.run(tmp_path, log=lambda line: None) == []
    assert not list(tmp_path.iterdir())
