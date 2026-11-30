"""Entraîne, compare et enregistre le modèle de loyer.

Usage, depuis ai-service/ (après preparation.clean) :
    .venv\\Scripts\\python -m modele.train

Résultats : models/ (modèle et fiche, ignorés par Git) et rapport/modeles.md.
"""

import json
import platform
import sys
from datetime import date
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn
import xgboost
from sklearn.base import clone

from preparation import clean, load

from . import algorithmes, evaluation, regles, report, variables
from .regles import CARD_NAME, MODEL_NAME

MODELS_DIR = clean.ROOT / "models"
REPORT_DIR = clean.ROOT / "rapport"
VARIANT_NO_NATURE = "Sans la nature du prix"
VARIANT_THREE_STATES = "Meublé et équipements à trois valeurs"


def compare(X, y, splits, grids, log):
    """Pour chaque référence et modèle, le meilleur réglage en validation croisée."""
    results, predictions, settings = {}, {}, {}
    candidates = {**algorithmes.REFERENCES, **algorithmes.MODELS}
    for name, build in candidates.items():
        tried = algorithmes.combinations(grids.get(name, {}))
        for options in tried:
            scores, found = evaluation.cross_validate(build(list(X.columns), **options), X, y, splits)
            if name not in results or scores["mae"].mean() < results[name]["mae"].mean():
                results[name], predictions[name], settings[name] = scores, found, options
        log(f"  {name:<28} MAE {results[name]['mae'].mean():6.0f} DT ({len(tried)} réglage(s))")
    return results, predictions, settings


def analyse(data, grids=None, repeats=3, log=print):
    """Toute l'étude. Le jeu de test n'est utilisé qu'après les choix."""
    grids = algorithmes.GRIDS if grids is None else grids
    data = data.reset_index(drop=True)
    X, y = variables.features(data), data[variables.TARGET].astype(float)
    train, test = evaluation.split(data)
    rows = data.iloc[train].reset_index(drop=True)
    X_train, y_train = X.iloc[train].reset_index(drop=True), y.iloc[train].reset_index(drop=True)
    X_test, y_test = X.iloc[test].reset_index(drop=True), y.iloc[test].reset_index(drop=True)
    splits = evaluation.folds(rows, repeats=repeats)

    log(f"Entraînement : {len(train)} lignes ; test mis de côté : {len(test)} lignes.")
    log("Validation croisée :")
    results, predictions, settings = compare(X_train, y_train, splits, grids, log)
    chosen, best, margin = evaluation.select(results, list(algorithmes.MODELS))
    log(f"Modèle choisi : {chosen}")
    build = algorithmes.MODELS[chosen]

    variants = {"Modèle choisi": results[chosen]}
    without = [c for c in variables.COLUMNS if c != "nature_prix"]
    variants[VARIANT_NO_NATURE], _ = evaluation.cross_validate(
        build(without, **settings[chosen]), X_train[without], y_train, splits)
    three = variables.features(rows, three_states=True)
    variants[VARIANT_THREE_STATES], _ = evaluation.cross_validate(
        build(list(three.columns), **settings[chosen]), three, y_train, splits)

    # Fourchette : d'après les erreurs hors pli sur les prix demandés, ceux de l'application
    found = predictions[chosen]
    asked = rows["nature_prix"].to_numpy()[found["position"]] == load.ASKED
    factors = evaluation.price_range(y_train.to_numpy()[found["position"]][asked], found["estimation"][asked])
    counts = data["gouvernorat"].value_counts()
    governorates = evaluation.by_governorate(rows, found, counts)
    covered = [g["gouvernorat"] for g in governorates if g["couvert"]]

    # Test : une seule fois, tous les choix étant faits
    fitted, tests, test_predictions = {}, {}, {}
    for name, builder in {**algorithmes.REFERENCES, **algorithmes.MODELS}.items():
        fitted[name] = builder(list(X.columns), **settings[name]).fit(X_train, y_train)
        test_predictions[name] = fitted[name].predict(X_test)
        tests[name] = evaluation.measures(y_test, test_predictions[name])

    model = fitted[chosen]
    predicted = test_predictions[chosen]
    test_rows = data.iloc[test].reset_index(drop=True)
    within = evaluation.inside(y_test, predicted, factors)
    in_covered = test_rows["gouvernorat"].isin(covered).to_numpy()
    is_asked = (test_rows["nature_prix"] == load.ASKED).to_numpy()
    with_surface = test_rows["surface"].notna().to_numpy()
    subsets = {
        "Toutes les lignes du test": np.ones(len(test_rows), bool),
        "Prix demandés": is_asked,
        "Loyers payés": ~is_asked,
        "Gouvernorats couverts": in_covered,
        "Avec surface": with_surface,
        "Sans surface": ~with_surface,
    }
    subsets.update({f"Source : {s}": (test_rows["source"] == s).to_numpy() for s in sorted(set(test_rows["source"]))})
    details = [
        {"groupe": name, "lignes": int(mask.sum()), "couverture": float(within[mask].mean()),
         **evaluation.measures(y_test[mask], predicted[mask])}
        for name, mask in subsets.items() if mask.sum() >= 5
    ]
    test_by_governorate = {}
    for governorate, group in test_rows.groupby("gouvernorat"):
        mask = (test_rows["gouvernorat"] == governorate).to_numpy()
        test_by_governorate[governorate] = {
            "lignes": int(mask.sum()), "couverture": float(within[mask].mean()),
            **evaluation.measures(y_test[mask], predicted[mask])}

    # Écarts hors pli de chaque ligne d'entraînement, pour les drapeaux
    mean = found.groupby("position")["estimation"].mean().sort_index().to_numpy()
    prices = y_train.to_numpy()
    gaps = (prices - mean) / mean
    ordinary = rows["nature_prix"].to_numpy() == load.ASKED
    flags = pd.Series([regles.flag(p, e, factors) for p, e in zip(prices[ordinary], mean[ordinary])])

    return {
        "lignes": len(data), "entrainement": len(train), "test": len(test), "repetitions": repeats,
        "validation": results, "reglages": settings, "choisi": chosen, "meilleur": best, "marge": margin,
        "variantes": variants, "facteurs": factors, "gouvernorats": governorates, "couverts": covered,
        "mesures_test": tests, "details": details, "test_gouvernorats": test_by_governorate,
        "influence": evaluation.importance(model, X_test, y_test),
        "drapeaux": {name: float(share) for name, share in flags.value_counts(normalize=True).items()},
        "isolation": evaluation.isolation(rows, gaps),
        "points": {"loyer": y_test.tolist(), "estimation": predicted.tolist()},
        "quartiers": variables.districts_known(data),
        "modele_final": clone(model).fit(X, y),
    }


def save(study, directory):
    """Modèle réentraîné sur toutes les lignes, et sa fiche."""
    directory = Path(directory)
    directory.mkdir(parents=True, exist_ok=True)
    card = {
        "date": date.today().isoformat(),
        "algorithme": study["choisi"],
        "reglages": study["reglages"][study["choisi"]],
        "lignes": study["lignes"],
        "mesures_test": study["mesures_test"][study["choisi"]],
        "mesure_test_note": "mesurées sur un modèle entraîné sans le jeu de test",
        "fourchette": list(study["facteurs"]),
        "seuils_atypiques": {"haut": regles.ATYPICAL_HIGH, "bas": regles.ATYPICAL_LOW},
        "gouvernorats_couverts": study["couverts"],
        "versions": {
            "python": platform.python_version(), "scikit-learn": sklearn.__version__,
            "xgboost": xgboost.__version__, "pandas": pd.__version__, "numpy": np.__version__,
        },
    }
    bundle = {"modele": study["modele_final"], "quartiers": study["quartiers"], "fiche": card}
    joblib.dump(bundle, directory / MODEL_NAME)
    (directory / CARD_NAME).write_text(json.dumps(card, ensure_ascii=False, indent=2), encoding="utf-8")


def run(dataset, models_directory, report_directory, grids=None, repeats=3, log=print):
    dataset = Path(dataset)
    if not dataset.exists():
        raise SystemExit(f"{dataset} absent : lancez d'abord « python -m preparation.clean ».")
    study = analyse(variables.read_dataset(dataset), grids, repeats, log)
    save(study, models_directory)
    path = report.write(study, report_directory)
    log(f"Gouvernorats couverts : {', '.join(study['couverts']) or 'aucun'}")
    log(f"Modèle : {Path(models_directory) / MODEL_NAME}\nRapport : {path}")
    return study


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    run(clean.CLEAN_DIR / clean.DATASET_NAME, MODELS_DIR, REPORT_DIR)
    return 0


if __name__ == "__main__":
    sys.exit(main())
