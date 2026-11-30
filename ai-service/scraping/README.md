# Collecte d'annonces de location

Annonces de **location longue durée**, pour un usage **académique** : entraîner le modèle de prix de
SmartRent. Rien n'est republié.

## Sites
| Site | Module | Cadre |
|---|---|---|
| Tayara | `scraping.tayara` | `robots.txt` autorise l'accès ; conditions : pas d'interdiction explicite de l'extraction, mais usage limité à une « utilisation normale du site ». Autorisation demandée |
| Tecnocasa | `scraping.tecnocasa` | `robots.txt` autorise l'accès ; aucune condition d'utilisation trouvée. Autorisation demandée |
| immobiliere.tn | `scraping.immobiliere` | pas de `robots.txt` (code 404) ; les conditions d'utilisation, qui s'adressent aux annonceurs, n'interdisent pas l'extraction |

**En cas de refus d'un site : arrêter et lancer son `--purge`.** Les sites dont `robots.txt` ou les
conditions interdisent l'extraction ne sont pas collectés.

## Installation (depuis `ai-service/`)
```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
```

## Utilisation (depuis `ai-service/`)
Remplacer `<site>` par `tayara`, `tecnocasa` ou `immobiliere`.

| Commande | Rôle |
|---|---|
| `.venv\Scripts\python -m scraping.<site> --test` | Lit 5 annonces et affiche le résultat, sans rien écrire |
| `.venv\Scripts\python -m scraping.<site>` | Collecte (voir les limites par défaut ci-dessous) |
| `… --purge` | Supprime les données de ce site, après confirmation |
| `.venv\Scripts\python -m pytest scraping` | Tests, sans accès au réseau |

| Site | Limites par défaut | Durée d'une collecte complète |
|---|---|---|
| Tayara | `--max 500 --max-par-gouvernorat 60` (`0` : sans limite par gouvernorat) | environ une heure |
| Tecnocasa | toutes les annonces (`--max` pour limiter) | environ une heure |
| immobiliere.tn | `--max 600 --max-par-gouvernorat 100` (`0` : sans limite par gouvernorat) | environ une heure |

- `--max` compte toutes les annonces du fichier, y compris celles d'un lancement précédent.
- Ctrl+C arrête la collecte ; relancer la même commande reprend au même endroit.

## Politesse et arrêt
- Une requête à la fois, au moins 4 secondes entre deux.
- User-Agent `SmartRentBot/1.0 (projet academique; collecte limitee)`, sans contact personnel.
- Arrêt immédiat, sans nouvel essai, sur 401, 403, 429, 451, CAPTCHA, page sans les données attendues
  ou redirection hors du site. Ne pas relancer aussitôt.
- Erreur du serveur ou du réseau : deux nouveaux essais (30 s puis 90 s), puis arrêt.
- Annonce qui redirige en boucle (Tecnocasa, immobiliere.tn) : considérée comme retirée ; arrêt à la
  troisième de suite.

## Données
Résultat : `ai-service/data/raw/<site>.csv` (ignoré par Git), avec l'état de reprise `<site>_etat.json`.
Colonnes du Google Sheet de collecte manuelle, dans le même ordre, puis « Étage » ; Tecnocasa et
immobiliere.tn ajoutent « Référence agence » (code du type `MVL0366` cité dans l'annonce, pour repérer
les doublons entre sites).

Communes à tous les sites :
- Le titre et la description sont lus **en mémoire seulement**. Ni nom, ni agence, ni téléphone, ni e-mail,
  ni adresse exacte, ni coordonnées, ni texte, ni photo ne sont enregistrés.
- Une information non trouvée reste **vide**. `FAUX` signifie que l'annonce dit que l'équipement est absent.
  `Transport < 10 min` vaut `Oui` quand le texte annonce un transport proche : la durée n'est pas vérifiée.
- Une surface n'est jamais obligatoire. Dans le texte, les valeurs hors de 15 à 500 m², les distances,
  les surfaces de terrasse, jardin ou pièce et les valeurs contradictoires sont ignorées.
- Écartées : ventes, annonces sans loyer, locations à la nuit, au jour, à la semaine ou de vacances,
  demandes de logement, loyers hors de 150 à 10 000 DT (80 à 1 500 DT en colocation ou foyer).

### Tayara
- Catégories : appartements, maisons et villas, colocations. Une catégorie est abandonnée après
  15 pages sans annonce retenue. Un lien contenant un numéro de téléphone est nettoyé.

| Colonnes | Origine |
|---|---|
| Gouvernorat, ville, loyer, mois | Champs de l'annonce |
| Surface | Champ « Superficie » ; s'il manque, le texte (« 90 m² », « 90m2 », « 90 mètres »), signalé dans « Remarque » |
| Type de logement | Catégorie, précisée par le titre (studio, chambre, foyer) |
| Nombre de pièces | « S+n » du titre ou de la description, sinon champ « Chambres » (signalé dans « Remarque ») |
| Meublé | Titre et description, signalé dans « Remarque » ; vide si ambigu |
| Équipements, transport, étage | Déduits du titre et de la description |

### Tecnocasa
- Appartements et villas ; les adresses viennent du plan du site, hors Grand Tunis d'abord.
- Écartées aussi : loyer non affiché (« Informations en agence ») et loyer affiché **par an** (les montants
  ressemblent à des loyers mensuels : période douteuse).

| Colonnes | Origine |
|---|---|
| Loyer, surface, quartier | Champs de l'annonce |
| Gouvernorat | Région du site ; « Cap Bon » : Nabeul ; « Grand Tunis » : d'après la ville |
| Mois | Dernière publication de l'annonce |
| Nombre de pièces | « S+n » du titre ou de la description ; le champ « Pièces » du site, incohérent, est ignoré |
| Meublé, équipements, étage | Champs de l'annonce, sinon le texte |

### immobiliere.tn
- Appartements et maisons, **annonces publiées depuis 2025**.
- En deux temps : toutes les pages de liste (date, loyer, gouvernorat), puis les fiches, en servant
  d'abord les gouvernorats les moins représentés, annonces les plus récentes en premier.
- Écartées aussi : date inconnue, loyer non mensuel, et annonces dont le titre contient un numéro de
  téléphone (l'adresse de l'annonce le reprendrait).
- Rien n'est lu à partir du bloc de contact de la fiche.

| Colonnes | Origine |
|---|---|
| Gouvernorat, quartier, mois | Page de liste |
| Loyer | Données de la fiche (période vérifiée sur la liste) |
| Surface | « Superficie Couverte », sinon surface totale (signalée pour les maisons), sinon le texte ; moins de 15 m² : ignorée |
| Nombre de pièces | « S+n » du titre ou de la description, sinon champ « Chambres » (signalé) |
| Équipements | Cochés sur la fiche, sinon le texte |
| Meublé, étage, transport | Titre et description |

## Déduplication (sans réseau)
`.venv\Scripts\python -m scraping.dedup` réunit les fichiers des trois sites sans les modifier.

| Niveau | Critère | Effet |
|---|---|---|
| Certain | même référence d'agence, même gouvernorat, loyers proches à 10 % près | une seule ligne gardée |
| Probable | mêmes gouvernorat, type, pièces, loyer et surface, tous renseignés (surface de 15 m² au moins), **sans indice de différence** | une seule ligne gardée, à vérifier |

- La référence vient de la colonne « Référence agence » ou, pour Tayara, de l'adresse de l'annonce.
- La ligne la plus complète est gardée ; à égalité : Tecnocasa, immobiliere.tn, Tayara.
- `data/raw/annonces.csv` : les annonces uniques, avec une colonne « Doublon ».
- Indices de différence : quartiers différents (un quartier égal au nom du gouvernorat n'en est pas
  un), meublé « Oui » contre « Non », références d'agence différentes. Les deux lignes sont alors gardées.
- `data/raw/doublons.csv` : chaque groupe, ligne gardée et lignes retirées. Deux logements d'une même
  résidence peuvent encore être confondus.
- Le formulaire n'est pas lu : il sera fusionné au nettoyage.
- Après un `--purge`, supprimer ou régénérer ces deux fichiers.

## Limites à traiter au nettoyage
- Les champs sont saisis par les annonceurs : surfaces ou types de transaction faux, doublons.
- Les déductions à partir du texte peuvent se tromper : vérifier un échantillon.
- Vide ne veut pas dire « non » : à prendre en compte avant l'entraînement.
- Les annonces récentes viennent surtout de quelques gouvernorats.
- Les annonces d'agences (Tecnocasa, immobiliere.tn) sont plutôt de standing élevé : le modèle devra en
  tenir compte.
- Certaines surfaces dépassent 500 m² (terrain compris) : à filtrer.
