"""Estimation d'une annonce, utilisée par le service FastAPI (phase 5C)."""

from pathlib import Path

import joblib

from preparation import clean, districts

from . import regles, variables

MODELS_DIR = clean.ROOT / "models"

UNCOVERED_TYPE = "type_non_couvert"
UNCOVERED_GOVERNORATE = "gouvernorat_non_couvert"


def load_model(directory=MODELS_DIR):
    """Le fichier est un objet Python sérialisé : ne charger que celui produit par modele.train."""
    path = Path(directory) / regles.MODEL_NAME
    if not path.exists():
        raise FileNotFoundError(f"{path} absent : lancez « python -m modele.train ».")
    return joblib.load(path)


def estimate(listing, bundle):
    """Estimation d'une annonce (colonnes de la table « listings »).

    {"available": False, "reason": …} quand aucune estimation n'est proposée.
    """
    card = bundle["fiche"]
    if listing.get("property_type") not in variables.TYPES:
        return {"available": False, "reason": UNCOVERED_TYPE}
    if listing.get("region") not in card["gouvernorats_couverts"]:
        return {"available": False, "reason": UNCOVERED_GOVERNORATE}

    value = float(bundle["modele"].predict(variables.from_listing(listing, bundle["quartiers"]))[0])
    district = variables.district_of(listing["region"], listing.get("district"), bundle["quartiers"])
    factors = card["fourchette"]
    result = {
        "available": True,
        "estimated_price": round(value),
        "range_low": round(value * factors[0]),
        "range_high": round(value * factors[1]),
        "price_gap_pct": None,
        "price_flag": None,
        # Faux : le quartier saisi est rangé dans « Autre » (peu représenté) ; None : aucun quartier saisi
        "district_known": None if district == districts.UNKNOWN else district != districts.OTHER,
    }
    price = listing.get("price")
    if price:
        # Calculés sur les montants arrondis, ceux qui seront affichés
        rounded = result["estimated_price"]
        result["price_gap_pct"] = round(100 * (price - rounded) / rounded, 1)
        limits = card["seuils_atypiques"]
        result["price_flag"] = regles.flag(price, rounded, factors, limits["haut"], limits["bas"])
    return result
