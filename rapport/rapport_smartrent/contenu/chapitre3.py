"""Chapitre 3 : module 1, la plateforme de location."""

CAP = 'images/captures/'


def description(r, cle, titre, acteur, avant, apres, scenario, exceptions):
    """Description textuelle d'un cas d'utilisation."""
    r.tableau(cle, f'Description textuelle du cas « {titre} »', ['Titre', titre],
              [['Acteur', acteur], ['Pré-conditions', avant], ['Post-conditions', apres],
               ['Scénario nominal', '\n'.join(f'{n}. {etape}' for n, etape in enumerate(scenario, 1))],
               ['Exceptions', '\n'.join(f'• {e}' for e in exceptions)]],
              largeurs=[3.4, 12.0], aligne='gg', taille=10.5, premiere_grasse=True)


def ecrire(r):
    r.chapitre(3, 'Module 1 : la plateforme de location')
    r.introduction('Ce chapitre présente le premier module : le compte et le profil, la recherche et la carte, la '
                   'fiche d’un logement, les favoris, la comparaison, les annonces avec leurs photos, le tableau de '
                   'bord et les trois langues. Il suit les sprints 0 à 4, 6, 7 et la refonte du design.')

    # 3.1 analyse
    r.titre('3.1', 'Analyse des besoins')
    r.titre('3.1.1', 'Diagrammes de cas d’utilisation détaillés')
    r.p('Les figures {fig:uccompte} et {fig:ucrecherche} détaillent les cas d’utilisation du module. Tous les cas de '
        'la seconde figure supposent que la personne est connectée.')
    r.figure('uccompte', 'images/diagrammes/uc_compte.png', 'Cas d’utilisation « compte et profil »', largeur=11.5,
             hauteur=13)
    r.figure('ucrecherche', 'images/diagrammes/uc_recherche.png',
             'Cas d’utilisation « recherche, décision et annonces »', largeur=11.5, hauteur=13)

    r.titre('3.1.2', 'Descriptions textuelles')
    r.p('Les tableaux {tab:dgoogle} à {tab:dpublier} décrivent les trois cas les plus représentatifs.')
    description(
        r, 'dgoogle', 'Se connecter avec Google', 'Visiteur',
        'La personne n’est pas connectée ; son adresse est déclarée comme utilisateur de test dans Google Cloud.',
        'Une session est ouverte ; au premier accès, le compte et le profil sont créés.',
        ['Le visiteur choisit « Continuer avec Google ».', 'Google affiche le choix du compte.',
         'La personne choisit son compte et accepte.', 'Supabase ouvre la session.',
         'L’application affiche la page demandée, ou la recherche.'],
        ['La personne abandonne sur la page de Google : elle reste non connectée.',
         'Compte non déclaré comme testeur : Google refuse l’accès.',
         'La connexion ne peut pas démarrer : un message d’erreur est affiché.'])
    description(
        r, 'drecherche', 'Rechercher des logements', 'Utilisateur', 'La personne est connectée.',
        'La liste classée des logements correspondants est affichée.',
        ['L’utilisateur ouvre la recherche.',
         'L’API lit son profil et les annonces en ligne, sans les siennes.',
         'Elle calcule pour chacune le score, la distance et le coût global.',
         'Les annonces au-dessus du budget sont masquées et leur nombre est indiqué.',
         'L’utilisateur filtre, trie ou affiche la carte ; les filtres restent dans l’adresse de la page.'],
        ['Aucun résultat : un message le dit et propose d’élargir la recherche.',
         'API injoignable : un message d’erreur permet de réessayer.',
         'Valeur de filtre invalide : la requête est refusée.'])
    description(
        r, 'dpublier', 'Publier une annonce', 'Annonceur', 'La personne est connectée.',
        'L’annonce est en ligne (ou en brouillon), avec son estimation si elle est disponible.',
        ['L’annonceur indique le lieu et le titre.', 'Il décrit le logement et ses équipements.',
         'Il saisit le loyer et les charges.', 'Il ajoute jusqu’à 10 photos.',
         'Il publie ; l’API contrôle les valeurs et enregistre.',
         'L’API demande l’estimation au service IA et l’enregistre.'],
        ['Surface absente : une annonce ne peut pas être mise en ligne.',
         'Photo de format non accepté, trop lourde (plus de 2 Mo) ou en trop : elle est refusée.',
         'Service IA indisponible : l’annonce est enregistrée sans estimation.'])

    r.titre('3.1.3', 'Diagramme d’activité de la publication')
    r.p('La figure {fig:activite} montre le déroulement d’une publication entre l’annonceur, l’interface, l’API et le '
        'service IA.')
    r.figure('activite', 'images/diagrammes/act_publication.png', 'Diagramme d’activité de la publication d’une annonce',
             largeur=15.8, hauteur=15)

    # 3.2 conception
    r.titre('3.2', 'Étude conceptuelle')
    r.titre('3.2.1', 'Diagramme de classes')
    r.p('La figure {fig:classes} présente les données, chaque classe correspondant à une table de PostgreSQL. Le '
        'profil prolonge le compte géré par Supabase Auth, et les favoris, consultations et comparaisons '
        'appartiennent à une seule personne. Les règles d’accès (RLS) sont appliquées sur les cinq tables, et un '
        'annonceur ne peut écrire ni le prix estimé ni le drapeau de prix.')
    r.figure('classes', 'images/diagrammes/classes.png', 'Diagramme de classes', largeur=15.8, hauteur=11)

    r.titre('3.2.2', 'Diagramme de séquence : connexion avec Google')
    r.p('La connexion repose sur OAuth 2.0 {ref:oauth}, géré par Supabase Auth {ref:google}. Le secret du client '
        'reste dans la configuration de Supabase. La session obtenue est un jeton JWT {ref:jwt}, identique à celui '
        'd’une connexion par e-mail : l’API le vérifie de la même façon (figure {fig:seqgoogle}).')
    r.figure('seqgoogle', 'images/diagrammes/seq_google.png', 'Diagramme de séquence de la connexion avec Google',
             largeur=15.8, hauteur=13)

    # 3.3 revue des sprints
    r.titre('3.3', 'Revue des sprints')
    r.p('Les captures suivantes viennent du site en production. Le compte et les annonces affichés sont des données '
        'de test, avec des photos d’illustration libres de droits.')

    r.titre('3.3.1', 'Compte et profil')
    r.p('La connexion propose Google ou l’e-mail (figure {fig:capconnexion}). Le profil (figure {fig:capprofil}) '
        'réunit le budget, le lieu d’étude ou de travail, les préférences et le poids de chaque critère.')
    r.figure('capconnexion', CAP + '01-connexion-google-fr-bureau.png', 'Page de connexion', largeur=14, hauteur=10,
             cadre=True)
    r.figure('capprofil', CAP + '11-profil-fr-bureau.png', 'Page du profil', largeur=13, hauteur=15, cadre=True)

    r.titre('3.3.2', 'Recherche et carte')
    r.p('La recherche (figure {fig:caprecherche}) classe les logements par compatibilité, avec le badge de prix et le '
        'coût mensuel tout compris. La même liste s’affiche sur une carte Leaflet {ref:leaflet} et OpenStreetMap '
        '{ref:osm} (figure {fig:capcarte}) : les annonces d’un même quartier sont regroupées, et le repère bleu '
        'indique le lieu de la personne.')
    r.figure('caprecherche', CAP + '03-recherche-fr-bureau.png', 'Recherche de logements', largeur=14.5, hauteur=13,
             cadre=True)
    r.figure('capcarte', CAP + '04-carte-fr-bureau.png', 'Résultats sur la carte', largeur=13.5, hauteur=14,
             cadre=True)

    r.titre('3.3.3', 'Fiche d’un logement')
    r.p('La fiche (figure {fig:capfiche}) explique le prix et la note, puis détaille le coût. L’annonce montrée est '
        'une donnée de test gardée volontairement loin de son estimation, pour illustrer l’avertissement : il invite '
        'à vérifier, sans accuser.')
    r.figure('capfiche', CAP + '05-fiche-fr-bureau.png', 'Fiche d’un logement', largeur=12.5, hauteur=16, cadre=True)

    r.titre('3.3.4', 'Favoris et comparaison')
    r.p('Les favoris (figure {fig:capfavoris}) se comparent de 2 à 4. La comparaison (figure {fig:capcomparer}) '
        'résume les points forts et surligne en vert la meilleure valeur de chaque ligne ; un coût sans transport '
        'connu n’est jamais présenté comme le plus bas.')
    r.figure('capfavoris', CAP + '06-favoris-fr-bureau.png', 'Mes favoris', largeur=13, hauteur=9, cadre=True)
    r.figure('capcomparer', CAP + '07-comparer-fr-bureau.png', 'Comparaison de deux logements', largeur=13.5,
             hauteur=15, cadre=True)

    r.titre('3.3.5', 'Annonces et tableau de bord')
    r.p('La publication se fait en quatre étapes (figure {fig:cappublier}). « Mes annonces » (figure '
        '{fig:capannonces}) donne le nombre de consultations et l’avis sur le prix. Le tableau de bord (figure '
        '{fig:capdash}) réunit les indicateurs, les loyers moyens par quartier, le budget face aux favoris, les '
        'recommandations et l’activité récente.')
    r.figure('cappublier', CAP + '10-publication-fr-bureau.png', 'Publication d’une annonce, première étape',
             largeur=12.5, hauteur=9, cadre=True)
    r.figure('capannonces', CAP + '09-mes-annonces-fr-bureau.png', 'Mes annonces', largeur=13, hauteur=9, cadre=True)
    r.figure('capdash', CAP + '08-tableau-de-bord-fr-bureau.png', 'Tableau de bord', largeur=14.5, hauteur=13,
             cadre=True)

    r.titre('3.3.6', 'Affichage sur téléphone')
    r.p('Sur téléphone, le menu devient une barre d’onglets fixe en bas de l’écran (figure {fig:captel}).')
    r.figures([('captel', CAP + '03-recherche-fr-telephone.png', 'Recherche'),
               ('captel2', CAP + '06-favoris-fr-telephone.png', 'Favoris'),
               ('captel3', CAP + '10-publication-fr-telephone.png', 'Publication')],
              colonnes=3, largeur=4.8, hauteur=13, cadre=True)

    r.titre('3.3.7', 'Arabe et droite à gauche')
    r.p('En arabe, toute la mise en page est inversée grâce aux propriétés CSS logiques ; les chiffres restent '
        'occidentaux (figures {fig:caparabe} et {fig:caparabetel}). L’API ne renvoie que des codes et des '
        'paramètres, que l’interface traduit avec i18next {ref:i18next}.')
    r.figure('caparabe', CAP + '03-recherche-ar-bureau.png', 'Recherche en arabe', largeur=14, hauteur=12, cadre=True)
    r.figure('caparabetel', CAP + '05-fiche-ar-telephone.png', 'Fiche en arabe sur téléphone', largeur=5,
             hauteur=11.5, cadre=True)

    # 3.4 rétrospective
    r.titre('3.4', 'Rétrospective')
    r.p('Le tableau {tab:retro} résume les difficultés et les limites relevées pendant ces sprints, avec la réponse '
        'apportée.')
    r.tableau('retro', 'Rétrospective du module 1', ['Difficulté ou limite', 'Réponse apportée'],
              [['Un propriétaire pouvait écrire les champs de l’estimation.',
                'Droits d’écriture limités colonne par colonne ; l’estimation redevient vide si le logement change.'],
               ['Le statut choisi à l’inscription devait être repris dans le profil.',
                'Le déclencheur handle_new_user l’enregistre.'],
               ['Loyers moyens faussés par les colocations et les quartiers de même nom.',
                'Colocations exclues et quartiers séparés par gouvernorat.'],
               ['Avec l’adresse autorisée par défaut (CORS), le site en ligne ne pouvait pas appeler l’API.',
                'Adresse de Vercel déclarée sur Render et notée dans la documentation de déploiement.'],
               ['Application Google Cloud en mode Test.',
                'Seuls les testeurs déclarés peuvent utiliser Google ; la connexion par e-mail reste ouverte.'],
               ['Photos sans recadrage ni modération.', 'Limite assumée, reportée aux perspectives.'],
               ['Relecture de l’arabe partielle : seuls les termes principaux sont validés.',
                'Relecture complète à faire.']],
              largeurs=[7.2, 8.2], aligne='gg', taille=10.5)

    # 3.5 tests
    r.titre('3.5', 'Tests')
    r.p('L’API est testée avec Vitest et Supertest {ref:vitest}, l’interface avec Vitest et Testing Library. Les deux '
        'suites ont été relancées le 16 décembre 2026 (tableau {tab:tests}).')
    r.tableau('tests', 'Tests du module 1', ['Partie', 'Ce qui est vérifié', 'Résultat'],
              [['API Express', 'Authentification, profil, recherche, fiche, favoris, comparaisons, annonces, photos, '
                               'tableau de bord, droits en base', '217 / 217'],
               ['Interface', 'Fonctions, services, composants, carte, cohérence des trois fichiers de traduction',
                '155 / 155']],
              largeurs=[3.0, 9.9, 2.5], aligne='cgc', premiere_grasse=True)
    r.p('Des essais de bout en bout ont été faits avec un compte de test, en local puis sur le site en ligne : routes '
        'protégées refusées sans jeton, règles CORS, création et suppression d’annonces, et chiffres du tableau de '
        'bord comparés à un calcul indépendant sur la base. Le 15 décembre 2026, un essai sur iPhone 11 Pro (Safari) '
        'a couvert la connexion Google, la recherche et la carte, la fiche, les favoris, la comparaison et la '
        'publication avec photo, en français et en arabe, sans débordement à l’écran.')

    r.conclusion('La plateforme permet de gérer son profil, de chercher, de comprendre et de comparer des logements, '
                 'et de publier une annonce, en trois langues et sur téléphone. Le chapitre suivant présente '
                 'l’intelligence artificielle et l’aide à la décision.')
