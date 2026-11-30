"""Règles partagées par l'entraînement et l'estimation.

Ce module, « variables » et « estimer » n'importent ni les outils d'entraînement ni xgboost : le
service n'a besoin que de scikit-learn pour utiliser le modèle.
"""

MODEL_NAME, CARD_NAME = "modele_prix.joblib", "modele_prix.json"
# Écarts à l'estimation au-delà desquels un loyer est signalé : au-dessus, puis en dessous.
# Les loyers s'écartent davantage vers le haut
ATYPICAL_HIGH, ATYPICAL_LOW = 0.50, 0.35


def flag(price, estimate, factors, high=ATYPICAL_HIGH, low=ATYPICAL_LOW):
    """Drapeau de la table « listings ». Aide à la décision, jamais une accusation.

    `factors` : bornes (basse, haute) de la fourchette, relatives à l'estimation.
    """
    gap = (price - estimate) / estimate
    # Marge infime : le seuil lui-même n'est pas dépassé malgré les arrondis
    if gap > high + 1e-9:
        return "high"
    if gap < -low - 1e-9:
        return "low"
    return "good" if price < estimate * factors[0] else "ok"
