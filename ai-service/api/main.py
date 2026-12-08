"""Application FastAPI : GET /health (libre) et POST /predict (clé partagée)."""

from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI

from modele import estimer

from . import config
from . import modele as chargeur
from .schemas import Estimate, Listing
from .security import require_key


def create_app(settings=None, bundle=None):
    """`settings` et `bundle` ne sont fournis que par les tests ; sinon ils sont chargés au démarrage."""

    @asynccontextmanager
    async def lifespan(app):
        app.state.settings = settings or config.load_settings()
        app.state.bundle = bundle if bundle is not None else chargeur.charger()
        yield

    # Pas de documentation interactive : le service n'a qu'un seul client
    app = FastAPI(title="SmartRent IA", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)

    @app.get("/health")
    def health():
        card = app.state.bundle["fiche"]
        return {"status": "ok", "algorithme": card["algorithme"], "date": card["date"]}

    @app.post("/predict", response_model=Estimate, dependencies=[Depends(require_key)])
    def predict(listing: Listing):
        return estimer.estimate(listing.model_dump(), app.state.bundle)

    return app
