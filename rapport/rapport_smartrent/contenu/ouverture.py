"""Page de garde, résumé, dédicaces, remerciements, listes, glossaire et introduction générale."""

DEDICACE = [
    'À ma chère **mère**, lumière de ma vie et source inépuisable de tendresse, dont les prières sincères et '
    'l’amour inconditionnel ont été mon refuge dans chaque épreuve. Tu es ma plus grande bénédiction. Que Dieu '
    'te garde et te comble de santé et de bonheur.',
    'À mon cher **père**, ma source d’inspiration et mon modèle de force et de sagesse. Tes sacrifices silencieux '
    'et ton soutien indéfectible sont les fondations de cette réussite. Que Dieu te prête longue vie et te '
    'récompense au centuple.',
    'À ma chère **grand-mère**, dont la douceur et les prières bienveillantes m’ont accompagné tout au long de ce '
    'parcours. Ta sagesse et ton amour sont une lumière que je porterai toujours en moi.',
    'À toute ma **famille**, pilier solide sur lequel je me suis toujours appuyé. Votre présence, votre amour et '
    'votre soutien ont rendu ce chemin plus doux et cette victoire plus belle.',
    'À mes fidèles **amis**, compagnons de route exceptionnels, avec qui j’ai partagé les moments de joie comme de '
    'difficulté. Votre amitié sincère est un trésor que je chéris profondément.',
    'À **tous ceux** qui, de près ou de loin, ont cru en moi et m’ont soutenu de leurs conseils et encouragements, '
    'j’exprime ma profonde gratitude et mes sincères remerciements.',
]

GLOSSAIRE = [
    ('API', 'interface de programmation permettant à deux applications de communiquer'),
    ('CORS', 'règle du navigateur qui limite les sites autorisés à appeler une API'),
    ('CRUD', 'création, lecture, modification et suppression de données'),
    ('DT', 'dinar tunisien'),
    ('Express', 'framework web pour Node.js'),
    ('FastAPI', 'framework Python pour écrire des API'),
    ('IA', 'intelligence artificielle'),
    ('JWT', 'JSON Web Token, jeton signé qui identifie la personne connectée'),
    ('MAE', 'erreur absolue moyenne d’un modèle de prédiction'),
    ('MoSCoW', 'méthode de priorisation : Must, Should, Could, Won’t'),
    ('OAuth', 'protocole de délégation d’autorisation, utilisé pour la connexion avec Google'),
    ('R²', 'coefficient de détermination : part de la variation des loyers expliquée par le modèle'),
    ('React', 'bibliothèque JavaScript pour construire des interfaces'),
    ('REST', 'style d’architecture d’API fondé sur le protocole HTTP'),
    ('RLS', 'Row Level Security, règles d’accès ligne par ligne dans la base de données'),
    ('RMSE', 'racine de l’erreur quadratique moyenne, qui pénalise les grandes erreurs'),
    ('RTL', 'écriture et mise en page de droite à gauche'),
    ('S+n', 'notation tunisienne d’un logement : un salon et n chambres'),
    ('Scraping', 'collecte automatisée de données à partir de pages web'),
    ('Supabase', 'service hébergé : base PostgreSQL, authentification et stockage de fichiers'),
    ('TDSP', 'Team Data Science Process, méthodologie des projets de science des données'),
    ('UML', 'langage de modélisation unifié'),
]


def ecrire(r):
    r.garde('SmartRent', 'Plateforme intelligente de recommandation et d’aide à la décision pour la location '
                         'immobilière en Tunisie')

    # Résumé / Abstract
    r.section(None, numero=None)
    r.resume(
        'Résumé',
        'Ce rapport présente le projet universitaire réalisé en première année du Mastère professionnel en Génie '
        'Logiciel à l’Institut Supérieur d’Informatique et de Mathématiques de Monastir. Il porte sur la conception '
        'et la réalisation de **SmartRent**, une plateforme web d’aide à la location immobilière en Tunisie. '
        'La plateforme recommande des logements selon le profil de la personne avec un score de compatibilité '
        'expliqué, estime le loyer par apprentissage automatique, signale les prix atypiques comme aide à la '
        'décision et calcule le coût mensuel global (loyer, transport, charges). Elle repose sur React pour '
        'l’interface, Node.js/Express pour l’API, Supabase pour la base de données et l’authentification, et un '
        'service Python (FastAPI, scikit-learn) pour l’estimation du loyer. L’interface est disponible en '
        'français, en anglais et en arabe.',
        'Mots clés',
        'location immobilière ; React ; Node.js ; Express ; Supabase ; Python ; FastAPI ; apprentissage '
        'automatique ; estimation de loyer ; aide à la décision ; SmartRent')
    r.resume(
        'Abstract',
        'This report presents the university project carried out in the first year of the Professional Master’s '
        'Degree in Software Engineering at the Higher Institute of Computer Science and Mathematics of Monastir. It '
        'covers the design and development of **SmartRent**, a web platform that helps people rent housing in '
        'Tunisia. The platform recommends listings according to each user’s profile with an explained '
        'compatibility score, estimates rents with machine learning, flags unusual prices as decision support and '
        'computes the total monthly cost (rent, transport, charges). It is built with React for the user '
        'interface, Node.js/Express for the API, Supabase for the database and authentication, and a Python '
        'service (FastAPI, scikit-learn) for rent estimation. The interface is available in French, English and '
        'Arabic.',
        'Keywords',
        'rental housing; React; Node.js; Express; Supabase; Python; FastAPI; machine learning; rent estimation; '
        'decision support; SmartRent')

    # Dédicaces
    r.section(None, numero=None)
    r.par('Dédicaces', retrait=0, taille=18, apres=16, align='g')
    r.image_centree('verset_haut.png', 9.6, apres=14)
    r.par('Avec tout mon respect, mon amour et ma profonde gratitude,\nje dédie ce travail :', align='c',
          retrait=0, apres=8)
    for texte in DEDICACE:
        r.par(texte, align='c', retrait=0, taille=11, apres=6, interligne=1.15)
    r.image_centree('verset_bas.png', 11, avant=10, apres=10)
    r.par('**Oussama Chaabani**', align='d', retrait=0, taille=14)

    # Pages numérotées en chiffres romains
    r.partie('Remerciements', numero='romain', debut=2, toc=False)
    r.par('Au terme de ce projet universitaire consacré à la conception et à la réalisation de **SmartRent**, je '
          'tiens à exprimer ma gratitude à toutes les personnes qui ont contribué, de près ou de loin, à son '
          'aboutissement.')
    r.par('Je remercie tout particulièrement mon encadrant, **M. Nizar Omhani**, pour son encadrement tout au long '
          'de ce projet.')
    r.par('J’adresse également mes remerciements à l’ensemble des enseignants du **Département Informatique de '
          'l’Institut Supérieur d’Informatique et de Mathématiques de Monastir**, pour les connaissances théoriques '
          'et pratiques qu’ils m’ont transmises.')
    r.par('Enfin, je remercie les **personnes qui ont répondu à mon formulaire sur les loyers**. Leurs réponses ont '
          'permis de compléter les annonces par des loyers réellement payés.')

    r.partie('Table des matières', numero='romain', toc=False)
    r.liste('C', '1-3')
    r.partie('Table des figures', numero='romain', toc=False)
    r.liste('F', '4-4')
    r.partie('Liste des tableaux', numero='romain', toc=False)
    r.liste('T', '5-5')
    r.partie('Glossaire', numero='romain', toc=False)
    r.glossaire(GLOSSAIRE)

    # Introduction générale
    r.partie('Introduction générale', debut=1)
    r.par('Se loger est l’une des premières préoccupations d’un étudiant qui rejoint une université éloignée de sa '
          'famille ou d’un jeune qui commence à travailler. En Tunisie, la recherche d’un logement à louer demande '
          'de parcourir des annonces dispersées sur plusieurs sites, puis de les comparer une à une, sans toujours '
          'savoir si le loyer demandé est cohérent ni ce que coûtera réellement le logement une fois ajoutés le '
          'transport et les charges.')
    r.par('Ces difficultés tiennent moins au manque d’annonces qu’au manque d’aide à la décision : une liste de '
          'logements triés par prix ne dit pas lequel convient au quotidien de la personne, ni si son loyer est '
          'proche de ceux des biens comparables.')
    r.par('Dans ce contexte, ce projet universitaire vise à concevoir et à réaliser **SmartRent**, une plateforme '
          'web qui recommande des logements selon le profil de la personne en expliquant chaque note, estime le '
          'loyer par apprentissage automatique, signale les prix atypiques comme une aide à la décision et calcule '
          'le coût mensuel global.')
    r.par('Le projet a été mené seul, selon une démarche itérative par phases, complétée par la méthodologie TDSP '
          'pour la partie intelligence artificielle. La solution repose sur React pour l’interface, Node.js/Express '
          'pour l’API, Supabase pour les données et l’authentification, et Python avec FastAPI pour le service '
          'd’estimation.')
    r.par('Ce rapport est structuré en quatre chapitres :')
    r.puces([
        '**Chapitre 1 « Cadre général du projet » :** le contexte, la problématique, l’étude de l’existant, la '
        'solution proposée et la méthodologie de travail.',
        '**Chapitre 2 « Préparation du projet » :** les acteurs, les besoins, le backlog, la planification, '
        'l’architecture et l’environnement de travail.',
        '**Chapitre 3 « Module 1 : la plateforme de location » :** les fonctionnalités de l’application, leur '
        'conception, leurs interfaces et leurs tests.',
        '**Chapitre 4 « Module 2 : l’IA et l’aide à la décision » :** la collecte des données, les modèles '
        'd’estimation, leur déploiement, le score de compatibilité et le coût mensuel global.',
    ])
    r.par('La **conclusion générale** récapitule les résultats obtenus et présente les perspectives.', avant=6)
