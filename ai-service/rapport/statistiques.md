# SmartRent — statistiques des loyers collectés

Généré par `python -m preparation.stats` à partir du jeu nettoyé. Loyers mensuels en dinars.

## Bilan du nettoyage

| Étape | Lignes |
|---|---|
| Lues : Tecnocasa | 540 |
| Lues : immobiliere.tn | 448 |
| Lues : Tayara | 476 |
| Lues : formulaire | 120 |
| Écartées : colocation ou foyer | 43 |
| Écartées : gouvernorat inconnu | 12 |
| Écartées : loyer de 2024 ou avant | 9 |
| Écartées : loyer au m² hors bornes | 5 |
| Écartées : part par personne probable | 2 |
| **Retenues** | **1 513** |
| dont prix demandés (annonces) | 1 416 |
| dont loyers payés (formulaire) | 97 |

Valeurs vidées sans écarter la ligne : surface hors bornes vidée (37), surface d'une maison sous le plancher au m² vidée (11), pièces d'un studio vidées (8).

## Effectifs

![](figures/effectifs_gouvernorats.png)

| Gouvernorat | Tayara | Tecnocasa | formulaire | immobiliere.tn | Total |
|---|---|---|---|---|---|
| Tunis | 44 | 285 | 0 | 99 | 428 |
| Nabeul | 55 | 73 | 0 | 88 | 216 |
| Ariana | 50 | 60 | 1 | 96 | 207 |
| Sousse | 54 | 49 | 1 | 75 | 179 |
| Monastir | 22 | 17 | 82 | 4 | 125 |
| Mahdia | 52 | 12 | 0 | 28 | 92 |
| Ben Arous | 56 | 8 | 1 | 18 | 83 |
| Sfax | 37 | 13 | 3 | 7 | 60 |
| Bizerte | 16 | 4 | 0 | 24 | 44 |
| Manouba | 27 | 6 | 0 | 3 | 36 |
| Kairouan | 1 | 11 | 5 | 1 | 18 |
| Médenine | 4 | 0 | 1 | 5 | 10 |
| Gabès | 4 | 0 | 2 | 0 | 6 |
| Gafsa | 1 | 0 | 1 | 0 | 2 |
| Le Kef | 2 | 0 | 0 | 0 | 2 |
| Jendouba | 2 | 0 | 0 | 0 | 2 |
| Béja | 2 | 0 | 0 | 0 | 2 |
| Sidi Bouzid | 1 | 0 | 0 | 0 | 1 |

**10 gouvernorats atteignent 30 lignes** (1 470 lignes) : Tunis, Nabeul, Ariana, Sousse, Monastir, Mahdia, Ben Arous, Sfax, Bizerte, Manouba. Les autres afficheraient « Estimation non disponible » (seuil à confirmer avec le modèle).

| Type | Tayara | Tecnocasa | formulaire | immobiliere.tn | Total |
|---|---|---|---|---|---|
| appartement | 274 | 430 | 55 | 417 | 1 176 |
| maison | 143 | 100 | 30 | 27 | 300 |
| studio | 13 | 8 | 12 | 4 | 37 |

## Taux de remplissage

| Colonne | Tayara | Tecnocasa | formulaire | immobiliere.tn |
|---|---|---|---|---|
| quartier | 73 % | 96 % | 94 % | 87 % |
| pieces | 98 % | 89 % | 92 % | 95 % |
| surface | 84 % | 98 % | 19 % | 48 % |
| etage | 37 % | 86 % | 0 % | 56 % |
| meuble | 34 % | 34 % | 100 % | 28 % |
| parking | 26 % | 38 % | 4 % | 44 % |
| climatisation | 45 % | 69 % | 53 % | 70 % |
| chauffage | 36 % | 71 % | 21 % | 69 % |
| ascenseur | 19 % | 23 % | 2 % | 29 % |

Un champ vide ne veut pas dire « non ». « quartier » : part des lignes avec un quartier précisé (« Autre » compris).

## Loyers

![](figures/distribution_loyers.png)

22 loyers au-dessus de 6 000 DT ne sont pas représentés.

| Minimum | 10 % | 25 % | Médiane | 75 % | 90 % | Maximum |
|---|---|---|---|---|---|---|
| 150 | 550 | 800 | 1 200 | 1 800 | 3 000 | 10 000 |

![](figures/loyer_gouvernorats.png)

## Quartiers

![](figures/loyer_quartiers.png)

| Gouvernorat | Quartier | Lignes | Loyer médian |
|---|---|---|---|
| Tunis | Lac 1 | 21 | 3 500 |
| Tunis | Gammarth | 35 | 3 000 |
| Tunis | Lac 2 | 19 | 3 000 |
| Tunis | La Marsa | 102 | 2 375 |
| Tunis | Jardins de Carthage | 47 | 2 250 |
| Ariana | Jardins d'El Menzah | 10 | 2 150 |
| Tunis | El Menzah | 34 | 1 700 |
| Nabeul | Hammamet Centre | 30 | 1 550 |
| Nabeul | Hammamet | 63 | 1 500 |
| Tunis | Ain Zaghouan | 42 | 1 500 |
| Ariana | La Soukra | 64 | 1 500 |
| Nabeul | Hammamet Nord | 19 | 1 500 |
| Ariana | Ennasr | 48 | 1 350 |
| Ariana | Cité Ghazela | 20 | 1 300 |
| Tunis | L'Aouina | 50 | 1 300 |
| Nabeul | Nabeul AFH | 21 | 1 300 |
| Sousse | Hergla | 16 | 1 275 |
| Nabeul | Mrezga | 20 | 1 250 |
| Sousse | Sahloul | 18 | 1 225 |
| Sousse | El Kantaoui | 12 | 1 200 |
| Ben Arous | Ezzahra | 20 | 1 200 |
| Ben Arous | Nouvelle Médina | 16 | 1 106 |
| Sousse | Khezama | 15 | 1 100 |
| Ben Arous | Radès | 12 | 1 075 |
| Sousse | Sousse Jawhara | 24 | 1 000 |
| Sousse | Hammam Sousse | 35 | 1 000 |
| Ben Arous | El Mourouj | 11 | 850 |
| Monastir | El Omrane | 17 | 600 |
| Monastir | Stah Jabeur | 42 | 550 |
| Bizerte | Bizerte Nord | 10 | 510 |

## Pièces et surface

![](figures/loyer_pieces.png)

![](figures/loyer_surface.png)

1 122 lignes avec surface. Loyer médian au m² : 12.1 DT. Corrélation entre surface et loyer : 0.66.

## Effet du meublé (appartements S+2)

| Gouvernorat | Meublé | Non meublé | Non précisé |
|---|---|---|---|
| Tunis | 2 500 (53) | — | 1 600 (82) |
| Nabeul | 1 350 (30) | 950 (8) | 1 400 (51) |
| Ariana | 1 375 (14) | — | 1 375 (46) |
| Sousse | 1 200 (28) | 900 (11) | 950 (45) |
| Monastir | 600 (38) | — | 750 (13) |
| Mahdia | 1 100 (5) | — | 850 (42) |
| Ben Arous | — | — | 900 (23) |
| Sfax | — | — | 920 (15) |
| Bizerte | — | — | 700 (6) |
| Manouba | — | — | 750 (9) |

Loyer médian en DT (nombre de lignes). Peu d'annonces disent « non meublé ».

## Écarts entre sources

![](figures/sources_s2.png)

| Gouvernorat | Tecnocasa | immobiliere.tn | Tayara |
|---|---|---|---|
| Tunis | 2 275 | 1 700 | 1 650 |
| Nabeul | 1 450 | 1 300 | 1 225 |
| Ariana | 1 425 | 1 350 | 1 400 |
| Sousse | 1 150 | 900 | 1 050 |
| Monastir | 850 | — | 750 |
| Mahdia | 950 | 800 | 900 |
| Ben Arous | — | 900 | 1 040 |

## Monastir : loyers payés et prix demandés

![](figures/monastir_paye_demande.png)

| Logement | Demandé (lignes) | Payé (lignes) |
|---|---|---|
| appartement S+1 | 1 000 (7) | 550 (9) |
| appartement S+2 | 775 (20) | 600 (34) |

Les deux groupes ne décrivent pas forcément les mêmes logements : l'écart ne mesure pas une marge de négociation.

## Limites

- Les annonces donnent des prix **demandés**, le formulaire des loyers **payés**.
- À Monastir, 66 % des lignes viennent du formulaire, presque toutes meublées.
- Les annonces d'agences sont plutôt de standing élevé ; la couverture est concentrée sur le littoral.
- 6 gouvernorats sur 24 n'ont aucune ligne.
- Meublé et équipements sont souvent vides ou déduits du texte des annonces.
- Des doublons peuvent subsister ; les colocations et les foyers sont hors du modèle.
- Les surfaces et les types saisis par les annonceurs peuvent être faux.
