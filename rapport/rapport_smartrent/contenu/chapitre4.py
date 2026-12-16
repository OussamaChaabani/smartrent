"""Chapitre 4 : module 2, intelligence artificielle et aide à la décision."""

FIG = '../../ai-service/rapport/figures/'
MOD = '../../ai-service/rapport/figures_modeles/'
CAP = 'images/captures/'


def ecrire(r):
    r.chapitre(4, 'Module 2 : intelligence artificielle et aide à la décision')
    r.introduction('Ce chapitre présente le modèle d’estimation du loyer, mené selon les étapes de la démarche TDSP '
                   '{ref:tdsp} : compréhension du besoin, données, modélisation, déploiement et acceptation. Il '
                   'décrit ensuite le score de compatibilité et le coût mensuel global.')

    # 4.1
    r.titre('4.1', 'Compréhension du besoin métier')
    r.p('La personne qui cherche un logement ne sait pas toujours si un loyer est cohérent avec le marché. Le module '
        'doit estimer un loyer mensuel à partir des caractéristiques d’une annonce, proposer une fourchette, signaler '
        'un écart important et, quand les données ne suffisent pas, dire qu’aucune estimation n’est disponible. Le '
        'résultat est une **aide à la décision** : il n’accuse jamais un annonceur. C’est un problème de régression, '
        'évalué par l’erreur absolue moyenne (MAE), la racine de l’erreur quadratique moyenne (RMSE) et le '
        'coefficient de détermination R².')

    # 4.2
    r.titre('4.2', 'Acquisition et compréhension des données')
    r.titre('4.2.1', 'Sources et collecte')
    r.p('Les données viennent de trois sites d’annonces et d’un formulaire en ligne (tableau {tab:sources}). Le '
        'formulaire a reçu 120 réponses les 29 et 30 novembre 2026.')
    r.tableau('sources', 'Sources des données', ['Source', 'Nature du loyer', 'Lignes lues'],
              [['Tecnocasa {ref:tecnocasa}', 'Demandé (annonce)', '540'],
               ['immobiliere.tn {ref:immobiliere}', 'Demandé (annonce)', '448'],
               ['Tayara {ref:tayara}', 'Demandé (annonce)', '476'],
               ['Formulaire', 'Payé (réponse directe)', '120'],
               ['**Total**', '', '**1 584**']],
              largeurs=[6.0, 5.4, 4.0], aligne='gcc')
    r.p('La collecte a suivi des règles strictes, pour un usage académique sans republication :')
    r.puces([
        'seuls des champs factuels sont enregistrés : jamais de nom, de téléphone, d’e-mail, d’adresse exacte, de '
        'description ni de photo ;',
        'une requête à la fois, au moins 4 secondes entre deux, et arrêt immédiat au premier refus ou CAPTCHA ;',
        'les sites dont les règles interdisent l’extraction ont été écartés ;',
        'une autorisation a été demandée à Tayara et à Tecnocasa ; en cas de refus, leurs données sont supprimées.',
    ])

    r.titre('4.2.2', 'Exploration')
    r.p('Les loyers se concentrent sur le littoral (figure {fig:effectifs}). La médiane est de 1 200 DT, avec 80 % '
        'des loyers entre 550 et 3 000 DT (figure {fig:distribution}).')
    r.figure('effectifs', FIG + 'effectifs_gouvernorats.png', 'Effectifs par gouvernorat', largeur=13, hauteur=9)
    r.figure('distribution', FIG + 'distribution_loyers.png', 'Distribution des loyers', largeur=13, hauteur=8)
    r.p('Les champs sont très inégalement remplis : la surface est renseignée par 98 % des annonces de Tecnocasa mais '
        'par 19 % des réponses au formulaire. Un champ vide ne veut donc pas dire « non ». À Monastir, les loyers '
        'payés sont nettement plus bas que les prix demandés (figure {fig:monastir}), sans qu’on puisse affirmer que '
        'les deux groupes décrivent les mêmes logements.')
    r.figure('monastir', FIG + 'monastir_paye_demande.png', 'Loyers payés et prix demandés à Monastir', largeur=12,
             hauteur=8)

    # 4.3
    r.titre('4.3', 'Préparation des données')
    r.p('Les doublons entre sites sont d’abord retirés, puis le formulaire est ajouté. Les règles du tableau '
        '{tab:nettoyage} sont ensuite appliquées, sans inventer de valeur ni recalculer un loyer.')
    r.tableau('nettoyage', 'Règles de nettoyage', ['Cas', 'Traitement'],
              [['Gouvernorat inconnu', 'Ligne écartée (12).'],
               ['Colocation ou foyer', 'Ligne écartée (43) : le loyer désigne une part ou le logement.'],
               ['Loyer de 2024 ou avant', 'Ligne écartée (9).'],
               ['Loyer au m² hors bornes', 'Ligne écartée (5).'],
               ['Part par personne probable', 'Ligne écartée (2).'],
               ['Surface aberrante, studio à plusieurs pièces', 'Valeur vidée, ligne conservée.'],
               ['Écritures différentes d’un quartier', 'Réunies ; les quartiers de moins de 10 lignes deviennent '
                                                       '« Autre ».']],
              largeurs=[6.4, 9.0], aligne='gg', taille=10.5)
    r.p('Le jeu retenu compte **1 513 loyers** : 1 416 prix demandés et 97 loyers payés. Dix gouvernorats '
        'atteignent 30 lignes et six n’en ont aucune.')

    # 4.4
    r.titre('4.4', 'Modélisation')
    r.titre('4.4.1', 'Variables et modèles')
    r.p('Les variables sont le gouvernorat, le quartier, le type, le nombre de pièces, la surface, l’étage, le '
        'meublé, les équipements et la nature du prix (demandé ou payé). Quatre modèles sont comparés à deux '
        'références simples fondées sur des médianes : la régression linéaire, la forêt aléatoire {ref:breiman}, le '
        'Gradient Boosting {ref:friedman} avec scikit-learn {ref:sklearn}, et XGBoost {ref:chen,xgboost}.')
    r.p('La comparaison utilise une validation croisée (5 plis, 3 répétitions) sur 1 211 lignes. Les lignes de même '
        'profil restent du même côté pour éviter les fuites, et 302 lignes sont mises de côté jusqu’à la fin.')

    r.titre('4.4.2', 'Résultats')
    r.tableau('modeles', 'Comparaison des modèles en validation croisée',
              ['Modèle', 'MAE (DT)', 'RMSE (DT)', 'R²', 'Erreur médiane'],
              [['Médiane par gouvernorat', '617', '1 080', '0,22', '30 %'],
               ['Médiane au m² par quartier', '530', '924', '0,43', '26 %'],
               ['Régression linéaire', '430', '789', '0,59', '21 %'],
               ['Random Forest', '440', '810', '0,56', '21 %'],
               ['**Gradient Boosting**', '**424**', '**762**', '**0,61**', '**20 %**'],
               ['XGBoost', '420', '753', '0,62', '20 %']],
              largeurs=[6.2, 2.2, 2.4, 1.8, 2.8], aligne='gcccc')
    r.figure('mae', MOD + 'comparaison_mae.png', 'Erreur absolue moyenne par modèle', largeur=13, hauteur=8)
    r.p('XGBoost est légèrement meilleur (420 DT contre 424), mais l’écart reste inférieur à une erreur type (8 DT). '
        '**Gradient Boosting est retenu** par la règle de parcimonie, et parce que scikit-learn suffit au '
        'déploiement. Sur les 302 lignes de test, il obtient une MAE de 383 DT, une RMSE de 699 DT, un R² de 0,67 et '
        'une erreur médiane de 19 % (figure {fig:test}).')
    r.figure('test', MOD + 'test_estimations.png', 'Loyers réels et estimés sur le jeu de test', largeur=11,
             hauteur=10)
    r.p('La localisation est la variable la plus influente, devant la surface et le nombre de pièces (figure '
        '{fig:influence}). Une influence mesurée n’est pas une cause.')
    r.figure('influence', MOD + 'influence.png', 'Influence des variables', largeur=13, hauteur=8.5)

    # 4.5
    r.titre('4.5', 'Validation')
    r.titre('4.5.1', 'Couverture et fourchette')
    r.p('Une estimation n’est proposée qu’avec au moins 30 lignes et une erreur médiane d’au plus 30 % : **10 '
        'gouvernorats sur 24** (figure {fig:erreur}). La fourchette conseillée va de −19 % à +22 % autour de '
        'l’estimation ; elle contient 54 % des loyers du test.')
    r.figure('erreur', MOD + 'erreur_gouvernorats.png', 'Erreur par gouvernorat', largeur=13, hauteur=8.5)

    r.titre('4.5.2', 'Prix atypiques')
    r.p('Les loyers s’écartent davantage vers le haut : les seuils sont donc asymétriques (tableau {tab:drapeaux}).')
    r.tableau('drapeaux', 'Drapeaux de prix', ['Drapeau', 'Condition', 'Part des annonces'],
              [['Bonne affaire', 'Loyer sous la fourchette', '16 %'],
               ['Prix cohérent', 'Cas général', '65 %'],
               ['Au-dessus de l’estimation', 'Plus de +50 %', '11 %'],
               ['En dessous de l’estimation', 'Plus de −35 %', '9 %']],
              largeurs=[5.4, 6.2, 3.8], aligne='ggc')
    r.p('Les parts portent sur les prix demandés et sont arrondies. À titre de comparaison, Isolation Forest réglé '
        'sur la même proportion signale 228 annonces contre 229 pour les seuils, dont 101 en commun. Il repère des '
        'profils rares et non des écarts au prix attendu : il n’est pas utilisé.')

    r.titre('4.5.3', 'Limites du modèle')
    r.puces([
        'les annonces donnent des prix demandés ; les loyers payés viennent surtout de Monastir ;',
        'l’état et le standing du logement ne sont pas connus, et les agences pèsent vers le haut de gamme ;',
        'le quartier pèse beaucoup : à Tunis, un 80 m² de 3 pièces, meublé avec parking, est estimé à 1 339 DT sans '
        'quartier et à 2 128 DT au Lac 1 ;',
        'les données datent de 2025 et 2026 : le modèle devra être réentraîné.',
    ])

    # 4.6
    r.titre('4.6', 'Déploiement')
    r.p('Le modèle est servi par un service FastAPI {ref:fastapi} à deux routes : ``/health`` et ``/predict``, cette '
        'dernière protégée par une clé partagée. Seul Express l’appelle, à la création ou à la modification d’une '
        'annonce ; le résultat est stocké et la recherche ne rappelle jamais le modèle (figure {fig:seqestim}). Le '
        'service refuse de démarrer avec un modèle entraîné par une autre version de scikit-learn. Il est déployé sur '
        'Render dans le même conteneur que l’API.'.replace('``', ''))
    r.figure('seqestim', 'images/diagrammes/seq_estimation.png',
             'Diagramme de séquence de l’estimation d’une annonce', largeur=15.8, hauteur=12)

    # 4.7
    r.titre('4.7', 'Acceptation')
    r.p('Des essais de bout en bout ont vérifié la création et la modification d’une annonce, une colocation, un '
        'gouvernorat non couvert, une annonce sans équipement et le service IA arrêté. La figure {fig:blocprix} '
        'montre le résultat présenté à l’utilisateur, sur une annonce de test gardée loin de son estimation.')
    r.figure('blocprix', CAP + 'bloc-prix.png', 'Analyse du prix dans la fiche d’un logement', largeur=11,
             hauteur=8, cadre=True)

    # 4.8
    r.titre('4.8', 'Score de compatibilité')
    r.p('Le score est calculé dans Express, et non dans le service IA. Chaque critère est noté de 0 à 100 (tableau '
        '{tab:criteres}), puis le score est la moyenne des notes pondérée par les poids du profil.')
    r.tableau('criteres', 'Critères du score', ['Critère', 'Note', 'Poids par défaut'],
              [['Budget', '100 si le loyer tient dans le budget ; 0 à 150 % du budget.', '9'],
               ['Distance', 'De 100 à 70 jusqu’à la distance maximale ; 0 au double.', '8'],
               ['Surface', '100 à partir de la surface minimale ; 0 à la moitié.', '5'],
               ['Équipements', 'Part des souhaits satisfaits.', '4'],
               ['Prix', '100 moins 2 points par pour cent au-dessus de l’estimation ; 70 si plus de 35 % en dessous.',
                '6']],
              largeurs=[3.0, 9.8, 2.6], aligne='ggc', taille=10.5, premiere_grasse=True)
    r.p('Un critère sans information est ignoré et l’écran dit pourquoi. Si la distance ou la surface vaut 0, le '
        'score est plafonné à 40 : un bon prix ne rattrape pas un logement qui ne convient pas. Dans l’exemple de la '
        'figure {fig:blocscore}, le score est (9 × 100 + 8 × 83 + 5 × 3 + 6 × 70) / 28, soit 71 %.')
    r.figure('blocscore', CAP + 'bloc-score.png', 'Explication du score', largeur=11, hauteur=7, cadre=True)

    # 4.9
    r.titre('4.9', 'Coût mensuel global')
    r.p('Le loyer seul ne suffit pas à comparer. Le coût global additionne le loyer, le transport et les charges '
        '(tableau {tab:cout}). L’annonce de l’exemple précédent coûte ainsi 480 + 58 + 40 = 578 DT par mois.')
    r.tableau('cout', 'Composantes du coût mensuel global', ['Composante', 'Règle'],
              [['Loyer', 'Celui de l’annonce.'],
               ['Transport', 'Nul sous 500 m ; sinon 10 DT + 7 DT par km à vol d’oiseau, au plus 120 DT.'],
               ['Charges', 'Celles de l’annonce, sinon 40 DT.']],
              largeurs=[3.4, 12.0], aligne='gg', premiere_grasse=True)

    # 4.10
    r.titre('4.10', 'Rétrospective')
    r.tableau('retroia', 'Rétrospective du module 2', ['Difficulté ou limite', 'Réponse apportée'],
              [['Peu de données dans la plupart des gouvernorats.', 'Estimation déclarée non disponible.'],
               ['Sans équipement coché, l’estimation est nettement plus basse.',
                'Invitation à cocher les équipements ; aucun « au-dessus de l’estimation » sans équipement.'],
               ['Un quartier rare ou absent donne une estimation moins précise.',
                'Message dans la fiche et invitation à préciser le quartier.'],
               ['Prix demandés et loyers payés diffèrent.', 'La nature du prix est une variable du modèle.'],
               ['Loyers inventés des annonces de démonstration, loin des estimations.',
                'Ramenés à ±10 % de l’estimation, sauf trois gardés pour montrer les drapeaux. L’application n’est '
                'donc pas validée sur des annonces réelles d’utilisateurs.']],
              largeurs=[7.2, 8.2], aligne='gg', taille=10.5)

    # 4.11
    r.titre('4.11', 'Tests')
    r.p('La collecte, la préparation, les modèles et le service sont testés avec pytest {ref:pytest} : **369 tests '
        'réussis** le 16 décembre 2026, sans accès au réseau pour la collecte. Le score, le coût global et '
        'l’intégration de l’estimation font partie des 217 tests de l’API.')

    r.conclusion('Le Gradient Boosting estime le loyer avec une erreur médiane de 19 % sur le test, dans dix '
                 'gouvernorats. L’application montre une fourchette, explique le score et le coût, et dit quand elle '
                 'ne sait pas.')
