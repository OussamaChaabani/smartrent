"""Modèles, sur des loyers inventés."""

import csv
import random
import subprocess
import sys

import numpy as np
import pandas as pd
import pytest

from modele import algorithmes, estimer, evaluation, regles, train, variables
from preparation import clean

KNOWN = {"Tunis": ["Autre", "La Marsa", "Non précisé"], "Sousse": ["Sahloul"]}


def invented(count=320, seed=1):
    """Loyer = prix au m² du quartier × surface, avec un peu de bruit."""
    generator = random.Random(seed)
    places = [("Tunis", "La Marsa", 20), ("Tunis", "Autre", 12), ("Sousse", "Sahloul", 9), ("Gabès", "Autre", 6)]
    rows = []
    for i in range(count):
        governorate, district, price = places[3] if i < 12 else places[i % 3]
        surface = generator.randint(40, 200)
        row = {column: "" for column in clean.COLUMNS}
        row.update({
            "origine": f"annonces:{i}", "source": "Tayara", "nature_prix": "payé" if i % 7 == 0 else "demandé",
            "gouvernorat": governorate, "quartier": district, "type": "appartement",
            "pieces": 1 + surface // 60, "surface": surface if i % 9 else "", "etage": i % 4 or "",
            "meuble": ("oui", "non", "")[i % 3], "parking": "oui" if i % 2 else "", "annee": 2026,
            "loyer": round(price * surface * generator.uniform(0.9, 1.1)),
        })
        rows.append(row)
    return rows


def write(path, rows):
    with path.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=clean.COLUMNS)
        writer.writeheader()
        writer.writerows(rows)


@pytest.fixture(scope="module")
def study(tmp_path_factory):
    folder = tmp_path_factory.mktemp("modele")
    write(folder / "dataset.csv", invented())
    grids = {"Random Forest": {"n_estimators": [20]}, "Gradient Boosting": {"n_estimators": [40]},
             "XGBoost": {"n_estimators": [40], "max_depth": [3]}}
    result = train.run(folder / "dataset.csv", folder / "models", folder / "rapport", grids=grids, repeats=1,
                       log=lambda line: None)
    return folder, result


@pytest.fixture
def data(tmp_path):
    write(tmp_path / "dataset.csv", invented(100))
    return variables.read_dataset(tmp_path / "dataset.csv")


def test_features(data):
    binary = variables.features(data)
    assert list(binary.columns) == variables.COLUMNS
    assert set(binary["meuble"]) == {"oui", "pas indiqué"}
    assert set(variables.features(data, three_states=True)["meuble"]) == {"oui", "non", "pas indiqué"}
    assert binary["quartier"].iloc[20].startswith(f"{data['gouvernorat'].iloc[20]} · ")
    assert binary["surface"].isna().any()


@pytest.mark.parametrize("written, expected", [
    ("Marsa Les Pins", "La Marsa"), ("la marsa", "La Marsa"), ("Quartier inconnu", "Autre"),
    ("Tunis", "Non précisé"), (None, "Non précisé"),
])
def test_district_of_a_listing(written, expected):
    assert variables.district_of("Tunis", written, KNOWN) == expected


def test_listing_features():
    row = variables.from_listing({
        "property_type": "appartement", "region": "Tunis", "district": "Marsa", "rooms": 6, "surface": 900,
        "floor": 0, "furnished": True, "parking": False,
    }, KNOWN).iloc[0]
    assert row["quartier"] == "Tunis · La Marsa" and row["pieces"] == 4 and row["etage"] == 0
    assert np.isnan(row["surface"]) and row["nature_prix"] == "demandé"
    assert (row["meuble"], row["parking"], row["ascenseur"]) == ("oui", "pas indiqué", "pas indiqué")
    studio = variables.from_listing({"property_type": "studio", "region": "Tunis", "rooms": None}, KNOWN)
    assert studio.iloc[0]["pieces"] == 0


def test_split_keeps_identical_profiles_together(data):
    doubled = pd.concat([data, data], ignore_index=True)
    keys = evaluation.profiles(doubled)
    train_rows, test_rows = evaluation.split(doubled)
    assert not set(keys[train_rows]) & set(keys[test_rows])
    assert len(train_rows) + len(test_rows) == len(doubled)
    for _, fit, valid in evaluation.folds(doubled, repeats=2):
        assert not set(keys[fit]) & set(keys[valid])


def test_measures():
    found = evaluation.measures([100, 200, 400], [110, 180, 400])
    assert found["mae"] == pytest.approx(10) and found["mdape"] == pytest.approx(0.1)
    assert found["rmse"] == pytest.approx((500 / 3) ** 0.5)


@pytest.mark.parametrize("simple, expected", [([102, 112, 122], "simple"), ([130, 140, 150], "complexe")])
def test_selection_prefers_the_simplest_within_one_standard_error(simple, expected):
    results = {"simple": pd.DataFrame({"mae": simple}), "complexe": pd.DataFrame({"mae": [100, 110, 120]})}
    assert evaluation.select(results, ["simple", "complexe"])[:2] == (expected, "complexe")


def test_range_contains_the_requested_share():
    actual = np.linspace(50, 150, 101)
    factors = evaluation.price_range(actual, np.full(101, 100.0))
    assert factors == pytest.approx((0.75, 1.25))
    assert evaluation.inside(actual, np.full(101, 100.0), factors).mean() == pytest.approx(0.5, abs=0.01)


@pytest.mark.parametrize("price, expected", [
    (1000, "ok"), (1500, "ok"), (1501, "high"), (900, "ok"), (899, "good"), (650, "good"), (649, "low"),
])
def test_flags(price, expected):
    assert regles.flag(price, 1000, (0.9, 1.2)) == expected


def test_estimation_needs_no_training_tool():
    code = ("import sys, modele.estimer; "
            "print([m for m in ('xgboost', 'matplotlib', 'openpyxl', 'modele.train') if m in sys.modules])")
    found = subprocess.run([sys.executable, "-c", code], cwd=clean.ROOT, capture_output=True, text=True, check=True)
    assert found.stdout.strip() == "[]"


@pytest.mark.parametrize("rows, error, covered", [(40, 0.1, True), (29, 0.1, False), (40, 0.31, False)])
def test_covered_governorates(rows, error, covered):
    table = pd.DataFrame({"gouvernorat": ["Sousse"] * rows, "nature_prix": "demandé", "loyer": 1000.0})
    predictions = pd.DataFrame({"position": range(rows), "repetition": 0, "estimation": 1000 * (1 + error)})
    (found,) = evaluation.by_governorate(table, predictions, table["gouvernorat"].value_counts())
    assert found["couvert"] is covered and found["mdape"] == pytest.approx(error)


@pytest.mark.parametrize("name", [*algorithmes.REFERENCES, *algorithmes.MODELS])
def test_every_model_accepts_missing_and_unknown_values(data, name):
    X, y = variables.features(data), data["loyer"]
    model = {**algorithmes.REFERENCES, **algorithmes.MODELS}[name](list(X.columns)).fit(X, y)
    unknown = variables.from_listing({"property_type": "maison", "region": "Tozeur"}, KNOWN)
    assert model.predict(unknown)[0] > 0


def test_study(study):
    _, result = study
    assert result["entrainement"] + result["test"] == 320
    errors = {name: scores["mae"].mean() for name, scores in result["validation"].items()}
    assert errors[result["choisi"]] < errors["Médiane par gouvernorat"] / 2
    # Douze lignes seulement : pas d'estimation
    assert sorted(result["couverts"]) == ["Sousse", "Tunis"]
    assert 0.3 < result["details"][0]["couverture"] < 0.75
    assert next(iter(result["influence"])) in ("surface", "localisation (gouvernorat, quartier)")


def test_report_and_card(study):
    folder, result = study
    report = (folder / "rapport" / "modeles.md").read_text(encoding="utf-8")
    assert f"**Choix : {result['choisi']}.**" in report and "Estimation proposée" in report
    for line in report.splitlines():
        if line.startswith("![]("):
            assert (folder / "rapport" / line[4:-1]).stat().st_size > 0
    card = estimer.load_model(folder / "models")["fiche"]
    assert card["algorithme"] == result["choisi"] and card["versions"]["scikit-learn"]


def test_estimate(study):
    bundle = estimer.load_model(study[0] / "models")
    listing = {"property_type": "appartement", "region": "Tunis", "district": "La Marsa", "rooms": 2,
               "surface": 100, "price": 4000}
    found = estimer.estimate(listing, bundle)
    assert found["available"] and 1600 < found["estimated_price"] < 2400
    assert found["range_low"] < found["estimated_price"] < found["range_high"]
    assert found["price_flag"] == "high" and found["price_gap_pct"] > 50
    assert estimer.estimate({**listing, "price": None}, bundle)["price_flag"] is None
    assert found["district_known"] is True
    assert estimer.estimate({**listing, "district": "Quartier inconnu"}, bundle)["district_known"] is False
    assert estimer.estimate({**listing, "district": ""}, bundle)["district_known"] is None
    assert estimer.estimate({**listing, "region": "Gabès"}, bundle)["reason"] == estimer.UNCOVERED_GOVERNORATE
    assert estimer.estimate({**listing, "property_type": "colocation"}, bundle)["reason"] == estimer.UNCOVERED_TYPE


def test_missing_files(tmp_path):
    with pytest.raises(SystemExit):
        train.run(tmp_path / "absent.csv", tmp_path, tmp_path)
    with pytest.raises(FileNotFoundError):
        estimer.load_model(tmp_path)
