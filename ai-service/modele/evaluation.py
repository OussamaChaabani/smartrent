"""Découpage sans fuite, validation croisée, mesures, fourchette et analyses."""

import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.ensemble import IsolationForest
from sklearn.model_selection import StratifiedGroupKFold

from .algorithmes import SEED
from .regles import ATYPICAL_HIGH, ATYPICAL_LOW

PROFILE = ["gouvernorat", "quartier", "type", "pieces", "surface", "loyer"]
# Un gouvernorat est couvert avec assez de lignes et une erreur médiane acceptable
MIN_ROWS = 30
MAX_MEDIAN_ERROR = 0.30
# Part des loyers que la fourchette conseillée doit contenir
RANGE_COVERAGE = 0.5
MEASURES = ["mae", "rmse", "r2", "mdape"]
# Variables permutées ensemble pour mesurer leur influence
GROUPS = {
    "localisation (gouvernorat, quartier)": ["gouvernorat", "quartier"],
    "surface": ["surface"], "pièces": ["pieces"], "type": ["type"], "étage": ["etage"], "meublé": ["meuble"],
    "parking": ["parking"], "climatisation": ["climatisation"], "chauffage": ["chauffage"],
    "ascenseur": ["ascenseur"], "nature du prix": ["nature_prix"],
}


def profiles(data):
    """Identifiant commun aux lignes de même profil : elles restent du même côté."""
    # « map(str) » : une valeur absente devient le texte « nan », comparable
    keys = data[PROFILE].map(str).agg("|".join, axis=1)
    return pd.factorize(keys)[0]


def strata(data, minimum):
    """Gouvernorat, les moins fournis étant réunis pour que le découpage reste possible."""
    counts = data["gouvernorat"].map(data["gouvernorat"].value_counts())
    return data["gouvernorat"].where(counts >= minimum, "autres").to_numpy()


def split(data, folds=5, seed=SEED):
    """(positions d'entraînement, positions de test) : un pli sur `folds` est mis de côté."""
    splitter = StratifiedGroupKFold(n_splits=folds, shuffle=True, random_state=seed)
    return next(splitter.split(data, strata(data, folds), profiles(data)))


def folds(data, count=5, repeats=3, seed=SEED):
    """[(répétition, entraînement, validation)]"""
    result = []
    for repeat in range(repeats):
        splitter = StratifiedGroupKFold(n_splits=count, shuffle=True, random_state=seed + repeat)
        result += [(repeat, train, valid)
                   for train, valid in splitter.split(data, strata(data, count), profiles(data))]
    return result


def measures(actual, predicted):
    actual, predicted = np.asarray(actual, dtype=float), np.asarray(predicted, dtype=float)
    error = predicted - actual
    spread = float(((actual - actual.mean()) ** 2).sum())
    return {
        "mae": float(np.abs(error).mean()),
        "rmse": float(np.sqrt((error ** 2).mean())),
        "r2": float(1 - (error ** 2).sum() / spread) if spread else float("nan"),
        "mdape": float(np.median(np.abs(error) / actual)),
    }


def cross_validate(estimator, X, y, splits):
    """(mesures par pli, prédictions hors pli : position, répétition, estimation)"""
    scores, predictions = [], []
    for repeat, train, valid in splits:
        model = clone(estimator).fit(X.iloc[train], y.iloc[train])
        predicted = model.predict(X.iloc[valid])
        scores.append(measures(y.iloc[valid], predicted))
        predictions.append(pd.DataFrame({"position": valid, "repetition": repeat, "estimation": predicted}))
    return pd.DataFrame(scores), pd.concat(predictions, ignore_index=True)


def select(results, order):
    """Plus faible MAE moyenne ; à une erreur type près, le modèle le plus simple.

    `results` : {nom: mesures par pli}. `order` : noms du plus simple au plus complexe.
    """
    best = min(order, key=lambda name: results[name]["mae"].mean())
    scores = results[best]["mae"]
    margin = float(scores.std(ddof=1) / np.sqrt(len(scores))) if len(scores) > 1 else 0.0
    limit = scores.mean() + margin
    chosen = next(name for name in order if results[name]["mae"].mean() <= limit)
    return chosen, best, margin


def price_range(actual, predicted, coverage=RANGE_COVERAGE):
    """Facteurs (bas, haut) à appliquer à l'estimation, d'après les erreurs observées."""
    ratios = np.asarray(actual, dtype=float) / np.asarray(predicted, dtype=float)
    low, high = np.quantile(ratios, [(1 - coverage) / 2, (1 + coverage) / 2])
    return float(low), float(high)


def inside(actual, predicted, factors):
    ratios = np.asarray(actual, dtype=float) / np.asarray(predicted, dtype=float)
    return (ratios >= factors[0]) & (ratios <= factors[1])


def by_governorate(rows, predictions, counts):
    """Erreur médiane par gouvernorat et décision d'estimer ou non.

    `rows` : lignes d'entraînement ; `predictions` : hors pli ; `counts` : lignes du jeu entier.
    """
    joined = predictions.join(rows[["gouvernorat", "nature_prix", "loyer"]].reset_index(drop=True), on="position")
    joined["erreur"] = (joined["estimation"] - joined["loyer"]).abs() / joined["loyer"]
    result = []
    for governorate, total in counts.items():
        found = joined[joined["gouvernorat"] == governorate]
        asked = found[found["nature_prix"] == "demandé"]
        error = float(found["erreur"].median()) if len(found) else float("nan")
        result.append({
            "gouvernorat": governorate, "lignes": int(total), "mdape": error,
            "mdape_demande": float(asked["erreur"].median()) if len(asked) else float("nan"),
            "mae": float((found["estimation"] - found["loyer"]).abs().mean()) if len(found) else float("nan"),
            "couvert": bool(total >= MIN_ROWS and error <= MAX_MEDIAN_ERROR),
        })
    return sorted(result, key=lambda row: (-row["lignes"], row["gouvernorat"]))


def importance(model, X, y, repeats=20, seed=SEED):
    """Hausse de la MAE (DT) quand un groupe de variables est mélangé."""
    generator = np.random.default_rng(seed)
    base = measures(y, model.predict(X))["mae"]
    result = {}
    for name, columns in GROUPS.items():
        present = [c for c in columns if c in X.columns]
        if not present:
            continue
        increases = []
        for _ in range(repeats):
            shuffled = X.copy()
            order = generator.permutation(len(X))
            shuffled[present] = X[present].to_numpy()[order]
            shuffled = shuffled.astype(X.dtypes.to_dict())
            increases.append(measures(y, model.predict(shuffled))["mae"] - base)
        result[name] = float(np.mean(increases))
    return dict(sorted(result.items(), key=lambda item: -item[1]))


def isolation(data, gaps, seed=SEED):
    """Compare Isolation Forest aux seuils sur l'écart, pour le rapport seulement.

    `gaps` : écart de chaque ligne à son estimation hors pli.
    """
    surface = data["surface"].fillna(data["surface"].median())
    table = np.column_stack([
        np.log(data["loyer"]), np.log(surface), data["pieces"].fillna(data["pieces"].median()),
        np.log(data["loyer"] / data.groupby("gouvernorat")["loyer"].transform("median")),
    ])
    gaps = np.asarray(gaps)
    flagged = (gaps > ATYPICAL_HIGH) | (gaps < -ATYPICAL_LOW)
    share = min(max(float(flagged.mean()), 0.01), 0.5)
    isolated = IsolationForest(contamination=share, random_state=seed).fit_predict(table) == -1
    return {
        "seuil": int(flagged.sum()), "isolation": int(isolated.sum()), "communes": int((flagged & isolated).sum()),
        "total": int(len(data)),
    }
