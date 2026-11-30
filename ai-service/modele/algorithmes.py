"""Références simples et algorithmes comparés. Tous prédisent un loyer en dinars.

Les algorithmes apprennent le logarithme du loyer. Les valeurs manquantes sont complétées, quand
l'algorithme l'exige, d'après les seules lignes d'entraînement.
"""

from itertools import product

import numpy as np
from sklearn.base import BaseEstimator, RegressorMixin
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, StandardScaler
from xgboost import XGBRegressor

from .variables import CATEGORICAL, NUMERIC

SEED = 20261130
# Effectif minimal d'un quartier pour que sa médiane au m² serve de référence
MIN_REFERENCE = 5


class MedianByGovernorate(RegressorMixin, BaseEstimator):
    """Loyer médian du gouvernorat."""

    def fit(self, X, y):
        y = np.asarray(y, dtype=float)
        self.overall_ = float(np.median(y))
        self.medians_ = {g: float(np.median(y[X["gouvernorat"].to_numpy() == g])) for g in X["gouvernorat"].unique()}
        return self

    def predict(self, X):
        return np.array([self.medians_.get(g, self.overall_) for g in X["gouvernorat"]])


class MedianPerSquareMetre(RegressorMixin, BaseEstimator):
    """Médiane au m² du quartier (sinon du gouvernorat) × surface ; sans surface, loyer médian."""

    def fit(self, X, y):
        table = X[["gouvernorat", "quartier", "surface"]].assign(loyer=np.asarray(y, dtype=float))
        table["ratio"] = table["loyer"] / table["surface"]
        self.overall_ratio_ = float(table["ratio"].median())
        self.overall_ = float(table["loyer"].median())
        self.ratios_, self.rents_ = {}, {}
        for column in ("gouvernorat", "quartier"):
            for name, group in table.groupby(column):
                if column == "gouvernorat" or group["ratio"].count() >= MIN_REFERENCE:
                    if group["ratio"].count():
                        self.ratios_[name] = float(group["ratio"].median())
                if column == "gouvernorat" or len(group) >= MIN_REFERENCE:
                    self.rents_[name] = float(group["loyer"].median())
        return self

    def predict(self, X):
        result = []
        for governorate, district, surface in zip(X["gouvernorat"], X["quartier"], X["surface"]):
            if np.isnan(surface):
                result.append(self.rents_.get(district, self.rents_.get(governorate, self.overall_)))
            else:
                ratio = self.ratios_.get(district, self.ratios_.get(governorate, self.overall_ratio_))
                result.append(ratio * surface)
        return np.array(result)


def _log_surface(values):
    values = np.array(values, dtype=float, copy=True)
    values[:, 0] = np.log(values[:, 0])
    return values


def _pipeline(model, columns, linear=False, native_missing=False):
    numeric = [c for c in NUMERIC if c in columns]
    categorical = [c for c in CATEGORICAL if c in columns]
    if native_missing:
        steps = "passthrough"
    else:
        steps = [("completer", SimpleImputer(strategy="median", add_indicator=True))]
        if linear:
            # La relation entre loyer et surface est proche d'une puissance : surface en logarithme
            steps = [("log", FunctionTransformer(_log_surface, feature_names_out="one-to-one")),
                     *steps, ("echelle", StandardScaler())]
        steps = Pipeline(steps)
    prepare = ColumnTransformer([
        ("nombres", steps, numeric),
        ("categories", OneHotEncoder(handle_unknown="ignore", sparse_output=False), categorical),
    ])
    return TransformedTargetRegressor(
        regressor=Pipeline([("preparer", prepare), ("modele", model)]), func=np.log, inverse_func=np.exp)


def linear(columns, **options):
    return _pipeline(LinearRegression(**options), columns, linear=True)


def random_forest(columns, **options):
    return _pipeline(RandomForestRegressor(random_state=SEED, n_jobs=-1, **options), columns)


def gradient_boosting(columns, **options):
    return _pipeline(GradientBoostingRegressor(random_state=SEED, subsample=0.8, **options), columns)


def xgboost(columns, **options):
    return _pipeline(
        XGBRegressor(random_state=SEED, subsample=0.8, colsample_bytree=0.8, n_jobs=4, **options),
        columns, native_missing=True)


REFERENCES = {
    "Médiane par gouvernorat": lambda columns: MedianByGovernorate(),
    "Médiane au m² par quartier": lambda columns: MedianPerSquareMetre(),
}
# Du plus simple au plus complexe : l'ordre départage les modèles à égalité
MODELS = {
    "Linear Regression": linear,
    "Random Forest": random_forest,
    "Gradient Boosting": gradient_boosting,
    "XGBoost": xgboost,
}
# Réglages essayés, volontairement limités
GRIDS = {
    "Linear Regression": {},
    "Random Forest": {"n_estimators": [400], "min_samples_leaf": [1, 2, 4], "max_features": [0.33, 0.6, 1.0]},
    "Gradient Boosting": {"n_estimators": [200, 400], "learning_rate": [0.03, 0.08], "max_depth": [2, 3]},
    "XGBoost": {"n_estimators": [300, 600], "learning_rate": [0.03, 0.08], "max_depth": [3, 5],
                "min_child_weight": [1, 5]},
}


def combinations(grid):
    return [dict(zip(grid, values)) for values in product(*grid.values())]
