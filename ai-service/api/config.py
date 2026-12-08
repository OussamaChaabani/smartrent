"""Réglages du service. La clé partagée vient de ai-service/.env (jamais versionné)."""

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
KEY_NAME = "AI_SERVICE_KEY"
KEY_MIN_LENGTH = 32
# Le service n'écoute que sur cette machine : seul Express, installé à côté, peut l'appeler.
HOST, PORT = "127.0.0.1", 8000


class ConfigError(RuntimeError):
    """Réglage manquant ou trop faible : le service refuse de démarrer."""


@dataclass(frozen=True)
class Settings:
    api_key: str


def load_settings(env_file=ENV_FILE):
    load_dotenv(env_file)
    key = os.environ.get(KEY_NAME, "").strip()
    if not key:
        raise ConfigError(f"{KEY_NAME} absente : lancez « python -m api.genere_cle ».")
    if len(key) < KEY_MIN_LENGTH:
        raise ConfigError(f"{KEY_NAME} trop courte (au moins {KEY_MIN_LENGTH} caractères) : "
                          "lancez « python -m api.genere_cle --remplacer ».")
    return Settings(api_key=key)
