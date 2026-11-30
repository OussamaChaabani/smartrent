# Collecte d'annonces Tayara

Annonces de **location longue durée** (appartements, maisons et villas, colocations), pour un usage
**académique** : entraîner le modèle de prix de SmartRent. Rien n'est republié.

## Cadre
- `tayara.tn/robots.txt` autorise l'accès (`Allow: /`) ; le script le relit à chaque lancement et le respecte.
- Les conditions d'utilisation (`tayara.tn/terms/`) n'interdisent pas explicitement l'extraction automatique,
  mais limitent l'usage du contenu à une « utilisation normale du site » : on se limite à des données factuelles.
- Une demande d'autorisation a été envoyée à Tayara. **En cas de refus : arrêter et lancer `--purge`.**

## Installation (depuis `ai-service/`)
```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
```

## Utilisation (depuis `ai-service/`)
| Commande | Rôle |
|---|---|
| `.venv\Scripts\python -m scraping.tayara --test` | Lit 5 annonces et affiche le résultat, sans rien écrire |
| `.venv\Scripts\python -m scraping.tayara` | Collecte jusqu'à 500 annonces, 60 au plus par gouvernorat |
| `… --max 300 --max-par-gouvernorat 40` | Autres limites ; `0` supprime la limite par gouvernorat |
| `… --purge` | Supprime les données collectées, après confirmation |
| `.venv\Scripts\python -m pytest scraping` | Tests, sans accès au réseau |

- `--max` compte toutes les annonces du fichier, y compris celles d'un lancement précédent.
- Ctrl+C arrête la collecte ; relancer la même commande reprend au même endroit.
- Une collecte de 500 annonces dure environ une heure.

## Politesse et arrêt
- Une requête à la fois, au moins 4 secondes entre deux.
- User-Agent `SmartRentBot/1.0 (projet academique; collecte limitee)`, sans contact personnel.
- Arrêt immédiat, sans nouvel essai, sur 401, 403, 429, 451, CAPTCHA, page sans les données attendues
  ou redirection hors de tayara.tn. Ne pas relancer aussitôt.
- Erreur du serveur ou du réseau : deux nouveaux essais (30 s puis 90 s), puis arrêt.
- Une catégorie est abandonnée après 15 pages sans annonce retenue.

## Données
Résultat : `ai-service/data/raw/tayara.csv` (ignoré par Git), avec l'état de reprise `tayara_etat.json`.
Colonnes du Google Sheet de collecte manuelle, dans le même ordre, puis « Étage ».

| Colonnes | Origine |
|---|---|
| Gouvernorat, ville, loyer, mois | Champs de l'annonce |
| Surface | Champ « Superficie » ; s'il manque, le texte (« 90 m² », « 90m2 », « 90 mètres »), signalé dans « Remarque » |
| Type de logement | Catégorie, précisée par le titre (studio, chambre, foyer) |
| Nombre de pièces | « S+n » du titre ou de la description, sinon champ « Chambres » (signalé dans « Remarque ») |
| Meublé | Titre et description, signalé dans « Remarque » ; vide si ambigu |
| Équipements, transport, étage | Déduits du titre et de la description |

- Le titre et la description sont lus **en mémoire seulement**. Ni nom, ni téléphone, ni e-mail, ni texte,
  ni photo ne sont enregistrés. Un lien contenant un numéro de téléphone est nettoyé.
- Une surface n'est jamais obligatoire. Dans le texte, les valeurs hors de 15 à 500 m², les distances,
  les surfaces de terrasse, jardin ou pièce et les valeurs contradictoires sont ignorées.
- Une information non trouvée reste **vide**. `FAUX` signifie que le texte dit que l'équipement est absent.
  `Transport < 10 min` vaut `Oui` quand le texte annonce un transport proche : la durée n'est pas vérifiée.
- Écartées : ventes, annonces sans loyer, locations à la nuit, au jour, à la semaine ou de vacances,
  demandes de logement, loyers hors de 150 à 10 000 DT (80 à 1 500 DT en colocation ou foyer).

## Limites à traiter au nettoyage
- Les champs sont saisis par les annonceurs : surfaces ou types de transaction faux, doublons.
- Les déductions à partir du texte peuvent se tromper : vérifier un échantillon.
- Vide ne veut pas dire « non » : à prendre en compte avant l'entraînement.
- Les annonces récentes viennent surtout de quelques gouvernorats.
