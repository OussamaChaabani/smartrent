# SmartRent : déroulé de la démonstration, captures et reste à faire

Document de travail pour l'auteur du projet, qui présente SmartRent (soutenance du 31 décembre 2026 au plus tard). Il n'est pas destiné au jury.

## 1. Avant la soutenance

**La veille**
- Ouvrir le site Vercel et se connecter : un projet Supabase gratuit est mis en pause après environ 7 jours sans activité (`DEPLOIEMENT.md`).
- Vérifier l'inscription et la réinitialisation du mot de passe (e-mails Supabase, envoi très limité) ; ne pas les tester en direct devant le jury.
- Préparer un compte de démonstration avec un profil rempli (lieu d'étude ou de travail, budget, poids du score) et 2 ou 3 annonces à soi avec des photos (les annonces `seed` n'en ont pas, voir 2.5).
- Charger les captures de la section 4 ; elles servent aussi de plan B.

**10 minutes avant**
- Réveiller l'API Render : ouvrir `https://smartrent-api-txyh.onrender.com/api/health` jusqu'à obtenir `{"status":"ok","ai":"ok"}` (30 à 60 secondes au premier appel).
- Ouvrir le site dans un onglet déjà connecté, en français, fenêtre large ; garder un second onglet connecté pour la comparaison.
- Régler le zoom du navigateur à 110 % si la salle est grande.

**Plan B** : si le réseau tombe, passer aux captures (section 4) et dérouler le même scénario. Si seul l'API est lente, laisser la page de chargement et parler de l'architecture (React → Express → service IA → Supabase).

## 2. Scénario (environ 10 minutes)

### 2.1 Accueil et profil (1 min 30)
- Montrer la page de connexion : bouton « Continuer avec Google » (OAuth via Supabase Auth ; application Google en mode Test, donc seuls les comptes de test déclarés fonctionnent : utiliser l'un d'eux, et vérifier la veille que la connexion aboutit). Sinon, connexion par e-mail.
- Montrer que tout exige une connexion, puis l'accueil : lieu et budget saisis ici sont enregistrés dans le profil.
- Ouvrir « Mon profil » : statut, budget, lieu d'étude ou de travail, **poids du score** (budget, distance, surface, meublé, transport).
- À dire : le score est calculé dans Express, jamais dans React ; aucune valeur par défaut ne suppose un lieu, le projet couvre les 24 gouvernorats.

### 2.2 Recherche et score (2 min)
- « Rechercher » : filtres (région, loyer maximum, distance, surface, équipements), tris (compatibilité, prix, distance, coût global), « Voir plus ».
- Ouvrir une annonce : **« Comment ce score est obtenu »** (raisons par critère), coût mensuel global (loyer + transport + charges, estimations signalées comme telles).
- À dire : le transport dépend de la distance au lieu du profil ; un coût sans transport connu n'est jamais présenté comme le plus bas.

### 2.3 Prix estimé par l'IA (2 min)
- Sur la fiche : prix estimé, fourchette conseillée, jauge de prix.
- Montrer les annonces qui gardent un écart (voir `supabase/seed_realistes.sql`) : Le Bardo S+1 à 480 DT (estimé 1 400 DT, « en dessous de l'estimation », −66 %), Lac 2 (estimé 1 978 DT pour 1 400 DT, « bonne affaire », −29 %), et Raoued (1 100 DT pour 701 DT estimés) : **Raoued n'affiche volontairement aucun drapeau**, car l'annonce n'a aucun équipement déclaré et une estimation sans équipement est trop basse (l'application n'affiche pas « au-dessus de l'estimation » dans ce cas). C'est un bon exemple de prudence à citer. Pour montrer « au-dessus de l'estimation », publier en direct une annonce de démonstration avec des équipements cochés et un loyer très élevé (à essayer avant la soutenance).
- À dire : modèle Gradient Boosting, MAE de 383 DT et R² de 0,67 sur le jeu de test ; estimation calculée une seule fois à la publication et stockée ; **aide à la décision, jamais une accusation**. Un quartier peu représenté ou une annonce sans équipement déclaré le signale.
- Montrer une annonce d'un gouvernorat non couvert (Gabès, Gafsa, Kairouan ou Médenine) : « Estimation non disponible », c'est volontaire (au moins 30 lignes et 30 % d'erreur médiane au plus).

### 2.4 Carte, comparaison, favoris (1 min 30)
- Carte Leaflet : repères groupés par quartier, fenêtre cliquable, repère bleu pour le lieu du profil.
- Cocher 2 à 4 logements, ouvrir « Comparer » : tableau côte à côte, le plus intéressant mis en avant ; enregistrer la comparaison à la demande.
- Ajouter un favori, ouvrir « Favoris ».

### 2.5 Publier une annonce avec photos (1 min 30)
- « + Publier » : parcours en 4 étapes (où, le logement, le loyer, photos) : région, quartier proposé dans la liste, titre, équipements, loyer.
- Ajouter 2 ou 3 photos : réduites dans le navigateur (1600 px), 10 photos et 2 Mo au plus, la première est la couverture. Publier, puis ouvrir la fiche : galerie.
- À dire : l'estimation est recalculée à l'enregistrement ; la photo va directement à Supabase Storage, l'API ne garde que le chemin et supprime les fichiers retirés.
- Prévoir de supprimer cette annonce après la démonstration.

### 2.6 Tableau de bord (1 min)
- Consultations, favoris, comparaisons, loyers moyens par quartier (colocations exclues, nombre d'annonces indiqué), budget, recommandations, activité récente.
- À dire : les chiffres ont été vérifiés contre un calcul indépendant sur la base.

### 2.7 Trois langues (1 min)
- Sélecteur de langue dans la barre de navigation : anglais, puis arabe. La page passe de droite à gauche (carte, filtres, flèches « retour »), les chiffres restent occidentaux, les noms de lieux en lettres latines (leur traduction est une perspective).
- À dire : les textes sont dans trois fichiers de traduction ; l'API ne renvoie que des codes et des paramètres ; un test vérifie que les trois fichiers ont les mêmes clés, les mêmes variables et les six formes du pluriel arabe.

### 2.8 Pour finir (30 s)
- Architecture, sécurité (RLS Supabase, jeton vérifié côté Express, clé secrète jamais dans le frontend, service IA non exposé), tests (frontend 155, API 217, IA 369), déploiement (Vercel, Render, Supabase).

## 3. Questions probables et réponses courtes

| Question | Réponse |
|---|---|
| D'où viennent les données ? | Annonces de location longue durée de Tayara, Tecnocasa et immobiliere.tn (usage académique, données factuelles, ni noms ni téléphones ni descriptions), plus 120 loyers payés collectés par formulaire. Les annonces de démonstration (`seed`) sont exclues de l'entraînement. |
| Le prix estimé est-il fiable ? | Erreur médiane de 19 % sur le jeu de test, fourchette de −19 % à +22 %. Les annonces donnent des prix demandés, plus élevés que les loyers payés. C'est une aide à la décision. |
| Pourquoi pas XGBoost, légèrement meilleur ? | L'écart (420 contre 424 DT) est inférieur à une erreur type ; règle de parcimonie, et scikit-learn suffit au déploiement. |
| Pourquoi « Estimation non disponible » ? | Colocations, foyers et gouvernorats de moins de 30 lignes : mieux vaut ne pas estimer qu'estimer mal. |
| Pourquoi le score est-il dans Express ? | Un seul endroit de calcul, testé, pas de logique métier dupliquée dans React ; le service IA ne fait que l'estimation. |
| Que fait-on des données personnelles ? | Aucune information de contact stockée ; RLS sur toutes les tables ; chaque personne lit et écrit ses données. |
| Que se passe-t-il si le service IA tombe ? | L'annonce est enregistrée sans estimation, jamais bloquée. |
| Photos : quelle modération ? | Aucune automatique (limite connue, en perspective) ; fichiers limités à 2 Mo et aux formats JPEG, PNG, WebP, dans le dossier de leur auteur. |
| Pourquoi les noms de lieux ne sont pas en arabe ? | Choix de périmètre : la traduction des lieux est une perspective du rapport. |
| Et la traduction du texte des annonces ? | Le texte saisi par l'annonceur reste dans sa langue ; la traduire est une perspective. |

## 4. Liste des captures à faire

Largeur 1280 px sauf mention ; compte de démonstration, français sauf mention ; nom de fichier conseillé entre crochets. Les cinq premières sont celles que le rapport attend (section 6).

1. [01-recherche] « Rechercher » : liste, filtres et carte visibles.
2. [02-fiche] Fiche d'une annonce avec photo : galerie, score et « Comment ce score est obtenu ».
3. [03-prix] Fiche : prix estimé, fourchette et jauge de prix.
4. [04-carte] Carte de la recherche, avec une fenêtre de repère ouverte.
5. [05-formulaire] « Mes annonces » : formulaire avec 2 ou 3 photos ajoutées (couverture visible).
6. [06-dashboard] Tableau de bord complet.
7. [07-comparaison] Comparaison de 3 logements.
8. [08-drapeau-haut] Annonce « au-dessus de l'estimation » (à créer avec équipements et loyer élevé ; Raoued n'affiche pas de drapeau, voir 2.3).
9. [09-drapeau-bas] Annonce « en dessous de l'estimation » (Le Bardo S+1, 480 DT).
10. [10-non-couvert] « Estimation non disponible » (gouvernorat non couvert).
11. [11-profil] Profil avec les poids du score.
12. [12-arabe-recherche] Recherche en arabe (de droite à gauche).
13. [13-arabe-fiche] Fiche en arabe avec la jauge de prix.
14. [14-anglais-recherche] Recherche en anglais.
15. [15-mobile-recherche] Recherche sur téléphone (390 px), liste avec photo.
16. [16-mobile-menu] Menu replié ouvert, avec le sélecteur de langue (390 px).
17. [17-login] Page de connexion (inscription et connexion).

Pour la section 8 du rapport (essai sur téléphone), noter l'appareil, le navigateur et ce qui a été vérifié (navigation, filtres, carte, formulaire, envoi d'une photo depuis l'appareil photo).

## 5. Ce qu'il reste à faire (de votre côté)

**Avant le rendu**
1. **Relire l'arabe** (`rapport/TEXTES_ARABES.md`, 547 clés) et m'envoyer les corrections ; puis compléter dans le rapport la phrase marquée `[À COMPLÉTER]` de la section 6 sur la relecture.
2. **Tester les e-mails Supabase** : inscription, confirmation, réinitialisation du mot de passe, avec une vraie boîte mail.
3. **Page de garde** : remplir l'université, le cours et l'encadrant dans `COUVERTURE` (en haut de `rapport/generer_docx.py`), puis `python rapport/generer_docx.py` et `powershell -ExecutionPolicy Bypass -File rapport\word_vers_pdf.ps1 -Sommaire` (met à jour la table des matières et exporte `rapport/RAPPORT.pdf`).
4. **Essai sur téléphone** : parcourir le site (voir la liste de la section 4), noter le résultat dans la section 8.
5. **Rédiger la conclusion** (section 11) : bilan personnel, difficultés, ce qui a été appris.
6. **Relire le rapport** en entier (chiffres, orthographe, cohérence avec le site en ligne) et le mettre au format demandé par l'établissement.
7. **Préparer la présentation** (diapositives) à partir du scénario de la section 2.
8. **Répéter la démonstration** deux fois, chronomètre en main, y compris le plan B.

**Le jour J et la veille**
9. Visiter le site pour éviter la pause de Supabase ; réveiller Render 10 minutes avant (section 1).
10. Supprimer après la démonstration les annonces créées pour l'essai.

**Optionnel, seulement s'il reste du temps**
- Une photo pour quelques annonces de démonstration, envoyées depuis le formulaire (le projet a décidé de ne pas en ajouter par script).
- Recadrage des photos, modération et traduction des noms de lieux : à garder en perspectives dans le rapport.

## 6. Ce que je peux encore faire

- Appliquer vos corrections de l'arabe dans `ar.json` et régénérer `TEXTES_ARABES.md`.
- Mettre à jour le rapport et la documentation après vos captures et vos essais.
- Écrire les diapositives de la présentation, si vous me donnez le format et la durée.
- Relire le rapport pour les incohérences de chiffres.
