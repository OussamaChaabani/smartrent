"""Clé partagée entre Express et ce service, envoyée dans l'en-tête X-API-Key."""

import hmac
from typing import Optional

from fastapi import Header, HTTPException, Request, status


def require_key(request: Request, x_api_key: Optional[str] = Header(default=None)):
    expected = request.app.state.settings.api_key
    # Comparaison à durée constante ; le message ne dit pas si la clé manquait ou était fausse
    if not x_api_key or not hmac.compare_digest(x_api_key.encode(), expected.encode()):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Clé invalide.")
