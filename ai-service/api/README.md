# Service d'estimation du loyer (phase 5C)

Service FastAPI appelé **uniquement par Express** (jamais par le navigateur). Il charge le modèle de la 5B
(`models/`, produit par `python -m modele.train`) et renvoie l'estimation, la fourchette et le drapeau de prix.

## Utilisation (depuis `ai-service/`)
```powershell
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m api.genere_cle     # écrit AI_SERVICE_KEY dans ai-service/.env (jamais versionné)
.venv\Scripts\python -m api                # écoute sur 127.0.0.1:8000
.venv\Scripts\python -m pytest api         # tests
```
`python -m api.genere_cle --afficher` affiche la clé (à copier dans `backend/.env` en 5D) ;
`--remplacer` en génère une nouvelle (Express doit alors recevoir la même).

## Routes
| Route | Accès | Rôle |
|---|---|---|
| `GET /health` | libre | `{"status": "ok", "algorithme", "date"}` |
| `POST /predict` | en-tête `X-API-Key` | estimation d'une annonce (colonnes de `listings`) |

Entrée de `/predict` : `property_type`, `region` (obligatoires), `district`, `surface`, `rooms`, `floor`,
`furnished`, `parking`, `air_conditioning`, `heating`, `elevator`, `price` (facultatifs ; champs inconnus ignorés).
Sortie : `available`, `reason`, `estimated_price`, `range_low`, `range_high`, `price_gap_pct`, `price_flag`
(`good`, `ok`, `high`, `low`). Sans estimation : `available: false` et `reason` (`type_non_couvert`,
`gouvernorat_non_couvert`). Sans `price`, pas d'écart ni de drapeau.

## Sécurité
- Écoute sur `127.0.0.1:8000` seulement (non configurable).
- Clé partagée de 32 caractères au moins, comparée à durée constante ; refus (401) si absente ou fausse.
- Le service refuse de démarrer sans clé ou avec un modèle entraîné par une autre version de scikit-learn
  (la fiche JSON est vérifiée avant de désérialiser le `.joblib`).
- Pas de documentation interactive (`/docs`, `/openapi.json` désactivés).
