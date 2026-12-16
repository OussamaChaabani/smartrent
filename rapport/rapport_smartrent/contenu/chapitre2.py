"""Chapitre 2 : préparation du projet."""

# (id, user story, priorité) par thème ; priorités proposées d'après l'ordre des phases
BACKLOG = [
    ('1', 'Compte et profil', [
        ('1.1', 'créer un compte et me connecter, afin d’accéder à mon espace', '{must}'),
        ('1.2', 'réinitialiser mon mot de passe, afin de retrouver mon accès', '{must}'),
        ('1.3', 'enregistrer mon budget, mon lieu et mes préférences, afin d’obtenir un classement adapté', '{must}'),
        ('1.4', 'me connecter avec mon compte Google, afin de ne pas créer un mot de passe', '{could}')]),
    ('2', 'Recherche et décision', [
        ('2.1', 'filtrer et trier les logements, afin de réduire la liste', '{must}'),
        ('2.2', 'voir pour chaque logement un score expliqué et son coût mensuel global, afin de juger s’il me '
                'convient', '{must}'),
        ('2.3', 'mettre des logements en favori, afin de les retrouver', '{must}'),
        ('2.4', 'comparer de 2 à 4 logements côte à côte, afin de choisir', '{must}'),
        ('2.5', 'voir les logements sur une carte, afin de situer leur quartier', '{should}'),
        ('2.6', 'consulter un tableau de bord, afin de suivre ma recherche', '{should}')]),
    ('3', 'Annonces', [
        ('3.1', 'publier, modifier et retirer mon annonce, afin de proposer mon logement', '{must}'),
        ('3.2', 'ajouter des photos à mon annonce, afin de montrer le logement', '{could}')]),
    ('4', 'Intelligence artificielle', [
        ('4.1', 'connaître un loyer estimé et une fourchette, afin de situer le prix demandé', '{must}'),
        ('4.2', 'être averti d’un prix atypique, afin de vérifier avant de décider', '{must}')]),
    ('5', 'Langues', [
        ('5.1', 'utiliser l’interface en anglais ou en arabe, afin de comprendre dans ma langue', '{could}')]),
    ('6', 'Versions futures', [
        ('6.1', 'contacter l’annonceur depuis la plateforme', '{wont}'),
        ('6.2', 'être alerté d’une baisse de prix', '{wont}'),
        ('6.3', 'supprimer mon compte et mes données depuis l’application', '{wont}')]),
]


def ecrire(r):
    r.chapitre(2, 'Préparation du projet')
    r.introduction('Ce chapitre prépare la réalisation : il identifie les acteurs, spécifie les besoins, présente '
                   'le backlog et la planification, puis décrit l’architecture et l’environnement de travail.')

    r.titre('2.1', 'Capture des besoins')
    r.titre('2.1.1', 'Identification des acteurs')
    r.puces([
        '**Le visiteur :** personne non connectée. Elle peut seulement créer un compte, se connecter ou demander la '
        'réinitialisation de son mot de passe.',
        '**L’utilisateur (locataire) :** acteur principal, étudiant, travailleur ou particulier. Il complète son '
        'profil, cherche, compare et garde des logements.',
        '**L’annonceur :** utilisateur qui publie un logement. Il n’y a pas de rôle séparé : tout compte peut '
        'publier.',
        '**Le service IA :** acteur système qui estime le loyer à la publication ou à la modification d’une '
        'annonce.',
        '**Google :** service externe d’authentification, pour la connexion avec un compte Google.',
    ])

    r.titre('2.1.2', 'Spécification des besoins fonctionnels')
    r.p('Le tableau {tab:fonctionnels} présente les besoins fonctionnels de chaque acteur.')
    r.tableau('fonctionnels', 'Besoins fonctionnels', ['Acteur', 'Besoins fonctionnels'],
              [['Visiteur', '**S’inscrire et s’authentifier :** par e-mail et mot de passe ou avec Google ; '
                            'réinitialiser le mot de passe.'],
               ['Utilisateur', '**Gérer son profil :** statut, budget, région, lieu d’étude ou de travail, surface, '
                               'équipements souhaités et poids des critères.'],
               ['', '**Rechercher des logements :** filtres, tri, affichage en liste ou sur carte.'],
               ['', '**Consulter une fiche :** photos, score expliqué, analyse du prix, coût détaillé.'],
               ['', '**Gérer ses favoris** et **comparer** de 2 à 4 logements.'],
               ['', '**Consulter son tableau de bord :** indicateurs, loyers moyens par quartier, budget, '
                    'recommandations et activité.'],
               ['Annonceur', '**Gérer ses annonces :** publier, modifier, retirer ; ajouter jusqu’à 10 photos ; voir '
                             'le nombre de consultations.'],
               ['Service IA', '**Estimer le loyer** et sa fourchette, ou expliquer pourquoi l’estimation n’est pas '
                              'disponible.']],
              largeurs=[3.2, 12.2], aligne='cj', premiere_grasse=True, fusion=(0,))

    r.titre('2.1.3', 'Spécification des besoins non fonctionnels')
    r.puces([
        '**Sécurité :** jeton JWT vérifié à chaque requête, règles d’accès ligne par ligne (RLS) sur toutes les '
        'tables, clés secrètes jamais placées dans l’interface ni dans Git.',
        '**Confidentialité :** aucune information de contact n’est stockée ; la collecte de données écarte toute '
        'donnée personnelle.',
        '**Performance :** l’estimation est calculée une seule fois puis stockée ; la recherche n’appelle jamais le '
        'service IA.',
        '**Disponibilité :** un service IA arrêté n’empêche pas d’enregistrer une annonce.',
        '**Transparence :** chaque note est expliquée ; un prix atypique est une aide à la décision, jamais une '
        'accusation.',
        '**Ergonomie :** affichage adapté au téléphone (seuils de 640, 960 et 1100 px) avec des zones tactiles d’au '
        'moins 44 px.',
        '**Internationalisation :** français, anglais et arabe de droite à gauche, sans texte écrit en dur dans les '
        'composants.',
        '**Maintenabilité :** API en couches, réglages du score et des coûts dans des fichiers de configuration, '
        'tests automatisés.',
    ])

    r.titre('2.1.4', 'Diagramme de cas d’utilisation global')
    r.p('La figure {fig:ucglobal} présente les interactions entre les acteurs et la plateforme.')
    r.figure('ucglobal', 'images/diagrammes/uc_global.png', 'Diagramme de cas d’utilisation global de SmartRent',
             largeur=15.8, hauteur=17)

    r.titre('2.1.5', 'Le backlog du produit')
    r.p('Le tableau {tab:backlog} présente les besoins sous forme de user stories, chacune commençant par « En tant '
        'qu’utilisateur, je veux… ». Elles sont priorisées avec la méthode MoSCoW {ref:moscow}, d’après l’ordre des '
        'phases du projet :')
    r.puces(['{must} : indispensable ;', '{should} : important, à réaliser ensuite ;',
             '{could} : souhaitable si le temps le permet ;', '{wont} : écarté de cette version.'])
    lignes = []
    for rang, theme, stories in BACKLOG:
        for n, (ident, story, priorite) in enumerate(stories):
            lignes.append([rang if n == 0 else '', theme if n == 0 else '', ident,
                           'Je veux ' + story + '.', priorite])
    r.tableau('backlog', 'Backlog du produit SmartRent', ['Rang', 'Thème', 'Id', 'User story', 'Priorité'], lignes,
              largeurs=[1.3, 2.8, 1.0, 8.5, 1.9], aligne='cccgc', taille=10.5, fusion=(0, 1))

    r.titre('2.1.6', 'Planification des sprints')
    r.p('Chaque phase de la feuille de route constitue un sprint. Le tableau {tab:sprints} donne leurs objectifs et '
        'les dates relevées dans l’historique Git. Deux modules se dégagent : la plateforme de location (chapitre 3) '
        'et l’intelligence artificielle avec l’aide à la décision (chapitre 4). Le score et le coût global, '
        'développés avec l’API en phase 3, sont présentés au chapitre 4.')
    r.tableau('sprints', 'Planification des sprints', ['Module', 'Sprint', 'Objectifs', 'Dates'],
              [['1 — Plateforme de location', 'Phase 0', 'Organisation du dépôt', '29 nov.'],
               ['', 'Phase 1', 'Authentification obligatoire', '29 nov.'],
               ['', 'Phase 2', 'Nettoyage de l’interface, affichage sur téléphone', '29 nov.'],
               ['', 'Phase 3', 'API Express (profil, recherche, favoris, annonces, tableau de bord)', '29 nov.'],
               ['', 'Phase 4', 'Raccordement de l’interface à l’API', '29 nov.'],
               ['2 — IA et aide à la décision', 'Phase 5', 'Collecte, nettoyage, modèles, service FastAPI, '
                                                           'intégration', '30 nov. – 8 déc.'],
               ['1 — Plateforme de location', 'Phase 6', 'Carte, tableau de bord, puis photos', '8 – 10 déc.'],
               ['', 'Phase 7', 'Anglais, arabe et affichage de droite à gauche', '10 déc.'],
               ['', 'Refonte', 'Nouveau design et connexion Google', '10 – 11 déc.'],
               ['Finalisation', 'Phase 8', 'Tests, déploiement, rapport, soutenance', '8 – 31 déc.']],
              largeurs=[3.8, 2.0, 6.8, 2.8], aligne='ccgc', taille=10.5, fusion=(0,))

    # 2.2
    r.titre('2.2', 'Conception architecturale')
    r.titre('2.2.1', 'Architecture physique')
    r.p('La figure {fig:physique} montre le déploiement. L’interface React est servie par Vercel {ref:vercel}. '
        'L’API Express et le service IA partagent un seul conteneur Docker {ref:docker} hébergé sur Render '
        '{ref:render} : le service IA n’écoute que sur la machine locale et exige une clé partagée. Supabase fournit '
        'la base PostgreSQL, l’authentification et le stockage des photos {ref:supabase}. L’interface ne parle '
        'directement à Supabase que pour l’authentification et l’envoi des photos ; le reste passe par l’API.')
    r.figure('physique', 'images/diagrammes/archi_physique.png', 'Architecture physique de la solution',
             largeur=15.8, hauteur=17)
    r.titre('2.2.2', 'Architecture logique')
    r.p('L’architecture est un monolithe Express en couches accompagné d’un service IA indépendant (figure '
        '{fig:logique}). Une requête traverse les routes, les middlewares, les contrôleurs, les services puis la '
        'couche d’accès aux données. Les calculs purs (score, coût, distance) sont isolés dans la couche __domain__, '
        'ce qui permet de les tester sans base de données. Le score et le coût global sont calculés côté serveur : '
        'il n’existe qu’une seule source de vérité.')
    r.figure('logique', 'images/diagrammes/archi_logique.png', 'Architecture logique de la solution', largeur=15.8,
             hauteur=15)

    # 2.3
    r.titre('2.3', 'Choix et environnement technologiques')
    r.titre('2.3.1', 'Environnement matériel')
    r.tableau('materiel', 'Caractéristiques du matériel', ['Machine', 'Système', 'Processeur et carte graphique',
                                                           'Mémoire', 'Usage'],
              [['PC portable Acer Nitro AN515-58', 'Windows 11 Famille',
                'Intel Core i5-12450H\nNVIDIA RTX 4060 Laptop', '16 Go de RAM\nSSD 512 Go', 'Développement'],
               ['iPhone 11 Pro', 'iOS, navigateur Safari', '—', '—', 'Essais sur téléphone']],
              largeurs=[3.4, 2.6, 4.0, 2.4, 3.2], aligne='ccccc', taille=10.5)

    r.titre('2.3.2', 'Environnement logiciel et outils')
    r.p('Le tableau {tab:logiciels} liste les technologies et les outils, avec les versions installées dans le '
        'projet.')
    r.tableau('logiciels', 'Environnement logiciel et outils', ['Outil', 'Version', 'Rôle dans le projet'],
              [['React {ref:react}', '18.3.1', 'Interface de l’application.'],
               ['Vite {ref:vite}', '5.4.21', 'Serveur de développement et construction de l’interface.'],
               ['React Router {ref:reactrouter}', '6.30.6', 'Navigation entre les pages.'],
               ['i18next {ref:i18next}', '23.16.8', 'Traductions en français, anglais et arabe.'],
               ['Leaflet, react-leaflet {ref:leaflet}', '1.9.4, 4.2.1', 'Carte, avec les tuiles OpenStreetMap '
                                                                        '{ref:osm}.'],
               ['Node.js {ref:node}', '22 en production', 'Exécution de l’API (26.13.1 sur le PC de développement).'],
               ['Express {ref:express}', '5.3.0', 'API REST.'],
               ['Zod, Helmet', '4.6.7, 8.3.0', 'Validation des données et en-têtes de sécurité.'],
               ['Supabase (supabase-js) {ref:supabase}', '2.119.2', 'Base PostgreSQL {ref:postgres}, '
                                                                    'authentification et stockage.'],
               ['Python {ref:python}', '3.12.10', 'Collecte, préparation, modèles et service IA.'],
               ['pandas, NumPy', '3.1.2, 2.5.5', 'Manipulation des données.'],
               ['scikit-learn {ref:sklearn}', '1.9.1', 'Modèles d’estimation et service IA.'],
               ['XGBoost {ref:xgboost}', '3.4.1', 'Modèle comparé aux autres.'],
               ['FastAPI, Uvicorn {ref:fastapi}', '0.165.2, 0.56.0', 'Service IA.'],
               ['Vitest {ref:vitest}', '5.1.2 (API), 2.1.9 (interface)', 'Tests JavaScript.'],
               ['pytest {ref:pytest}', '9.2.0', 'Tests Python.'],
               ['Git, GitHub {ref:git}', '2.56.1', 'Gestion des versions.'],
               ['Visual Studio Code {ref:vscode}', '1.151.0', 'Éditeur de code.'],
               ['PlantUML {ref:plantuml}', '1.2026.10', 'Diagrammes de ce rapport.'],
               ['Vercel, Render, Docker', '—', 'Hébergement et conteneur.']],
              largeurs=[5.2, 3.4, 6.8], aligne='gcg', taille=10.5, premiere_grasse=True)

    r.conclusion('Ce chapitre a identifié les acteurs, spécifié les besoins, priorisé le backlog, planifié les '
                 'sprints et fixé l’architecture et l’environnement. Le chapitre suivant présente le premier module : '
                 'la plateforme de location.')
