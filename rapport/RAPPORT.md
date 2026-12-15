# SmartRent — rapport de projet

Plateforme web d'aide à la location immobilière en Tunisie. Projet académique, 2026.

> **État : version de travail.** Un seul passage reste entre crochets [À COMPLÉTER] : la relecture de l'arabe, que seul l'auteur
> peut fournir. Les chiffres viennent des rapports générés par le code
> (`ai-service/rapport/`) et des suites de tests.

## 1. Contexte et objectifs

Trouver un logement à louer en Tunisie demande de comparer des annonces dispersées sur plusieurs sites, sans savoir si le loyer
demandé est cohérent ni ce que coûtera réellement le logement une fois le transport et les charges ajoutés. Les personnes
visées sont les étudiants, les jeunes travailleurs et les particuliers, dans n'importe lequel des 24 gouvernorats.

SmartRent répond à quatre besoins :

1. **Recommander** des logements selon le profil de la personne (budget, lieu d'étude ou de travail, surface, équipements),
   avec l'explication de chaque note ;
2. **Estimer** le loyer d'un logement par apprentissage automatique, avec une fourchette conseillée ;
3. **Signaler** les prix atypiques, comme aide à la décision et jamais comme accusation de fraude ;
4. **Calculer le coût mensuel global** : loyer + transport + charges.

Périmètre : application web uniquement, avec un affichage adapté au téléphone. Interface en français (par défaut), en anglais et en arabe
(écriture de droite à gauche), au choix de la personne.

## 2. Architecture

**Figure 1 – Architecture de la plateforme.**

```
React (Vercel) ──► Express (API REST, Render) ──► FastAPI (IA, même conteneur, 127.0.0.1)
     │                    │
     └─ authentification ─┴──► Supabase (PostgreSQL, Auth, Storage)
```

**Tableau 1 – Couches et technologies.**

| Couche | Technologie | Rôle |
|---|---|---|
| Frontend | React 18, Vite 5, React Router 6, Leaflet | Écrans, carte, appels à l'API |
| API | Node.js 22, Express, couches routes → contrôleurs → services → données | Règles métier, score, coût global, sécurité |
| IA | Python 3.12, FastAPI, scikit-learn | Estimation du loyer |
| Données | Supabase (PostgreSQL avec RLS, Auth, Storage) | Annonces, profils, favoris, comparaisons |

Choix structurants :

- **Le score et le coût global sont calculés côté serveur**, pas dans React : une seule source de vérité, testable.
- **Le service IA est séparé** et n'est appelé que par Express. Il n'écoute que sur la machine locale et exige une clé partagée.
- **L'estimation est calculée une fois, à la publication ou à la modification d'une annonce**, puis stockée : la recherche n'appelle
  jamais l'IA, elle reste rapide, et un service IA arrêté n'empêche pas d'enregistrer une annonce.
- **Le frontend ne parle à Supabase que pour l'authentification** ; tout le reste passe par Express.

## 3. Données

### 3.1 Collecte
Les loyers viennent de quatre sources, toutes factuelles et à usage académique :
annonces de location longue durée de Tayara, Tecnocasa et immobiliere.tn (2025-2026), et 120 loyers réellement payés recueillis
par un formulaire. Aucune donnée personnelle n'est conservée (ni nom, ni téléphone, ni e-mail, ni description, ni photo) ;
les requêtes sont espacées d'au moins 4 secondes et la collecte s'arrête au premier refus. Plusieurs sites ont été écartés parce que
leurs conditions interdisent l'extraction.

### 3.2 Nettoyage
Sur 1 584 lignes lues, **1 513 sont retenues** (1 416 prix demandés, 97 loyers payés). Les lignes écartées sont les colocations
et foyers (43), les gouvernorats inconnus (12), les loyers de 2024 ou avant (9), les loyers au m² hors bornes (5) et les parts par
personne probables (2). Les quartiers sont harmonisés, et les quartiers rares regroupés sous « Autre ».

Les données sont très inégales selon les gouvernorats : Tunis (428 lignes), Nabeul (216), Ariana (207), Sousse (179)…, mais
moins de 30 lignes pour huit gouvernorats.

## 4. Modèle d'estimation

### 4.1 Méthode
Six modèles sont comparés par validation croisée (5 plis × 3 répétitions), sur 1 211 lignes ; 302 lignes sont mises de côté
pour un test final. Les lignes de même profil restent du même côté pour éviter toute fuite.

**Tableau 2 – Comparaison des modèles (validation croisée).**

| Modèle | MAE (DT) | RMSE (DT) | R² |
|---|---|---|---|
| Médiane par gouvernorat | 617 | 1 080 | 0,22 |
| Médiane au m² par quartier | 530 | 924 | 0,43 |
| Régression linéaire | 430 | 789 | 0,59 |
| Random Forest | 440 | 810 | 0,56 |
| **Gradient Boosting (retenu)** | 424 | 762 | 0,61 |
| XGBoost | 420 | 753 | 0,62 |

XGBoost est légèrement meilleur (420 contre 424 DT, écart inférieur à une erreur type de 8 DT). **Gradient Boosting est retenu par
la règle de parcimonie**, et parce que scikit-learn suffit au déploiement. Sur le jeu de test : MAE 383 DT, R² 0,67, erreur médiane 19 %.

### 4.2 Ce que le modèle utilise
Par ordre d'influence (hausse de l'erreur quand on brouille la variable) : la localisation (gouvernorat et quartier, 264 DT),
la surface (179 DT), le nombre de pièces (84 DT), puis la nature du prix, le meublé et le parking. Une influence mesurée n'est pas une cause.

### 4.3 Fourchette, couverture et drapeaux
- **Fourchette conseillée** : de −19 % à +22 % autour de l'estimation ; elle contient 54 % des loyers du test.
- **Couverture** : une estimation n'est proposée qu'avec au moins 30 lignes et une erreur médiane d'au plus 30 % : 10 gouvernorats
  sur 24. Ailleurs, et pour les colocations, l'application affiche « Estimation non disponible ».
- **Drapeaux** : au-delà de +50 % « au-dessus de l'estimation », sous −35 % « en dessous de l'estimation », sous la fourchette
  « bonne affaire ». Sur les prix demandés, 65 % des annonces sont jugées cohérentes. Le texte présente toujours cela comme une aide
  à la décision ; il ne prouve ni la qualité ni la fiabilité d'une annonce.

### 4.4 Limites du modèle
- Les annonces donnent des **prix demandés**, plus élevés que les loyers payés ; ces derniers viennent surtout de Monastir.
- Surface, meublé et équipements sont souvent absents ; l'état et le standing du logement ne sont pas connus.
- Les équipements déclarés signalent aussi le standing : une annonce qui n'en déclare aucun reçoit une estimation nettement plus basse.
  L'application invite l'annonceur à les cocher et n'affiche pas « au-dessus de l'estimation » sans équipement déclaré.
- **Le quartier pèse beaucoup.** Un quartier absent du modèle (« Autre », par exemple Le Bardo) ou non précisé n'est pas estimé comme
  la moyenne de son gouvernorat : à Tunis, pour un appartement de 80 m², 3 pièces, meublé avec parking, l'estimation est de 1 339 DT sans
  quartier, 1 603 DT pour « Autre », 1 489 DT à El Menzah, 1 861 DT à La Marsa et 2 128 DT au Lac 1. L'application invite à préciser le
  quartier et signale « Ce quartier est peu représenté dans nos données : estimation moins précise ».
- Les agences, plutôt haut de gamme, pèsent dans certains gouvernorats ; les données datent de 2025-2026 et le modèle devra être réentraîné.
- Le réglage et le choix utilisent la même validation croisée : seul le jeu de test est indépendant.

## 5. Score de compatibilité et coût global

### 5.1 Score
Chaque logement reçoit une note de 0 à 100 pour cinq critères (budget, distance, surface, équipements, prix), pondérés par les
poids du profil. L'API renvoie la note **et l'explication de chaque critère** (« 0,2 km de Skanes », « loyer sous le budget »…).
Un critère sans information est ignoré et l'écran dit pourquoi. Les réglages (par exemple la pénalité de prix de 40 points à +30 %
au-dessus de l'estimation) sont dans un fichier de configuration.

### 5.2 Coût mensuel global
Coût global = loyer + transport + charges. Le transport dépend de la distance au lieu de la personne : 0 sous 500 m, sinon
10 DT + 7 DT par km, plafonné à 120 DT. Les charges valent 40 DT par défaut. Un coût dont le transport est inconnu n'est jamais
présenté comme le plus bas. Les positions viennent d'une liste fixe (chefs-lieux des 24 gouvernorats, principales universités,
quartiers du Grand Tunis) : aucun service de géocodage externe.

## 6. Fonctionnalités

- **Compte** : inscription, connexion par e-mail ou avec Google, mot de passe oublié, profil (budget, lieu, préférences, poids).
- **Recherche** : filtres (région, loyer, distance, surface, chambres, meublé, équipements), tri, « Voir plus », filtres conservés dans l'adresse.
- **Carte** (Leaflet + OpenStreetMap, attribution affichée) : un repère par annonce avec son loyer ; les annonces d'un même quartier sont
  regroupées en un repère numéroté ; le lieu de la personne est un repère bleu.
- **Fiche d'une annonce** : score expliqué, analyse du prix, coût détaillé, carte.
- **Favoris et comparaison** de 2 à 4 logements, enregistrée à la demande.
- **Annonces personnelles** : publication, modification, retrait ; estimation recalculée à chaque changement.
- **Tableau de bord** : indicateurs, loyers moyens par quartier, budget face aux favoris, recommandations, activité récente.
- **Trois langues** (français, anglais, arabe) : sélecteur dans la barre de navigation, langue mémorisée dans le navigateur. L'arabe
  passe l'interface de droite à gauche (carte, graphiques et jauge de prix compris) et garde les chiffres occidentaux. Choix de
  conception : l'API ne renvoie aucune phrase, seulement des codes et des paramètres (score, résumé de comparaison, activité,
  erreurs) ; le frontend les traduit avec `i18next`. Un test vérifie que les trois fichiers de traduction ont les mêmes clés,
  les mêmes variables et, pour l'arabe, les six formes de pluriel. [À COMPLÉTER : relecture du texte arabe par l'auteur du projet.]

### 6.1 Charte graphique et ergonomie

La maquette de l'interface a servi de **point de départ** ; les écrans ont ensuite été adaptés aux données réelles de l'API (aucun
chiffre de la maquette n'est repris) et au périmètre du projet.

**Tableau 3 – Palette.**

| Rôle | Couleur |
|---|---|
| Fond des pages | gris bleuté `#F4F6FA` |
| Action principale (boutons, liens) | bleu `#2459E0` |
| Texte, bandeaux | bleu nuit `#0E1B33` |
| Favoris et compteur | corail `#F2603D` |
| Prix favorable / prix à vérifier | vert `#0F7B55` / orange `#9A4B06` |

- **Polices** : Plus Jakarta Sans pour les titres et le texte, Noto Sans Arabic pour l'arabe.
- **Navigation sur ordinateur** : un menu unique, ouvert depuis le logo, qui affiche la page en cours ; « + Publier » et le compte restent visibles.
- **Navigation sur téléphone** : une barre d'onglets fixe en bas (Rechercher, Carte, Favoris, Profil), avec des zones tactiles d'au moins 44 px.
- **Mots simples** : l'interface tutoie et préfère les phrases courtes aux termes techniques (« Te correspond à », « Coût réel par mois », « Notre avis »).
- **Badges de prix** : la couleur accompagne toujours un texte, et le badge reste une aide à la décision.

**Tableau 4 – Badges de prix.**

| Badge | Signification |
|---|---|
| Bonne affaire | loyer sous la fourchette conseillée |
| Prix normal | loyer cohérent avec l'estimation |
| Un peu cher | loyer cohérent mais supérieur d'au moins 15 % à l'estimation (seuil choisi pour l'affichage, sans effet sur le score) |
| Cher | loyer au-delà de +50 % |
| En dessous de l'estimation | loyer sous −35 % : à vérifier |

- **Arabe de droite à gauche** : toute la mise en page est inversée (menu, onglets, cartes, tableaux) grâce aux propriétés CSS logiques ;
  les chiffres restent occidentaux et les noms de lieux en lettres latines.

### 6.2 Captures d'écran

Captures du site en production (https://smartrent-6lhe.vercel.app), en français et en arabe, sur ordinateur (1280 px) et sur téléphone (390 px). Elles utilisent un compte de test ; le prénom et l'adresse e-mail y sont remplacés avant la capture. Les annonces de la recherche sont des données de test. La barre d'onglets du téléphone, fixe, apparaît parfois au milieu des captures longues : c'est un effet de la capture. Fichiers dans `rapport/captures/`.

**Figure 2 – Connexion avec Google.** Page de connexion : « Continuer avec Google » (OAuth via Supabase Auth) ou e-mail et mot de passe.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Connexion avec Google (français, ordinateur)](captures/01-connexion-google-fr-bureau.png) | ![Connexion avec Google (arabe, ordinateur)](captures/01-connexion-google-ar-bureau.png) | ![Connexion avec Google (français, téléphone)](captures/01-connexion-google-fr-telephone.png) | ![Connexion avec Google (arabe, téléphone)](captures/01-connexion-google-ar-telephone.png) |

**Figure 3 – Accueil.** Recherche rapide (lieu, budget) et présentation des fonctions ; l'exemple de carte est illustratif.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Accueil (français, ordinateur)](captures/02-accueil-fr-bureau.png) | ![Accueil (arabe, ordinateur)](captures/02-accueil-ar-bureau.png) | ![Accueil (français, téléphone)](captures/02-accueil-fr-telephone.png) | ![Accueil (arabe, téléphone)](captures/02-accueil-ar-telephone.png) |

**Figure 4 – Recherche.** Filtres rapides, tri par compatibilité, badges de prix, coût mensuel tout compris.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Recherche (français, ordinateur)](captures/03-recherche-fr-bureau.png) | ![Recherche (arabe, ordinateur)](captures/03-recherche-ar-bureau.png) | ![Recherche (français, téléphone)](captures/03-recherche-fr-telephone.png) | ![Recherche (arabe, téléphone)](captures/03-recherche-ar-telephone.png) |

**Figure 5 – Carte.** Même liste affichée sur une carte Leaflet / OpenStreetMap ; repère bleu = lieu du profil.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Carte (français, ordinateur)](captures/04-carte-fr-bureau.png) | ![Carte (arabe, ordinateur)](captures/04-carte-ar-bureau.png) | ![Carte (français, téléphone)](captures/04-carte-fr-telephone.png) | ![Carte (arabe, téléphone)](captures/04-carte-ar-telephone.png) |

**Figure 6 – Fiche d'une annonce.** Score expliqué, analyse du prix (estimation, fourchette, écart), coût détaillé ; sur téléphone, le résumé du prix est sous la photo.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Fiche d'une annonce (français, ordinateur)](captures/05-fiche-fr-bureau.png) | ![Fiche d'une annonce (arabe, ordinateur)](captures/05-fiche-ar-bureau.png) | ![Fiche d'une annonce (français, téléphone)](captures/05-fiche-fr-telephone.png) | ![Fiche d'une annonce (arabe, téléphone)](captures/05-fiche-ar-telephone.png) |

**Figure 7 – Favoris.** Logements sauvegardés, avec le compteur dans le menu.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Favoris (français, ordinateur)](captures/06-favoris-fr-bureau.png) | ![Favoris (arabe, ordinateur)](captures/06-favoris-ar-bureau.png) | ![Favoris (français, téléphone)](captures/06-favoris-fr-telephone.png) | ![Favoris (arabe, téléphone)](captures/06-favoris-ar-telephone.png) |

**Figure 8 – Comparaison.** « Notre avis », valeurs les plus favorables en vert, coût réel par mois.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Comparaison (français, ordinateur)](captures/07-comparer-fr-bureau.png) | ![Comparaison (arabe, ordinateur)](captures/07-comparer-ar-bureau.png) | ![Comparaison (français, téléphone)](captures/07-comparer-fr-telephone.png) | ![Comparaison (arabe, téléphone)](captures/07-comparer-ar-telephone.png) |

**Figure 9 – Tableau de bord.** Indicateurs, loyers moyens par quartier, budget, recommandations, activité récente.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Tableau de bord (français, ordinateur)](captures/08-tableau-de-bord-fr-bureau.png) | ![Tableau de bord (arabe, ordinateur)](captures/08-tableau-de-bord-ar-bureau.png) | ![Tableau de bord (français, téléphone)](captures/08-tableau-de-bord-fr-telephone.png) | ![Tableau de bord (arabe, téléphone)](captures/08-tableau-de-bord-ar-telephone.png) |

**Figure 10 – Mes annonces.** Onglets par statut, nombre de consultations, repère de prix pour l'annonceur.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Mes annonces (français, ordinateur)](captures/09-mes-annonces-fr-bureau.png) | ![Mes annonces (arabe, ordinateur)](captures/09-mes-annonces-ar-bureau.png) | ![Mes annonces (français, téléphone)](captures/09-mes-annonces-fr-telephone.png) | ![Mes annonces (arabe, téléphone)](captures/09-mes-annonces-ar-telephone.png) |

**Figure 11 – Publication d'une annonce.** Formulaire en quatre étapes : lieu, logement, prix (avec estimation), photos.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Publication d'une annonce (français, ordinateur)](captures/10-publication-fr-bureau.png) | ![Publication d'une annonce (arabe, ordinateur)](captures/10-publication-ar-bureau.png) | ![Publication d'une annonce (français, téléphone)](captures/10-publication-fr-telephone.png) | ![Publication d'une annonce (arabe, téléphone)](captures/10-publication-ar-telephone.png) |

**Figure 12 – Profil.** Préférences, poids des critères et compte ; l'adresse e-mail affichée ici est masquée.

| Ordinateur, français | Ordinateur, arabe | Téléphone, français | Téléphone, arabe |
|---|---|---|---|
| ![Profil (français, ordinateur)](captures/11-profil-fr-bureau.png) | ![Profil (arabe, ordinateur)](captures/11-profil-ar-bureau.png) | ![Profil (français, téléphone)](captures/11-profil-fr-telephone.png) | ![Profil (arabe, téléphone)](captures/11-profil-ar-telephone.png) |

## 7. Sécurité et vie privée

- **Authentification Supabase** ; l'API vérifie le jeton JWT à chaque requête.
- **Connexion avec Google** (OAuth 2.0 géré par Supabase Auth) : le bouton « Continuer avec Google » envoie vers Google, qui renvoie vers Supabase ;
  Supabase crée ou retrouve le compte puis renvoie vers l'application avec une session, identique à celle d'une connexion par e-mail (même profil créé
  par le même déclencheur, même vérification du jeton par l'API). Le secret du client OAuth n'est que dans la configuration Supabase, jamais dans le frontend ni dans Git ;
  les adresses de retour autorisées sont celles de Vercel (production et aperçu) et de Supabase. **Limites du mode Test** : l'application Google Cloud est de type
  « Externe » en mode Test, donc seuls les utilisateurs de test déclarés peuvent se connecter (les autres reçoivent une erreur de Google), et l'écran de consentement
  indique que l'application n'est pas vérifiée. Ouvrir la connexion à tous demande de passer l'application en production (page de consentement complète, adresses
  de politique de confidentialité, vérification éventuelle par Google) ; ce n'est pas prévu pour le rendu. La connexion par e-mail reste disponible pour tout le monde.
- **RLS activé sur toutes les tables** : les requêtes passent avec le jeton de la personne. Un propriétaire ne peut pas écrire
  `estimated_price`, `price_flag`, `source` (droits par colonne) ; une estimation redevient vide si le loyer ou le logement change.
- **La clé secrète Supabase** n'est utilisée que par le serveur pour enregistrer les estimations ; elle n'est jamais dans le frontend ni dans Git.
- **Le service IA** n'est joignable que depuis le conteneur et exige une clé partagée ; il refuse un modèle entraîné avec une autre
  version de scikit-learn.
- **CORS** limité à l'adresse du frontend ; en-têtes de sécurité (Helmet) ; corps de requête limité.
- Aucune information de contact n'est stockée (le bouton « Contacter l'annonceur » a été retiré) ; les photos des annonces (10 au plus, 2 Mo par fichier) sont réduites dans le navigateur puis envoyées à Supabase Storage, dans le dossier de leur auteur ; l'API n'enregistre que leurs chemins et supprime les fichiers retirés. Limites : pas de recadrage ni de modération automatique.

## 8. Tests

**Tableau 5 – Tests automatisés.**

| Partie | Outil | Nombre de tests |
|---|---|---|
| API Express (routes, score, coût, sécurité, estimation) | Vitest + Supertest | 217 |
| Frontend (fonctions, services, composants, carte) | Vitest + Testing Library (jsdom) | 155 |
| Service IA (collecte, nettoyage, modèles, API) | pytest | 369 |

Essais de bout en bout avec un compte de test, en local puis sur le site en ligne : création, modification, colocation,
gouvernorat non couvert, annonce sans équipement, service IA arrêté (l'annonce est enregistrée sans estimation) ; contrôle des
chiffres du tableau de bord contre un calcul indépendant sur la base ; vérification de CORS, des routes protégées (401 sans jeton)
et de la non-exposition du service IA. Toutes les annonces créées pour les essais sont supprimées.

Essai réalisé le 15 décembre 2026 sur un iPhone 11 Pro, navigateur Safari, sur https://smartrent-6lhe.vercel.app : connexion avec Google, recherche et carte, fiche d'une annonce, favoris, comparaison et publication d'une annonce avec photo, en français et en arabe (mise en page de droite à gauche). Toutes les fonctions testées marchent, sans débordement à l'écran.

## 9. Déploiement

Frontend sur Vercel, API Express et service IA dans un seul conteneur Docker sur Render (offre gratuite), base sur Supabase.
Le détail (variables, réglages Supabase, piège `CORS_ORIGIN`, réveil avant la soutenance) est dans `DEPLOIEMENT.md`.
Le service gratuit de Render s'endort après une période d'inactivité : un appel à `/api/health` le réveille (30 à 60 secondes).

## 10. Limites et perspectives

**Données de démonstration.** Les 32 annonces de démonstration sont des données de test (`source = 'seed'`), exclues de
l'entraînement. Leurs loyers avaient été inventés et donnaient des écarts étonnants avec l'estimation (jusqu'à −65 %). Ils ont été
ramenés à ±10 % de l'estimation du modèle, sauf trois annonces gardées pour montrer les drapeaux : ce sont des **données de
démonstration alignées sur le modèle** (raisonnement circulaire assumé), pas de vraies annonces. L'application n'a donc pas été
validée sur des annonces réelles d'utilisateurs.
Les photos des annonces de démonstration sont des photos d'illustration libres de droits (Pixabay).

**Écarts avec la maquette.** Certaines fonctions dessinées dans la maquette ne sont pas réalisées, faute de données ou de temps :
- un seul lieu important par profil (pas de liste « université, travail, famille ») ;
- pas de choix du mode de déplacement : le transport est estimé à partir de la seule distance ;
- la distance est donnée en kilomètres à vol d'oiseau, pas en minutes de trajet ;
- pas d'alerte de baisse de prix ;
- pas de suppression de compte depuis l'application ;
- pas de contact de l'annonceur (aucune information de contact n'est stockée).

**Choix simplifiés par rapport au cahier des charges.** Trois points que le cahier présentait comme possibles ont été traités
simplement, pour des raisons de données et d'explicabilité :
- **Recommandation.** Le score est une somme pondérée calculée dans Express, et non un modèle hybride dans le service IA. Aucun
  historique d'interactions n'existait pour apprendre les goûts, les poids sont réglés par la personne et chaque note peut être
  expliquée. Pour aller plus loin : enregistrer consultations et favoris en nombre suffisant, puis entraîner un modèle de classement
  (ou un filtrage collaboratif) dans le service IA et le combiner au score actuel, en mesurant ce qu'il apporte.
- **Prix atypiques.** Ils sont repérés par l'écart entre le loyer demandé et le loyer estimé (seuils de la section 4), sans
  algorithme dédié de détection d'anomalies. La règle est lisible et ne demande pas d'exemples étiquetés, mais elle dépend entièrement
  de la qualité de l'estimation. Pour aller plus loin : une méthode comme Isolation Forest sur le loyer au m² et les caractéristiques,
  ou une régression par quantiles, évaluée sur des annonces vérifiées à la main.
- **Coût mensuel global.** Il additionne le loyer, le transport et les charges, sans « autres dépenses » : les annonces ne donnent
  ni la caution, ni les frais d'agence, ni l'internet. Pour aller plus loin : ajouter ces champs au formulaire de publication et
  répartir les frais payés une seule fois sur la durée de location prévue.

**Autres limites.**
- Le nombre de pièces souhaité compte dans le score avec les préférences (équipements), pas comme un critère séparé.
- L'adresse e-mail n'est pas vérifiée à l'inscription (confirmation désactivée dans Supabase) : on peut créer un compte avec
  l'adresse d'une autre personne. Pour aller plus loin : activer la confirmation avec un service d'envoi dédié.
- Les e-mails passent par le service intégré de Supabase, prévu pour les essais (quelques messages par heure, livraison non
  garantie). Pour aller plus loin : configurer un serveur d'envoi (SMTP) propre au projet.
- Au 14 décembre 2026, `npm audit` ne signale rien pour l'API et 9 alertes pour le frontend, dont 3 dans des bibliothèques livrées
  (`react-router`, `i18next`) et les autres dans les outils de développement. Les corriger demande des montées de version majeures,
  non faites avant le rendu. L'exposition est jugée faible (pas de rendu côté serveur, textes de traduction fixes), sans avoir été
  éprouvée par un test d'attaque.

**Affichage du prix.** Le badge « Un peu cher » repose sur un seuil de +15 % fixé pour l'affichage : il n'est pas issu du modèle et ne
modifie ni le drapeau enregistré ni le score. Avec une fourchette qui ne contient qu'un peu plus de la moitié des loyers du test
(section 4), un écart modéré n'est pas une preuve qu'un loyer est excessif.

**Connexion avec Google.** L'application Google Cloud reste en mode Test : seuls les utilisateurs de test déclarés peuvent l'utiliser
(section 7). La connexion par e-mail reste ouverte à tous.

**Exploitation.** L'hébergement gratuit de l'API s'endort après une période d'inactivité (premier appel lent) ; les photos n'ont ni
recadrage ni modération ; l'arabe attend la relecture de son contenu par l'auteur.

**Perspectives.** Davantage de données par gouvernorat, notamment hors de la côte ; réentraînement régulier ; plusieurs lieux importants
et temps de trajet réels selon le mode de déplacement ; alertes de baisse de prix ; suppression du compte et de ses données ; mise en
production de la connexion Google ; modération et recadrage des photos ; traduction des noms de lieux (quartiers, gouvernorats,
universités) en arabe, aujourd'hui écrits en lettres latines dans les trois langues ; traduction des textes saisis par les annonceurs ;
fond de carte dédié pour un trafic important.

## 11. Conclusion

J'ai conçu et réalisé SmartRent de bout en bout, comme un produit réel : de l'analyse du besoin jusqu'à une application en ligne, testée et documentée. Le point de départ était un constat simple : en Tunisie, il est difficile de savoir si un loyer est juste et si un logement convient vraiment à son quotidien.

Pour y répondre, j'ai construit une plateforme web complète : une interface React en trois langues (français, anglais et arabe de droite à gauche), une API Node.js/Express organisée en couches, une base Supabase protégée par des règles d'accès par ligne, et un service d'intelligence artificielle en Python. J'ai constitué moi-même le jeu de données (1 464 annonces collectées dans le respect des conditions des sites, et 120 réponses à un formulaire), puis je l'ai nettoyé et j'ai comparé quatre modèles avant de retenir le Gradient Boosting, avec une erreur moyenne de 383 DT.

J'ai suivi une démarche professionnelle : un travail par phases, un dépôt Git avec un historique clair, des tests automatisés (155 côté interface, 217 côté API, 369 côté IA), un déploiement continu sur Vercel et Render, et une attention constante à la sécurité (clés secrètes jamais exposées, données personnelles exclues).

Les principales difficultés ont été la collecte des données, la qualité des annonces, la mise en ligne de plusieurs services qui doivent se faire confiance, et la prise en charge de l'arabe. Chacune m'a appris à faire des choix raisonnés : préférer un modèle que l'on peut expliquer, montrer une fourchette plutôt qu'un prix unique, et ne rien afficher plutôt qu'un faux signal.

Ce projet m'a permis de maîtriser tout le cycle d'une application moderne. Plusieurs améliorations restent possibles : couvrir les 24 gouvernorats avec plus de données, calculer le temps de trajet réel, envoyer des alertes de baisse de prix et ouvrir la connexion Google à tous les utilisateurs.

## Annexes
- A. Rapport statistique des données : `ai-service/rapport/statistiques.md`
- B. Rapport de comparaison des modèles : `ai-service/rapport/modeles.md`
- C. Routes de l'API : `backend/README.md`
- D. Déploiement : `DEPLOIEMENT.md`
