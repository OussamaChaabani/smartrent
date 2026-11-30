# Modèle d'estimation du loyer (phase 5B)

## Utilisation (depuis `ai-service/`)
```powershell
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m preparation.clean       # si les données ont changé
.venv\Scripts\python -m modele.train            # quelques minutes
.venv\Scripts\python -m pytest scraping preparation modele
```

## Sorties
| Fichier | Contenu | Git |
|---|---|---|
| `models/modele_prix.joblib` | modèle réentraîné sur toutes les lignes | ignoré |
| `models/modele_prix.json` | fiche : algorithme, mesures, fourchette, gouvernorats couverts, versions | ignoré |
| `rapport/modeles.md`, `rapport/figures_modeles/` | comparaison et analyses, chiffres agrégés | versionnable |

Le fichier `.joblib` est un objet Python sérialisé : ne charger que celui produit ici, avec les mêmes versions.

## Méthode
- Variables : gouvernorat, quartier, type, pièces, surface, étage, meublé, parking, climatisation,
  chauffage, ascenseur (« oui » ou « pas indiqué »), nature du prix (fixée à « demandé » pour l'application).
- Cible : logarithme du loyer ; mesures en dinars.
- 20 % des lignes mis de côté ; validation croisée 5 plis × 3 sur le reste ; lignes de même profil du même côté.
- Linear Regression, Random Forest, Gradient Boosting et XGBoost, comparés à deux références simples.
- Choix : plus faible MAE ; à une erreur type près, le plus simple.
- Fourchette : environ la moitié des loyers demandés.
- Signalement à plus de +50 % ou de −35 % de l'estimation (`regles.py`).
- Estimation proposée avec 30 lignes au moins et une erreur médiane de 30 % au plus.

## Estimer une annonce
Avec Gradient Boosting, `estimer` n'a besoin ni de xgboost ni de matplotlib.
```python
from modele import estimer
bundle = estimer.load_model()
estimer.estimate({"property_type": "appartement", "region": "Tunis", "district": "La Marsa",
                  "rooms": 2, "surface": 100, "price": 2000}, bundle)
```
Les colocations et les gouvernorats non couverts reçoivent `{"available": False, "reason": …}`.
