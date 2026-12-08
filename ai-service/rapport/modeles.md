# SmartRent — modèles d'estimation du loyer

Généré par `python -m modele.train`.

1513 lignes : 1211 pour l'entraînement et la validation croisée (5 plis × 3), 302 pour le test, mis de côté jusqu'à la fin. Les lignes de même profil restent du même côté.

## Comparaison

### Validation croisée (moyenne des plis)

| Modèle | MAE (DT) | RMSE (DT) | R² | Erreur médiane | Variation de la MAE | Réglages retenus |
|---|---|---|---|---|---|---|
| Médiane par gouvernorat | 617 | 1 080 | 0.22 | 30 % | ± 39 | — |
| Médiane au m² par quartier | 530 | 924 | 0.43 | 26 % | ± 33 | — |
| Linear Regression | 430 | 789 | 0.59 | 21 % | ± 36 | — |
| Random Forest | 440 | 810 | 0.56 | 21 % | ± 33 | n_estimators=400, min_samples_leaf=1, max_features=0.33 |
| **Gradient Boosting** | 424 | 762 | 0.61 | 20 % | ± 32 | n_estimators=400, learning_rate=0.08, max_depth=2 |
| XGBoost | 420 | 753 | 0.62 | 20 % | ± 32 | n_estimators=600, learning_rate=0.03, max_depth=3, min_child_weight=5 |

![](figures_modeles/comparaison_mae.png)

**Choix : Gradient Boosting.** La plus faible MAE est celle de XGBoost (420 DT). Un modèle plus simple est préféré s'il reste à moins d'une erreur type de ce résultat (8 DT).

**XGBoost est légèrement meilleur** : 420 contre 424 DT en validation, 372 contre 383 DT sur le test. Gradient Boosting est retenu par la règle de parcimonie : l'écart en validation reste dans la marge. Son déploiement est aussi plus simple : scikit-learn suffit au service, sans la dépendance supplémentaire à xgboost.

### Test mis de côté

| Modèle | MAE (DT) | RMSE (DT) | R² | Erreur médiane |
|---|---|---|---|---|
| Médiane par gouvernorat | 613 | 1 088 | 0.21 | 30 % |
| Médiane au m² par quartier | 484 | 889 | 0.47 | 23 % |
| Linear Regression | 395 | 720 | 0.66 | 20 % |
| Random Forest | 435 | 831 | 0.54 | 20 % |
| **Gradient Boosting** | 383 | 699 | 0.67 | 19 % |
| XGBoost | 372 | 675 | 0.70 | 18 % |

Le choix repose sur la validation croisée, pas sur ce tableau.

### Variantes du modèle choisi (validation croisée)

| Variante | MAE (DT) | RMSE (DT) | R² | Erreur médiane |
|---|---|---|---|---|
| Modèle choisi | 424 | 762 | 0.61 | 20 % |
| Sans la nature du prix | 428 | 771 | 0.60 | 20 % |
| Meublé et équipements à trois valeurs | 423 | 760 | 0.61 | 20 % |

## Erreur par gouvernorat

Estimation proposée avec au moins 30 lignes **et** une erreur médiane d'au plus 30 % en validation croisée.

| Gouvernorat | Lignes | Erreur médiane | Sur les prix demandés | MAE (DT) | Test : erreur (lignes) | Estimation |
|---|---|---|---|---|---|---|
| Tunis | 428 | 21 % | 21 % | 653 | 17 % (86) | oui |
| Nabeul | 216 | 19 % | 19 % | 366 | 17 % (43) | oui |
| Ariana | 207 | 16 % | 16 % | 458 | 16 % (41) | oui |
| Sousse | 179 | 20 % | 20 % | 324 | 23 % (35) | oui |
| Monastir | 125 | 16 % | 29 % | 268 | 15 % (25) | oui |
| Mahdia | 92 | 28 % | 28 % | 365 | 28 % (18) | oui |
| Ben Arous | 83 | 19 % | 19 % | 288 | 22 % (17) | oui |
| Sfax | 60 | 28 % | 26 % | 257 | 29 % (12) | oui |
| Bizerte | 44 | 24 % | 24 % | 185 | 37 % (9) | oui |
| Manouba | 36 | 16 % | 16 % | 137 | 8 % (7) | oui |
| Kairouan | 18 | 13 % | 15 % | 133 | — | non disponible |
| Médenine | 10 | 35 % | 34 % | 413 | — | non disponible |
| Gabès | 6 | 17 % | 46 % | 168 | — | non disponible |
| Béja | 2 | 63 % | 63 % | 300 | — | non disponible |
| Gafsa | 2 | 20 % | — | 50 | — | non disponible |
| Jendouba | 2 | 206 % | 206 % | 433 | — | non disponible |
| Le Kef | 2 | 44 % | 44 % | 163 | — | non disponible |
| Sidi Bouzid | 1 | — | — | — | — | non disponible |

![](figures_modeles/erreur_gouvernorats.png)

## Fourchette conseillée

De **-19 %** à **+22 %** autour de l'estimation, d'après les erreurs hors pli sur les prix demandés. Objectif : contenir environ 50 % des loyers.

| Groupe (test) | Lignes | Dans la fourchette | MAE (DT) | RMSE (DT) | R² | Erreur médiane |
|---|---|---|---|---|---|---|
| Toutes les lignes du test | 302 | 54 % | 383 | 699 | 0.67 | 19 % |
| Prix demandés | 284 | 54 % | 400 | 720 | 0.66 | 19 % |
| Loyers payés | 18 | 61 % | 107 | 146 | -0.08 | 14 % |
| Gouvernorats couverts | 293 | 54 % | 386 | 707 | 0.67 | 19 % |
| Avec surface | 232 | 53 % | 393 | 681 | 0.70 | 19 % |
| Sans surface | 70 | 57 % | 349 | 757 | 0.55 | 15 % |
| Source : Tayara | 95 | 49 % | 279 | 434 | 0.70 | 21 % |
| Source : Tecnocasa | 112 | 54 % | 561 | 990 | 0.61 | 19 % |
| Source : formulaire | 18 | 61 % | 107 | 146 | -0.08 | 14 % |
| Source : immobiliere.tn | 77 | 58 % | 317 | 507 | 0.28 | 15 % |

## Variables les plus influentes

![](figures_modeles/influence.png)

| Variables | Hausse de la MAE (DT) |
|---|---|
| localisation (gouvernorat, quartier) | 264 |
| surface | 179 |
| pièces | 84 |
| nature du prix | 28 |
| meublé | 25 |
| parking | 20 |
| étage | 7 |
| climatisation | 7 |
| chauffage | 5 |
| type | 4 |
| ascenseur | 2 |

Une influence mesurée n'est pas une cause. Des variables liées se partagent l'influence.

![](figures_modeles/test_estimations.png)

## Prix atypiques

Un écart avec l'estimation est une aide à la décision, jamais une accusation.

| Drapeau (prix demandés, hors pli) | Part des annonces |
|---|---|
| Prix cohérent | 65 % |
| Bonne affaire | 16 % |
| Au-dessus de l'estimation | 11 % |
| En dessous de l'estimation | 9 % |

Un loyer est signalé à plus de 50 % au-dessus de l'estimation ou à plus de 35 % en dessous : les loyers s'écartent davantage vers le haut.

Comparaison avec Isolation Forest sur 1211 lignes : ces seuils en signalent 229, Isolation Forest réglé sur la même proportion 228, dont 101 en commun. Isolation Forest repère des profils rares, pas des écarts au prix attendu : il n'est pas utilisé dans l'application.

## Limites

- Les annonces donnent des prix demandés ; les loyers payés viennent surtout de Monastir.
- Surface, meublé et équipements sont souvent absents ; l'état et le standing ne sont pas connus.
- Une case non cochée compte comme « pas indiqué ». Les équipements déclarés signalent aussi le standing : une annonce qui en déclare peu reçoit une estimation nettement plus basse. L'application invitera l'annonceur à cocher ses équipements.
- Les agences, plutôt haut de gamme, pèsent dans certains gouvernorats.
- Les quartiers rares sont regroupés ; leur liste est calculée sur le jeu entier, sans les loyers.
- Le quartier pèse beaucoup. Un quartier absent du modèle (« Autre », par exemple Le Bardo) ou non précisé n'est pas estimé comme la moyenne de son gouvernorat : pour un appartement de 80 m², 3 pièces, meublé avec parking, à Tunis, l'estimation est de 1339 DT sans quartier, 1603 DT pour « Autre », 1489 DT à El Menzah, 1861 DT à La Marsa et 2128 DT au Lac 1. L'application invite l'annonceur à préciser son quartier.
- Le réglage et le choix utilisent la même validation croisée : seul le test est indépendant.
- Les données datent de 2025 et 2026 : le modèle devra être réentraîné.
