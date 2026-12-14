# SmartRent – contexte du projet

## Le projet
SmartRent est une plateforme web (projet académique, Tunisie, 2026) d'aide à la location immobilière.
Elle recommande des logements selon le profil de l'utilisateur, estime le prix d'un logement par IA,
détecte les prix atypiques et calcule le coût mensuel global (loyer + transport + charges).
Utilisateurs cibles : étudiants, jeunes travailleurs, particuliers.
Couverture : toute la Tunisie ; les utilisateurs peuvent être dans n'importe lequel des 24 gouvernorats.
Aucun texte ni valeur par défaut ne suppose un lieu particulier.
Langues de l'interface : français (par défaut), arabe et anglais (à partir de la phase 7).
Périmètre : application web uniquement (pas d'application mobile), avec un affichage adapté au mobile.
Date de rendu : 31 décembre 2026.

Le cahier des charges complet est dans `SmartRent_Cahier_des_Charges.pdf` (s'il est présent à la racine).

## Stack
- Frontend : React 18 + Vite 5 + React Router 6 (`smartrent-frontend/`)
- Backend (`backend/`) : Node.js + Express, architecture en couches : routes → controllers → services → data
- Base de données / Auth / Storage : Supabase (PostgreSQL, RLS activé)
- IA (`ai-service/`) : Python + FastAPI + scikit-learn / XGBoost, service séparé appelé par Express uniquement

Architecture : monolithe Express en couches + service IA indépendant.
```
React ──► Express (API REST) ──► FastAPI (IA)
  │            │
  └─ Auth ─────┴──► Supabase (DB + Auth + Storage)
```
Le frontend parle à Supabase uniquement pour l'authentification ; le reste passe par Express.
Le prix estimé et le drapeau d'anomalie sont calculés une fois à la publication d'une annonce et
stockés en base (pas d'appel IA à chaque recherche).

## Dépôt
Racine Git : `smartrent/` (branche `main`). Le frontend est dans `smartrent-frontend/`, l'API dans `backend/`.

## Frontend : état actuel
```
smartrent-frontend/src/
├── pages/        Home, Login, NouveauMotDePasse, Profil, Recherche, Detail, Comparer, Favoris,
│                 Dashboard, MesAnnonces, NotFound (un fichier .css par page, scopé par .pg-<page>)
├── components/   PageLayout, Navbar, Footer, ListingCard, FavoriteCard, ScoreBadge, PriceBadge,
│                 FilterSidebar, états (states.jsx), ErrorBoundary, etc. (un .css par composant)
├── hooks/        useAsync.js, useFavorites.js, useCompareSelection.js
├── services/     accès aux données : tous les appels à l'API Express
├── i18n/         index.js (t, setLanguage, useLanguage…), locales/fr.json, en.json, ar.json (voir « Phase 7 »)
├── constants/    options.js (listes communes, alignées sur supabase/schema.sql, vérifiées par un test)
├── context/      AuthContext.jsx (session, profil, signIn, signUp, signOut, resetPassword, updatePassword)
├── lib/          api.js et apiClient.js (appels à l'API), supabase.js, authErrors.js (messages d'erreur traduits), format.js (affichage),
│                 redirect.js (retour sûr après connexion) ; tests Vitest dans les fichiers *.test.js
├── styles/       tokens.css (variables), base.css (classes « ui- », propriétés CSS logiques)
├── App.jsx       routes
└── main.jsx
```
Routes publiques : `/login`, `/nouveau-mot-de-passe`. Toutes les autres exigent une connexion :
`/`, `/profil`, `/recherche`, `/logement/:id`, `/comparer`, `/favoris`, `/dashboard`, `/mes-annonces`, et la page 404.

Ce qui fonctionne : navigation, design des écrans, inscription / connexion / déconnexion / mot de passe oublié
(Supabase) ; profil, accueil, recherche (filtres, tri, « Voir plus »), fiche et favoris par l’API.

La comparaison, le dashboard et « mes annonces » passent aussi par l’API : plus aucune donnée fictive dans le
frontend (seul l’exemple de la page d’accueil est illustratif). Les annonces `seed` et leurs estimations sont des données de test.

## Supabase
Le SQL exécuté dans Supabase est dans `supabase/schema.sql`, `supabase/functions.sql` puis `supabase/phase3.sql`
(droits sur les annonces ; à relancer si l'un des deux premiers est relancé) et `supabase/phase3c.sql`
(comptage des consultations de ses annonces).
Phase 4 : `supabase/phase4.sql` (« Toute la Tunisie » par défaut) et `supabase/seed_regions.sql`
(annonces de test hors Grand Tunis ; à relancer si `schema.sql` est relancé).
Ces fichiers font référence : ne pas relancer `schema.sql` sans prévenir (il supprime et recrée les annonces `seed`).

Tables (schéma `public`) : `profiles` (préférences + poids du score, lié à `auth.users`),
`listings` (annonces, `estimated_price`, `price_gap_pct`, `price_flag`, `lat`, `lng`, `source`),
`favorites`, `listing_views`, `comparisons`. RLS activé sur toutes les tables.
Fonctions : `distance_km(lat1, lng1, lat2, lng2)`, triggers `updated_at` et `handle_new_user`
(création automatique du profil à l'inscription). Bucket storage : `listing-photos`.
16 annonces de test avec `source = 'seed'`.
Les annonces `seed` sont des données de test, à exclure de l’entraînement des modèles.
`npm run essai` utilise temporairement l’Université de la Manouba comme lieu (lat 36.8110, lng 10.0610).

Variables d'environnement du frontend (`smartrent-frontend/.env`) :
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
VITE_API_URL=            # facultative en local : http://localhost:3001/api
```

## Backend
Voir `backend/README.md`. Tests : `npm test` dans `backend/` ; essai réel : `npm run essai`.
L'adresse Supabase se termine par `.supabase.co` (même valeur dans les deux fichiers `.env`).
Les requêtes à la base sont faites avec le jeton de la personne connectée (RLS appliqué) ; la clé secrète
n'est pas utilisée avant la phase 5. Variables : voir `backend/.env.example`.

Décisions de la phase 3 :
- Étapes 3A (fondations, profil, SQL), 3B (recherche, score, coût global, lieux), 3C (favoris, comparaisons, annonces, dashboard).
- Coordonnées : liste fixe sans service externe (chefs-lieux des 24 gouvernorats, principales universités du pays,
  quartiers du Grand Tunis) ; la collecte par Google Form couvre toute la Tunisie. Une annonce prend la position de son quartier.
- Transport mensuel selon la distance au lieu de la personne : 0 sous 500 m, sinon 10 DT + 7 DT par km, plafond 120 DT ;
  sans coordonnées, valeur de l'annonce. Charges par défaut : 40 DT. Ces valeurs vont dans un fichier de configuration.
- Lecture des annonces réservée aux personnes connectées.
- Les temps de trajet fictifs sont retirés en phase 4.
- Régions : les 24 gouvernorats, plus les choix groupés « Toute la Tunisie » (défaut) et « Grand Tunis ».
  Listes dans `backend/src/constants/regions.js` et `smartrent-frontend/src/constants/options.js` (test de cohérence).

Les routes de l’API sont décrites dans `backend/README.md`.

Décisions de la phase 4 :
- Étapes 4A (client API, profil), 4B (recherche, fiche, favoris, accueil), 4C (comparaison, annonces, dashboard).
- Région choisie par la personne, « Toute la Tunisie » par défaut ; lieux dans les grandes villes de tout le pays.
- Cartes remplacées par un encadré « Carte bientôt disponible » jusqu'à la phase 6 (remplacé en 6A).
- Comparaison de 2 à 4 logements, sélection gardée dans le navigateur.
- Bouton « Contacter l'annonceur » retiré (aucune information de contact en base).
- Photos masquées jusqu'à la phase 6 (faites en 6C).
- Une annonce jamais recalculée par le modèle garde « Prix estimé (données de test) » (`ESTIMATE_TEST_LABEL`) ;
  les autres affichent « Prix estimé par l'IA » (`lib/estimate.js`).
- Graphique du dashboard renommé « Loyers moyens par quartier ».
- Filtres de recherche conservés dans l’adresse de la page ; seuls les filtres choisis excluent des annonces, sauf le budget (règle changée le 11 déc.) :
  les annonces au-dessus du budget du profil sont masquées par défaut (« N logements au-dessus de ton budget sont cachés » + lien `over_budget=show` ; un loyer maximum choisi remplace le budget ;
  l'API renvoie `hidden_over_budget`). Vos propres annonces ne sont pas proposées. « Recommandations » du dashboard = nombre de résultats de la recherche par défaut (même nombre aux deux endroits).
- Le lieu et le budget saisis sur l’accueil sont enregistrés dans le profil.
- La sélection à comparer est gardée dans le navigateur, un choix par compte (`lib/compareSelection.js`).
- Une comparaison n'est enregistrée (historique, dashboard) qu'à la demande de la personne.
- Un coût sans transport connu n'est jamais présenté comme le plus bas.

## Phase 6 (V2)
Ordre décidé : 0 (quartier peu représenté), 6A carte, 6B dashboard ; 6C photos faite après le multilingue.
- Étape 0 : le service IA renvoie `district_known` ; Express enregistre `estimate_status = ok_quartier_peu_represente`
  (pas de SQL) et l'application affiche « Ce quartier est peu représenté dans nos données : estimation moins précise ».
- 6A : carte Leaflet 1.9 + react-leaflet 4 + tuiles OpenStreetMap (attribution affichée, usage léger), chargée à la demande
  (`components/MapView.jsx` → `ListingMap.jsx`). Repères = éléments HTML (`divIcon`, pas d'image). Les annonces à la même position
  (quartier) sont regroupées en un repère avec leur nombre (`lib/mapPoints.js`) ; fenêtre cliquable vers les fiches. Le contexte
  de l'API renvoie `place_lat` / `place_lng` (lieu du profil, repère bleu). Recherche : carte = annonces de la liste ; fiche : une annonce.

- 6B : dashboard vérifié contre la base avec le compte de test (consultations, favoris, comparaisons, loyers par quartier, budget,
  recommandations, activité : tout concorde). Loyers moyens : colocations exclues (prix par chambre), un même quartier de deux
  gouvernorats donne deux lignes, le nombre d'annonces est indiqué. Phase 6 : 6A et 6B faites, 6C (photos) après le multilingue.

## Phase 7 (multilingue) : faite
Français (défaut), anglais, arabe (droite à gauche). Étapes : 7A noyau, 7B codes dans l'API, 7C anglais et sélecteur, 7D arabe et RTL, 7E tests.
- `i18next` seul (pas `react-i18next`) : `src/i18n/index.js` exporte `t()` (utilisable partout, y compris dans `lib/`), `setLanguage`, `useLanguage`,
  `isRtl`, `isolate` (texte latin dans une phrase arabe), `ltr` (nombre signé ou en % lu de gauche à droite). Langue mémorisée dans
  `localStorage` (`smartrent.lang`) ; `<html lang dir>` mis à jour ; `App.jsx` recrée tout l'arbre des pages quand la langue change
  (`key={language}`), donc les textes calculés au rendu suffisent. Les listes de `constants/options.js` ont des libellés en accesseurs (`get label()`).
- Ajouter un texte : une clé dans les TROIS fichiers (le test `i18n.test.jsx` échoue sinon : mêmes clés, mêmes `{{variables}}`, pluriels arabes
  à six formes `_zero/_one/_two/_few/_many/_other`).
- API : aucune phrase destinée à l'écran. Erreurs : `code` traduit par `errors.<code>` (`lib/apiError.js`) ; validation : `details[] = { field, code, params }`
  (`lib/apiDetails.js`) ; score : `code` + `params` (`lib/scoreText.js`) ; résumé de comparaison et activité du dashboard : données seules (`lib/activity.js`).
- Arabe : chiffres occidentaux (`ar-u-nu-latn`), police Noto Sans Arabic en repli d'Inter, CSS en propriétés logiques, jauge de prix en `dir="ltr"`,
  flèches « retour » inversées dans la traduction. Noms de lieux en lettres latines (traduction = perspective du rapport).
- Relecture de l'arabe par l'utilisateur : `rapport/TEXTES_ARABES.md` (tableau français / arabe, une ligne par clé).
- Tests du backend : `npm test` lance vitest avec `--pool=forks` (le pool par défaut plante avec Node 26).

## Phase 6C (photos) : faite
- Bucket Supabase `listing-photos` (public en lecture ; envoi et suppression dans son dossier `<id utilisateur>/`), limites de `supabase/phase6c.sql` : 2 Mo, JPEG / PNG / WebP, 10 photos par annonce.
- Le navigateur réduit la photo (1600 px, JPEG) puis l'envoie à Supabase Storage (`lib/photos.js`, `components/PhotoPicker.jsx`) ; l'API ne reçoit que les chemins (`photos`,
  validés : forme, doublons, dossier de la personne ; `photo_not_own`) et efface les fichiers retirés ou d'une annonce supprimée. La première photo est la couverture.
- Affichage : `ListingPhoto photo=…` (cartes, favoris, comparaison), `PhotoGallery` sur la fiche ; sans photo, l'emplacement coloré. Les annonces `seed` ont depuis le 14 déc. des photos d'illustration Pixabay (dossier `00000000-…`, crédits dans `rapport/PHOTOS_CREDITS.md`, mention sur la fiche ; `schema.sql` relancé efface le lien).
- Limites : pas de recadrage ni de glisser-déposer, pas de modération ; un fichier envoyé puis abandonné (formulaire fermé sans enregistrer) reste dans le bucket.
- Essai réel en ligne (annonce de test supprimée ensuite) : envoi, refus GIF / > 2 Mo / dossier d'autrui, 11 photos refusées, suppression des fichiers.

## Refonte « design v2 » (fusionnée dans `main` le 11 déc., branche supprimée)
Maquette dans `maquettev2/` (hors Git). Palette #F4F6FA / bleu #2459E0 / bleu nuit #0E1B33 / corail #F2603D, police Plus Jakarta Sans, menu du logo (bureau) et barre d'onglets (téléphone), bouton Google (Supabase Auth, configuration Google Cloud à faire par l'utilisateur).
Écrans refaits : connexion / inscription / mot de passe oublié, recherche (bandeau, filtres rapides, liste ou carte `?carte=1`), cartes verticales, fiche, favoris (+ compteur dans le menu), comparer, dashboard, mes annonces (onglets) et publication en 4 étapes (`/publier`, `/publier/:id`), profil. Badges de prix : « Prix normal », « Bonne affaire », « Un peu cher » (écart ≥ 15 % avec un drapeau `ok`, `lib/priceLevel.js`), « Cher » (drapeau `high`). Textes à la tutoyée.

## Déploiement (phase 8, préparé tôt)
Frontend sur Vercel ; Express + service IA dans un seul conteneur sur Render gratuit (réveil avant la soutenance) ; Azure for
Students en secours (même conteneur). Voir `DEPLOIEMENT.md`, `Dockerfile`, `deploy/start.sh`, `render.yaml`,
`smartrent-frontend/vercel.json`, `ai-service/requirements-api.txt`. Le modèle (`modele_prix.joblib` + `.json`) est versionné
(fichier dérivé, sans donnée brute) ; scikit-learn est fixé à la version du modèle. `GET /api/health` : 200 avec l'état de l'IA.
Docker n'est pas installé sur l'ordinateur de l'utilisateur : Render construit l'image (non testée en local).
En ligne (déployé le 10 déc.) : frontend https://smartrent-6lhe.vercel.app, API https://smartrent-api-txyh.onrender.com (`/api/health` : ok, ia ok).
Supabase : Site URL et Redirect URLs réglés sur l'adresse Vercel. Piège : `CORS_ORIGIN` sur Render doit être l'adresse Vercel
(sa valeur par défaut `http://localhost:5173` bloque tout le site en production).

## Phase 8 : avancement
- Tests (fait le 10 déc.) : essais de bout en bout sur le site en ligne (estimation, CORS, 401, IA non exposée, routes de lecture) ;
  tests de composants (jsdom + Testing Library, `components.test.jsx`, `ListingMap.test.jsx`). Totaux : frontend 155, backend 217, IA 369.
- Rapport : brouillon dans `rapport/RAPPORT.md` (passages [À COMPLÉTER] : relecture de l'arabe, essai téléphone, conclusion) ; version Word `rapport/RAPPORT.docx` générée par `python rapport/generer_docx.py` (python-docx, pillow) ; PDF par `rapport/word_vers_pdf.ps1` (Word installé).
- Données de démonstration : `supabase/seed_realistes.sql` (prix des annonces `seed` ramenés à ±10 % de l'estimation, 3 gardées
  pour montrer les drapeaux ; à exécuter dans Supabase puis `npm run recalcul`). Données de démonstration, pas de vraies annonces.
- Ordre décidé : tests, rapport, multilingue (fr + en, puis arabe RTL) si le temps le permet, photos en dernier.

## Collecte de données (avant la phase 5)
- `ai-service/scraping/` : annonces de location longue durée de Tayara, Tecnocasa et immobiliere.tn (2025-2026,
  600 au plus, 100 par gouvernorat) ; déduplication entre sites : `python -m scraping.dedup` (voir son README).
  Les loyers du Google Form (`data/raw/formulaire.xlsx.xlsx`) seront fusionnés au nettoyage (5A), avec leur source.
  Python 3.12, environnement `ai-service/.venv` ; tests : `.venv\Scripts\python -m pytest scraping` depuis `ai-service/`.
- Données factuelles, usage académique, rien n'est republié. Jamais de nom, téléphone, e-mail, description ni photo.
  Au moins 4 s entre deux requêtes, arrêt au premier refus ou CAPTCHA.
- Autorisation demandée à Tayara et Tecnocasa : en cas de refus, arrêter et supprimer les données (`--purge`).
- Écartés : Mubawab, Menzili, tounesimmo, clavis, limmobilier (extraction interdite : ne plus y accéder),
  bnb.tn, et lilkre.tn (pas de dates fiables). tunisie-annonce.com et houni.tn : pas de scraper sans leur accord.
  affare.tn : en attente de la lecture de son règlement.
- Résultats dans `ai-service/data/raw/` (jamais versionné), aux colonnes du Google Sheet de collecte manuelle.
- Les essais et la collecte complète sur le site réel sont lancés avec l'accord de l'utilisateur.

## Phase 5 (IA) : terminée
Étapes : 5A données, 5B modèles, 5C FastAPI, 5D intégration.
- « Estimation non disponible » pour les colocations, les foyers et les gouvernorats de moins de 30 lignes
  (seuil à confirmer en 5B). Fourchette de prix conseillé en plus du prix estimé.
- La colonne `source` / `nature_prix` distingue loyers payés (formulaire) et prix demandés (annonces).
- 5C : `ai-service/api/` (voir son README), `python -m api` ; `GET /health` libre, `POST /predict` avec la clé partagée
  `AI_SERVICE_KEY` (`ai-service/.env`, générée par `python -m api.genere_cle`), 127.0.0.1:8000 ; refus d'un modèle d'une autre
  version de scikit-learn. Tests : `.venv\Scripts\python -m pytest scraping preparation modele api`.
- 5D : Express appelle le service IA à la création et à la modification d'une annonce et enregistre l'estimation avec la clé
  secrète Supabase (ajoutée par l'utilisateur dans `backend/.env`, avec `AI_SERVICE_KEY`). `supabase/phase5.sql` ajoute
  `estimate_low`, `estimate_high`, `estimate_status` (`ok` ou raison d'indisponibilité), `estimated_at`. `npm run recalcul`
  (dans `backend/`) recalcule toutes les annonces. Un échec du service IA n'empêche jamais l'enregistrement.
  Sans équipement coché, « au-dessus de l'estimation » n'est pas affiché et le critère prix est ignoré du score
  (`equipment_missing`) ; `SCORING.atypicalGap` = 0,35 comme le drapeau `low` du modèle.
- Limite connue : un quartier absent du modèle (« Autre », ex. Le Bardo) ou non précisé donne une estimation différente de la
  moyenne du gouvernorat (Tunis, 80 m² : 1339 DT sans quartier, 1603 « Autre », 2128 Lac 1). Le formulaire invite à préciser le
  quartier ; la limite est dans `ai-service/rapport/modeles.md`. Essais de bout en bout faits ; `phase5.sql` exécuté.
- 5A : `ai-service/preparation/` (voir son README) ; `data/clean/` n'est jamais versionné, `ai-service/rapport/`
  ne contient que des chiffres agrégés. Installation : `requirements-dev.txt` ;
  tests : `.venv\Scripts\python -m pytest scraping preparation modele`.
- 5B : `ai-service/modele/` (voir son README), `python -m modele.train` ; `models/` n'est jamais versionné.
  Modèle retenu : Gradient Boosting (règle de parcimonie ; XGBoost est légèrement meilleur).
  Drapeaux : `high` au-delà de +50 %, `low` sous −35 %, `good` sous la fourchette. En 5D : adapter le score
  d'Express (`atypicalGap`) et inviter l'annonceur à cocher ses équipements pour une estimation plus fiable.

## Règles
- Ne jamais mettre la clé secrète Supabase (`sb_secret_…` / service_role) dans le frontend ni dans un fichier versionné. Elle va uniquement dans `backend/.env`.
- Ne jamais afficher, recopier ou committer le contenu des fichiers `.env`.
- Ne pas lancer `npm audit fix --force` (casse les versions de Vite/esbuild).
- Garder le design actuel (« design v2 » : couleur principale #2459E0, police Plus Jakarta Sans, Noto Sans Arabic en arabe ; variables dans `styles/tokens.css`).
- Affichage adapté : seuils 640 px (téléphone), 960 px (tablette), 1100 px (menu repliable) ; zones tactiles de 44 px ; titres et marges réglés dans `styles/tokens.css`.
- Tout texte de l'interface passe par les fichiers de traduction (`src/i18n/locales/fr.json`, `en.json`, `ar.json`) : jamais de texte en dur dans les composants, et l'API ne renvoie que des codes.
- Le score de compatibilité et le coût global sont calculés côté backend, pas dans React.
- Le score de compatibilité est calculé dans Express (pas dans le service IA).  Règle du 11 déc. : distance ou surface notée 0 → score global plafonné à 40 (`SCORING.hardFailCap`, champ `cap` de l’API, phrase affichée dans l’explication). L'API renvoie le score et l'explication des raisons (budget, distance, surface, meublé, transport, etc.).
- La détection de prix atypique est présentée comme une aide à la décision, jamais comme une accusation de fraude.
- Avant une modification importante, présenter le plan et attendre validation.
- Après chaque modification, vérifier que `npm run build` et `npm test` passent (`npm test` aussi dans `backend/`).

## Méthode de travail
Une seule phase à la fois. Pour chaque phase :
plan → validation de l'utilisateur → code → `npm run build` → test dans le navigateur par l'utilisateur → commit Git avec un message clair → phase suivante.
Ne jamais commencer une phase sans l'accord de l'utilisateur.

## Feuille de route
| Phase | Contenu | Période visée |
|---|---|---|
| 0 | Organisation | fait (29 nov.) |
| 1 | Authentification obligatoire | fait (29 nov.) |
| 2 | Nettoyage du frontend | fait (29 nov.) |
| 3 | Backend Express | fait (29 nov.) |
| 4 | Raccordement à l'API | fait (29 nov.) |
| 5 | IA | fait (8 déc.) |
| 6 | V2 (carte, photos, dashboard) | 21 – 23 déc. |
| 7 | Multilingue | fait (10 déc.) |
| 8 | Finalisation | 26 – 30 déc. (31 : rendu) |

En cas de retard, reporter dans cet ordre : multilingue (absent du cahier des charges), photos, puis le reste de la V2.
La carte interactive et le dashboard sont des livrables du cahier des charges.
Les tests de chaque partie sont écrits avec elle ; le rapport et la documentation avancent au fil des phases.

0. Organisation : `git init` et commit de l'état initial, correction du dossier en double, suppression des `package.json` / `node_modules` inutiles à la racine, vérification que `.env` n'est pas versionné, README à jour.
1. Authentification obligatoire :
   - seuls `/login` et `/nouveau-mot-de-passe` sont publics (l'accueil est réservé aux personnes connectées) ;
   - retour à la page demandée après connexion (`/` mène à `/recherche`) ; inscription vers `/profil` sauf page précise demandée ;
   - écran d'attente unique tant que la session n'est pas connue (pas de flash), erreurs de lecture de session gérées ;
   - session gardée jusqu'à la déconnexion, déconnexion sur cet appareil seulement, sans mémoriser la page quittée ;
   - page de nouveau mot de passe, page 404 pour les adresses inconnues ;
   - onglet de `/login` lu depuis l'URL, barre de navigation réduite pour les visiteurs, appel à l'action de l'accueil adapté aux personnes connectées.
2. Nettoyage du frontend : composants réutilisables, CSS organisé, responsive mobile, états de chargement et d'erreur, listes (régions, etc.) centralisées.
3. Backend Express : routes, vérification du JWT Supabase, annonces et filtres, score de compatibilité avec explication, coût global, favoris, profil, CRUD annonces, dashboard.
   - Réglé dans `supabase/phase3.sql` : un propriétaire n'écrit plus `estimated_price`, `price_gap_pct`, `price_flag`, `source` (droits par colonne) ; une estimation redevient vide si le logement ou le loyer change (trigger).
   - Réglé en 3A : `handle_new_user` (`phase3.sql`) enregistre le statut choisi à l'inscription, et le frontend l'envoie (`signUp`) ; testé avec un compte « travailleur ».
4. Raccordement du frontend à l'API (fin des données fictives).
5. IA : collecte et nettoyage des données, Linear Regression / Random Forest / Gradient Boosting / XGBoost comparés via MAE / RMSE / R², détection d'anomalies, FastAPI.
   - Le gouvernorat est une variable du modèle de prix (données de toute la Tunisie).
6. V2 : carte Leaflet + OpenStreetMap, photos, comparaison réelle, dashboard réel.
7. Multilingue : français (par défaut), arabe, anglais ; sélecteur de langue dans la barre de navigation ; langue mémorisée ; mise en page de droite à gauche (RTL) pour l'arabe ; bibliothèque recommandée : react-i18next. En phase 2, préférer les propriétés CSS logiques (`margin-inline-start`, etc.) pour faciliter le RTL.
8. Finalisation : tests (fonctionnels, API, frontend, modèle IA), déploiement, documentation technique, rapport, présentation et démonstration.

La collecte de données pour l'IA commence dès maintenant, en parallèle, à partir de sources dont les conditions d'utilisation l'autorisent.
