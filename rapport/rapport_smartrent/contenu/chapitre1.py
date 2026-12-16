"""Chapitre 1 : cadre général du projet."""


def ecrire(r):
    r.chapitre(1, 'Cadre général du projet')
    r.introduction('Ce chapitre présente le projet dans son contexte : la location d’un logement en Tunisie, la '
                   'problématique retenue, l’étude des solutions existantes, la solution proposée et la '
                   'méthodologie de travail.')

    # 1.1
    r.titre('1.1', 'Présentation du projet')
    r.titre('1.1.1', 'Contexte de la location en Tunisie')
    r.p('La recherche d’un logement à louer concerne en particulier les étudiants et les jeunes travailleurs, qui '
        'cherchent à se loger près de leur université ou de leur lieu de travail avec un budget limité. Les '
        'annonces sont publiées sur plusieurs plateformes : sites de petites annonces généralistes, portails '
        'immobiliers et sites d’agences {ref:tayara,tecnocasa,immobiliere}. La personne doit les consulter une à '
        'une et comparer à la main le prix, la localisation, la superficie, le nombre de pièces, les équipements '
        'et la distance.')
    r.p('Le loyer affiché ne dit pas tout : un logement moins cher mais éloigné augmente les dépenses de '
        'transport. Il est aussi difficile de savoir si le prix demandé correspond aux caractéristiques du bien et '
        'à son emplacement. SmartRent couvre toute la Tunisie : aucune région ni aucun lieu n’est supposé par '
        'défaut, et la personne peut chercher dans n’importe lequel des 24 gouvernorats.')

    r.titre('1.1.2', 'Problématique')
    r.p('À partir du cahier des charges du projet, les difficultés rencontrées par une personne qui cherche un '
        'logement ont été traduites en questions directrices. Le tableau {tab:problemes} les regroupe.')
    r.tableau('problemes', 'Problèmes identifiés et questions directrices',
              ['Problème identifié', 'Question directrice'],
              [['**Recherche longue** : de nombreuses annonces, dispersées entre plusieurs sources.',
                'Comment réunir la recherche et la comparaison dans une interface unique ?'],
               ['**Personnalisation limitée** : les préférences de la personne sont peu prises en compte.',
                'Comment recommander les logements les plus adaptés à un profil, et expliquer pourquoi ?'],
               ['**Prix difficile à évaluer** : le loyer demandé est-il cohérent ?',
                'Comment estimer un loyer à partir des caractéristiques et de la localisation ?'],
               ['**Coût réel inconnu** : le transport et les charges s’ajoutent au loyer.',
                'Comment comparer le coût mensuel global de plusieurs logements ?'],
               ['**Annonces atypiques** : des prix anormalement hauts ou bas.',
                'Comment signaler ces prix sans accuser l’annonceur ?']],
              largeurs=[7.6, 7.8], aligne='jj')

    r.titre('1.1.3', 'Les 5 questions fondamentales')
    r.p('Le tableau {tab:5q} résume le projet à travers cinq questions.')
    r.tableau('5q', 'Les 5 questions fondamentales du projet', ['Aspect', 'Description'],
              [['Quoi ?', 'Concevoir et réaliser SmartRent, une plateforme web de recommandation et d’aide à la '
                          'décision pour la location immobilière.'],
               ['Pourquoi ?', 'Réduire le temps de recherche, aider à choisir un logement adapté au quotidien et au '
                              'budget, et situer le loyer demandé.'],
               ['Pour qui ?', 'Les étudiants, les jeunes travailleurs et les particuliers, dans les 24 '
                              'gouvernorats.'],
               ['Où ?', 'Une application web, utilisable sur ordinateur et sur téléphone, en français, en anglais '
                        'et en arabe.'],
               ['Quand ?', 'Projet universitaire de l’année 2026 / 2027 : du 25 novembre au 31 décembre 2026.']],
              largeurs=[3.2, 12.2], aligne='cj', premiere_grasse=True)

    # 1.2
    r.titre('1.2', 'Étude de l’existant')
    r.p('Avant de concevoir SmartRent, quatre plateformes proposant des logements à louer en Tunisie ont été '
        'examinées à partir de leurs fonctions publiques.')
    r.titre('1.2.1', 'Critères d’analyse')
    r.puces([
        '**C1 — Recherche filtrée :** peut-on filtrer les annonces (région, prix, surface…) ?',
        '**C2 — Recherche sur carte :** peut-on chercher ou voir les logements sur une carte ?',
        '**C3 — Recommandation personnalisée :** les logements sont-ils classés selon un profil, avec une '
        'explication ?',
        '**C4 — Indication sur le prix :** la personne peut-elle situer un loyer par rapport au marché ?',
        '**C5 — Coût mensuel global :** le transport et les charges sont-ils ajoutés au loyer ?',
        '**C6 — Comparaison :** peut-on comparer des logements côte à côte ?',
    ])
    r.p('**Méthode et limites.** L’examen a été fait le 16 décembre 2026. Pour Tayara et Tecnocasa, seule la page '
        'd’accueil a été ouverte et capturée, sans extraction de données. Pour Mubawab et Menzili, les sites n’ont '
        'pas été ouverts : la description repose sur la fiche publique de l’application Mubawab et sur les '
        'extraits renvoyés par un moteur de recherche pour Menzili. Une fonction « non constatée » peut donc '
        'exister ailleurs sur la plateforme.', avant=4)

    r.titre('1.2.2', 'Les plateformes étudiées')
    r.soustitre('Tayara')
    r.p('Tayara {ref:tayara} est un site de petites annonces généraliste, dont une catégorie est consacrée à '
        'l’immobilier. Sa page d’accueil (figure {fig:tayara}) propose une recherche, un filtre avancé, la '
        'publication d’annonces et la connexion à un compte.')
    r.figure('tayara', 'images/plateformes/tayara.png', 'Page d’accueil de « Tayara » (16/12/2026)', largeur=13,
             cadre=True)
    r.soustitre('Tecnocasa')
    r.p('Tecnocasa {ref:tecnocasa} est un réseau d’agences immobilières. Sa page d’accueil (figure '
        '{fig:tecnocasa}) propose la vente et la location avec un choix par région et municipalité, la recherche '
        'd’une agence et un service « Évaluer mon bien ». Elle annonce aussi un dessin de plusieurs zones sur '
        'carte et l’affichage de points d’intérêt à proximité.')
    r.figure('tecnocasa', 'images/plateformes/tecnocasa.png', 'Page d’accueil de « Tecnocasa Tunisie » (16/12/2026)',
             largeur=13, cadre=True)
    r.soustitre('Mubawab')
    r.p('Mubawab est un portail immobilier. D’après la fiche publique de son application mobile {ref:mubawabapp}, '
        'il réunit des annonces de professionnels et de particuliers, avec des filtres par prix, date, surface, '
        'région et catégorie, le contact de l’annonceur et des alertes selon les critères enregistrés. La '
        'plateforme publie aussi des études de marché ; aucune estimation du loyer d’un logement précis n’a été '
        'constatée dans les sources consultées.')
    r.soustitre('Menzili')
    r.p('Menzili est un portail immobilier tunisien. D’après les extraits publics consultés, il couvre les '
        '24 gouvernorats, permet de parcourir les annonces sur une carte, de déposer une annonce gratuitement, et '
        'propose des prix au mètre carré par quartier ainsi qu’une estimation de bien.')

    r.titre('1.2.3', 'Comparaison et critique de l’existant')
    r.tableau('comparatif', 'Étude comparative des solutions existantes',
              ['Critère', 'Tayara', 'Mubawab', 'Tecnocasa', 'Menzili', 'SmartRent'],
              [['C1 Recherche filtrée', '{oui}', '{oui}', '{oui}', '{oui}', '{oui}'],
               ['C2 Recherche sur carte', '{non}', '{non}', '{oui}', '{oui}', '{oui}'],
               ['C3 Recommandation expliquée', '{non}', '{non}', '{non}', '{non}', '{oui}'],
               ['C4 Indication sur le prix', '{non}', '{partiel}', '{partiel}', '{partiel}', '{oui}'],
               ['C5 Coût mensuel global', '{non}', '{non}', '{non}', '{non}', '{oui}'],
               ['C6 Comparaison côte à côte', '{non}', '{non}', '{non}', '{non}', '{oui}']],
              largeurs=[4.7, 1.8, 2.3, 2.4, 1.9, 2.5], aligne='gccccc', premiere_grasse=True, taille=10.5)
    r.p('__Légende :__ {oui} fonction constatée ; {partiel} fonction voisine (étude de marché, évaluation pour un '
        'propriétaire ou prix au m²) ; {non} non constatée dans les sources consultées.', align='c', retrait=0,
        taille=10.5, apres=8)
    r.p('Ces plateformes servent d’abord à publier et à trouver des annonces. Dans les fonctions examinées, aucune '
        'ne classe les logements selon le profil de la personne en expliquant le classement, n’ajoute le transport '
        'et les charges au loyer, ni ne compare plusieurs logements côte à côte. Les indications de prix observées '
        'portent sur le marché ou sur le bien d’un propriétaire, plutôt que sur l’annonce que le locataire est en '
        'train de lire. SmartRent ne cherche pas à concurrencer leur volume d’annonces : il ajoute une aide à la '
        'décision.')

    # 1.3
    r.titre('1.3', 'Solution proposée')
    r.p('La solution est une plateforme web, **SmartRent**, qui poursuit les objectifs suivants :')
    r.puces([
        '**recommander** des logements selon le profil (budget, lieu d’étude ou de travail, surface, équipements), '
        'avec l’explication de chaque note ;',
        '**estimer** le loyer d’un logement par apprentissage automatique, avec une fourchette conseillée ;',
        '**signaler** les prix atypiques, comme aide à la décision et jamais comme accusation de fraude ;',
        '**calculer** le coût mensuel global : loyer, transport et charges ;',
        '**accompagner** la recherche : carte, favoris, comparaison, publication d’annonces avec photos, tableau de '
        'bord, en trois langues.',
    ])

    # 1.4
    r.titre('1.4', 'Méthodologie de travail')
    r.p('Le délai est court, le besoin comporte une partie d’intelligence artificielle dont le résultat dépend des '
        'données, et une seule personne réalise le projet. La méthode devait permettre d’obtenir tôt une version '
        'utilisable et d’ajuster la suite à ce que les essais révèlent.')
    r.titre('1.4.1', 'Démarche classique ou itérative')
    r.tableau('methodes', 'Comparaison entre une démarche en cascade et une démarche itérative',
              ['', 'Démarche en cascade', 'Démarche itérative'],
              [['Documentation', 'Besoins et conception spécifiés en détail avant de développer.',
                'Documentation écrite au fil des itérations.'],
               ['Livraison', 'Le résultat est visible à la fin.', 'Une version utilisable à la fin de chaque '
                                                                  'itération.'],
               ['Changement', 'Coûteux une fois la phase terminée.', 'Intégré à l’itération suivante.'],
               ['Risques', 'Découverts tard, surtout à l’intégration.', 'Découverts tôt, à chaque essai.']],
              largeurs=[3.2, 6.1, 6.1], aligne='gjj', premiere_grasse=True)

    r.titre('1.4.2', 'La démarche adoptée : des phases itératives')
    r.p('Le projet suit une **démarche itérative par phases**, adaptée à un développeur seul. La feuille de route '
        'découpe le travail en phases numérotées de 0 à 8, menées une à la fois selon le cycle de la figure '
        '{fig:demarche}. Les méthodes agiles conçues pour une équipe, avec des rôles distincts, n’ont pas été '
        'reprises telles quelles. Le tableau {tab:adaptation} précise ce qui en a été gardé.')
    r.figure('demarche', 'images/diagrammes/demarche.png', 'Cycle suivi pour chaque phase', largeur=9.5,
             hauteur=7.8)
    r.tableau('adaptation', 'Adaptation de la démarche à un développeur seul', ['Élément', 'Application au projet'],
              [['Backlog', 'Besoins écrits en user stories et priorisés avec MoSCoW {ref:moscow}.'],
               ['Itération', 'Une phase de la feuille de route, qui se termine par des commits Git.'],
               ['Revue', 'Vérification de la construction et des tests, puis essai dans le navigateur.'],
               ['Rétrospective', 'Limites et difficultés notées dans la documentation du projet.'],
               ['Rôles', 'Une seule personne analyse, développe et teste ; M. Nizar Omhani encadre le projet.']],
              largeurs=[3.6, 11.8], aligne='gj', premiere_grasse=True)

    r.titre('1.4.3', 'La méthodologie TDSP pour l’intelligence artificielle')
    r.p('La partie intelligence artificielle dépend d’abord des données. Elle suit la méthodologie **TDSP** '
        '(Team Data Science Process) {ref:tdsp}, dont le tableau {tab:tdsp} présente les phases appliquées au '
        'projet.')
    r.tableau('tdsp', 'Application de la méthodologie TDSP', ['Phase TDSP', 'Application dans le projet'],
              [['Compréhension du métier', 'Définir ce que doit répondre l’estimation du loyer et quand elle doit se '
                                           'taire.'],
               ['Acquisition et compréhension des données', 'Collecter des annonces et des loyers payés, les '
                                                            'nettoyer et les analyser.'],
               ['Modélisation', 'Comparer des modèles de référence et quatre modèles d’apprentissage.'],
               ['Déploiement', 'Servir le modèle avec FastAPI, appelé par l’API Express.'],
               ['Acceptation par le client', 'Vérifier les estimations dans l’application et documenter leurs '
                                             'limites.']],
              largeurs=[5.2, 10.2], aligne='gj', premiere_grasse=True)

    r.titre('1.4.4', 'Diagramme de Gantt')
    r.p('La figure {fig:gantt} présente le déroulement du projet. Les dates des phases sont tirées de l’historique '
        'Git, qui commence le 29 novembre ; le cahier des charges et la maquette datent des jours précédents, à '
        'partir du 25 novembre. Le formulaire sur les loyers a recueilli ses réponses les 29 et 30 novembre. La '
        'colonne en orange marque la date de rédaction (16 décembre) : ce qui la suit est prévisionnel.')
    r.figure('gantt', 'images/diagrammes/gantt.png', 'Diagramme de Gantt du projet', largeur=15.8)

    r.conclusion('Ce chapitre a présenté le contexte de la location en Tunisie, la problématique et les solutions '
                 'existantes, qui facilitent la publication d’annonces mais aident peu à décider. La solution '
                 'proposée, SmartRent, sera réalisée par phases itératives, avec TDSP pour l’intelligence '
                 'artificielle. Le chapitre suivant prépare le projet : acteurs, besoins, backlog, architecture et '
                 'environnement.')
