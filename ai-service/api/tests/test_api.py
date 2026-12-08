"""Service d'estimation : sécurité, validation, estimation et refus d'un modèle d'une autre version."""

import json

import numpy as np
import pytest
import sklearn
from fastapi.testclient import TestClient

from api import config, genere_cle
from api import modele as chargeur
from api.main import create_app
from modele import estimer, regles

KEY = "k" * 40
HEADERS = {"X-API-Key": KEY}
LISTING = {"property_type": "appartement", "region": "Tunis", "district": "La Marsa",
           "rooms": 2, "surface": 100, "price": 2000}


class Stub:
    """Modèle factice : 1 500 DT pour toute annonce."""

    def predict(self, rows):
        return np.array([1500.0])


def fake_bundle():
    card = {"algorithme": "Gradient Boosting", "date": "2026-12-01", "fourchette": [0.81, 1.22],
            "seuils_atypiques": {"haut": 0.5, "bas": 0.35}, "gouvernorats_couverts": ["Tunis"]}
    return {"modele": Stub(), "quartiers": {"Tunis": ["Autre", "La Marsa"]}, "fiche": card}


@pytest.fixture()
def client():
    with TestClient(create_app(config.Settings(KEY), fake_bundle())) as test_client:
        yield test_client


def test_health_is_open_and_reveals_little(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "algorithme": "Gradient Boosting", "date": "2026-12-01"}


def test_predict_refuses_missing_or_wrong_key(client):
    assert client.post("/predict", json=LISTING).status_code == 401
    assert client.post("/predict", json=LISTING, headers={"X-API-Key": "x" * 40}).status_code == 401
    assert client.post("/predict", json=LISTING, headers={"X-API-Key": ""}).status_code == 401


def test_predict_estimates(client):
    response = client.post("/predict", json=LISTING, headers=HEADERS)
    assert response.status_code == 200
    body = response.json()
    assert body["available"] is True
    assert body["estimated_price"] == 1500
    assert body["range_low"] < 1500 < body["range_high"]
    assert body["price_gap_pct"] == 33.3 and body["price_flag"] == "ok"


def test_predict_tells_whether_the_district_is_known(client):
    known = client.post("/predict", json=LISTING, headers=HEADERS).json()
    unknown = client.post("/predict", json={**LISTING, "district": "Le Bardo"}, headers=HEADERS).json()
    blank = client.post("/predict", json={**LISTING, "district": None}, headers=HEADERS).json()
    assert known["district_known"] is True
    assert unknown["available"] and unknown["district_known"] is False
    assert blank["district_known"] is None


def test_predict_without_price_has_no_flag(client):
    body = client.post("/predict", json={**LISTING, "price": None}, headers=HEADERS).json()
    assert body["available"] and body["price_gap_pct"] is None and body["price_flag"] is None


def test_unavailable_estimates(client):
    shared = client.post("/predict", json={**LISTING, "property_type": "colocation"}, headers=HEADERS).json()
    assert shared == {**shared, "available": False, "reason": estimer.UNCOVERED_TYPE, "estimated_price": None}
    elsewhere = client.post("/predict", json={**LISTING, "region": "Gafsa"}, headers=HEADERS).json()
    assert elsewhere["available"] is False and elsewhere["reason"] == estimer.UNCOVERED_GOVERNORATE


@pytest.mark.parametrize("change", [{"price": -5}, {"surface": -1}, {"rooms": "beaucoup"}, {"region": None}])
def test_invalid_input_is_refused(client, change):
    assert client.post("/predict", json={**LISTING, **change}, headers=HEADERS).status_code == 422


def test_no_interactive_documentation(client):
    assert client.get("/docs").status_code == 404
    assert client.get("/openapi.json").status_code == 404


def test_settings_need_a_strong_key(tmp_path, monkeypatch):
    monkeypatch.delenv(config.KEY_NAME, raising=False)
    with pytest.raises(config.ConfigError, match="absente"):
        config.load_settings(tmp_path / "absent.env")
    short = tmp_path / "court.env"
    short.write_text(f"{config.KEY_NAME}=trop-court\n", encoding="utf-8")
    monkeypatch.delenv(config.KEY_NAME, raising=False)
    with pytest.raises(config.ConfigError, match="trop courte"):
        config.load_settings(short)
    short.write_text(f"{config.KEY_NAME}={KEY}\n", encoding="utf-8")
    monkeypatch.delenv(config.KEY_NAME, raising=False)
    assert config.load_settings(short).api_key == KEY


def test_server_address_is_local_only():
    assert config.HOST == "127.0.0.1" and config.PORT == 8000


def test_key_generation(tmp_path):
    env = tmp_path / ".env"
    env.write_text("AUTRE=1\n", encoding="utf-8")
    key, message = genere_cle.run(env, show=True)
    assert len(key) >= config.KEY_MIN_LENGTH and str(env) in message
    assert "AUTRE=1" in env.read_text(encoding="utf-8")
    # Pas d'écrasement sans demande, et la clé n'est pas affichée sans demande
    assert genere_cle.run(env)[0] is None
    new_key, _ = genere_cle.run(env, replace=True)
    assert new_key == "" and key not in env.read_text(encoding="utf-8")


def test_model_of_another_scikit_learn_version_is_refused_before_loading(tmp_path):
    (tmp_path / regles.MODEL_NAME).write_bytes(b"pas un modele : ne doit jamais etre deserialise")
    card = {"versions": {"scikit-learn": "0.0.1"}}
    (tmp_path / regles.CARD_NAME).write_text(json.dumps(card), encoding="utf-8")
    with pytest.raises(chargeur.ModeleIncompatible, match="0.0.1"):
        chargeur.charger(tmp_path)


def test_missing_or_unreadable_card_is_refused(tmp_path):
    with pytest.raises(chargeur.ModeleIncompatible, match="absent"):
        chargeur.charger(tmp_path)
    (tmp_path / regles.CARD_NAME).write_text("{pas du json", encoding="utf-8")
    with pytest.raises(chargeur.ModeleIncompatible, match="illisible"):
        chargeur.charger(tmp_path)
    (tmp_path / regles.CARD_NAME).write_text(json.dumps({"versions": {"scikit-learn": sklearn.__version__}}),
                                             encoding="utf-8")
    with pytest.raises(chargeur.ModeleIncompatible, match="absent"):  # fiche valide, modèle absent
        chargeur.charger(tmp_path)


@pytest.mark.skipif(not (estimer.MODELS_DIR / regles.MODEL_NAME).exists(), reason="modèle non entraîné")
def test_real_model_end_to_end():
    with TestClient(create_app(config.Settings(KEY))) as real:
        assert real.get("/health").json()["algorithme"] == "Gradient Boosting"
        body = real.post("/predict", json=LISTING, headers=HEADERS).json()
        assert body["available"] and 500 < body["estimated_price"] < 6000
        assert body["range_low"] < body["estimated_price"] < body["range_high"]
        assert not real.post("/predict", json={**LISTING, "region": "Gafsa"}, headers=HEADERS).json()["available"]
