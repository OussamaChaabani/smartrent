"""Chargement du modèle, refusé s'il a été entraîné avec une autre version de scikit-learn."""

import json
from pathlib import Path

import sklearn

from modele import estimer, regles


class ModeleIncompatible(RuntimeError):
    """Modèle absent, fiche illisible ou version de scikit-learn différente."""


def charger(directory=estimer.MODELS_DIR):
    directory = Path(directory)
    card_path = directory / regles.CARD_NAME
    if not card_path.exists():
        raise ModeleIncompatible(f"{card_path} absent : lancez « python -m modele.train ».")
    # La fiche (JSON) est lue d'abord : le fichier .joblib n'est désérialisé qu'une fois la version vérifiée.
    try:
        trained = json.loads(card_path.read_text(encoding="utf-8"))["versions"]["scikit-learn"]
    except (ValueError, KeyError, TypeError) as error:
        raise ModeleIncompatible(f"{card_path} illisible : relancez « python -m modele.train ».") from error
    if trained != sklearn.__version__:
        raise ModeleIncompatible(
            f"Modèle entraîné avec scikit-learn {trained}, installé : {sklearn.__version__}. "
            "Relancez « python -m modele.train »."
        )
    try:
        return estimer.load_model(directory)
    except FileNotFoundError as error:
        raise ModeleIncompatible(str(error)) from error
