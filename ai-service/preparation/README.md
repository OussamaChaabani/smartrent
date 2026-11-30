# Préparation des données (phase 5A)

## Utilisation (depuis `ai-service/`)
```powershell
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m scraping.dedup          # si les annonces ont changé
.venv\Scripts\python -m preparation.clean       # data/clean/
.venv\Scripts\python -m preparation.stats       # rapport/
.venv\Scripts\python -m pytest scraping preparation
```

Entrées : `data/raw/annonces.csv` et le formulaire (`data/raw/formulaire.xlsx`), jamais modifiés.

## Sorties
| Fichier | Contenu | Git |
|---|---|---|
| `data/clean/dataset.csv` | lignes retenues | ignoré |
| `data/clean/ecartees.csv` | lignes écartées, avec le motif | ignoré |
| `data/clean/bilan.json` | effectifs du nettoyage | ignoré |
| `rapport/statistiques.md` et graphiques | chiffres agrégés pour le rapport | versionnable |

Colonnes : `origine` (fichier et ligne), `source`, `nature_prix` (demandé ou payé), `gouvernorat`,
`quartier`, `type`, `pieces` (n de « S+n », 0 pour un studio, 4 pour S+4 ou plus), `surface`, `etage`,
`meuble`, `parking`, `climatisation`, `chauffage`, `ascenseur` (`oui`, `non` ou vide), `annee`, `mois`,
`loyer`. Ni lien, ni texte, ni donnée personnelle.

## Règles de nettoyage (réglages en tête de `clean.py`)
Appliquées dans cet ordre ; aucune valeur n'est inventée et aucun loyer recalculé.

| Cas | Traitement |
|---|---|
| Gouvernorat inconnu | écartée |
| Colocation ou foyer | écartée : le loyer désigne tantôt une part, tantôt le logement |
| Loyer du formulaire « 2024 ou avant » | écartée |
| Surface hors de 15 à 500 m² | surface vidée |
| Maison à moins de 3 DT/m² | surface vidée (elle inclut probablement le terrain) |
| Studio déclaré S+1 ou plus | pièces vidées |
| Loyer au m² au-dessus de 60 DT, ou sous 3 DT pour un appartement ou un studio | écartée |
| Plusieurs occupants et loyer sous 50 % de la médiane de 5 lignes comparables au moins | écartée (part probable) |

Quartiers (`districts.py`) : les écritures connues sont réunies ; le nom du gouvernorat seul devient
« Non précisé » ; les quartiers de moins de 10 lignes deviennent « Autre ».

Après le `--purge` d'un site : relancer la déduplication, le nettoyage et les statistiques.
