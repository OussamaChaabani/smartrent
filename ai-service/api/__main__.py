"""Lancement : « python -m api » (écoute sur 127.0.0.1:8000, jamais sur le réseau)."""

import sys

import uvicorn

from . import config
from .main import create_app
from .modele import ModeleIncompatible


def main():
    try:
        config.load_settings()  # échec rapide, avant d'ouvrir le port
        app = create_app()
        uvicorn.run(app, host=config.HOST, port=config.PORT, log_level="info")
    except (config.ConfigError, ModeleIncompatible) as error:
        sys.exit(f"Démarrage refusé : {error}")


if __name__ == "__main__":
    main()
