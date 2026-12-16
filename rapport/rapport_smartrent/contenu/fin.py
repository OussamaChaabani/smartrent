"""Conclusion générale et bibliographie."""


def ecrire(r):
    r.partie('Conclusion générale')
    r.p('Ce projet est parti d’un constat simple : en Tunisie, il est difficile de savoir si un loyer est cohérent '
        'avec le marché et si un logement convient vraiment à son quotidien. SmartRent y répond par une plateforme '
        'web en ligne qui classe les logements selon le profil de la personne, explique chaque note, additionne le '
        'loyer, le transport et les charges, et estime le prix quand les données le permettent.')
    r.p('La réalisation couvre toute la chaîne : une interface React en français, en anglais et en arabe de droite à '
        'gauche, une API Express organisée en couches, une base Supabase protégée par des règles d’accès ligne par '
        'ligne, et un service d’intelligence artificielle en Python. Le jeu de données a été construit à partir '
        'd’annonces collectées avec des règles strictes et de 120 réponses à un formulaire ; après nettoyage, 1 513 '
        'loyers ont permis de comparer quatre modèles et de retenir le Gradient Boosting.')
    r.p('La démarche par phases, inspirée de TDSP pour la partie données, a permis d’avancer seul avec des étapes '
        'vérifiables. Les principales difficultés ont été la collecte des données, la qualité des annonces, la mise '
        'en ligne de services qui doivent se faire confiance et la prise en charge de l’arabe. Elles ont conduit à '
        'des choix prudents : un modèle que l’on peut expliquer, une fourchette plutôt qu’un prix unique, et aucun '
        'signal quand l’information manque.')
    r.p('Les limites restent nettes. L’estimation ne couvre que dix gouvernorats sur vingt-quatre et repose surtout '
        'sur des prix demandés. Les annonces de démonstration sont des données de test : l’application n’a pas été '
        'validée sur des annonces réelles d’utilisateurs. La connexion avec Google est réservée aux comptes de test, '
        'et l’arabe n’a été relu que sur ses termes principaux.')
    r.p('Plusieurs perspectives prolongent ce travail :')
    r.puces([
        'collecter davantage de loyers, notamment hors du littoral, et réentraîner le modèle régulièrement ;',
        'gérer plusieurs lieux importants et des temps de trajet réels selon le mode de déplacement ;',
        'apprendre les préférences à partir de l’usage, pour compléter le score pondéré ;',
        'envoyer des alertes de baisse de prix et permettre de supprimer son compte et ses données ;',
        'ouvrir la connexion Google à tous, modérer les photos et traduire les noms de lieux en arabe.',
    ])

    r.partie('Bibliographie')
    r.bibliographie()
