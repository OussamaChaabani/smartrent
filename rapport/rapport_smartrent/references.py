"""Références bibliographiques. La date « visité le » est celle où chaque lien a réellement été ouvert."""

VU = ' (visité le 16/12/2026).'


def web(titre, url):
    return f'{titre}. URL : {url}{VU}'


REFERENCES = {
    # Plateformes et sources de données
    'tayara': web('Tayara — petites annonces en Tunisie', 'https://www.tayara.tn/'),
    'tecnocasa': web('Tecnocasa Tunisie — annonces immobilières', 'https://www.tecnocasa.tn/'),
    'immobiliere': web('Immobiliere.tn — annonces immobilières en Tunisie', 'https://immobiliere.tn/'),
    'mubawabapp': web('Mubawab Tunisie — fiche de l’application sur l’App Store',
                      'https://apps.apple.com/tn/app/mubawab-tunisie/id1488483823'),
    # Méthodes
    'tdsp': web('Microsoft. __Team Data Science Process__ (dépôt de référence)', 'https://github.com/Azure/Microsoft-TDSP'),
    'moscow': web('ProductPlan. __MoSCoW Prioritization__', 'https://www.productplan.com/glossary/moscow-prioritization/'),
    'uml': web('__Unified Modeling Language (UML) : description et exemples__', 'https://www.uml-diagrams.org/'),
    'plantuml': web('PlantUML — documentation', 'https://plantuml.com/'),
    # Technologies
    'react': web('React — documentation', 'https://react.dev/'),
    'vite': web('Vite — guide', 'https://vite.dev/guide/'),
    'reactrouter': web('React Router — documentation', 'https://reactrouter.com/'),
    'i18next': web('i18next — documentation', 'https://www.i18next.com/'),
    'leaflet': web('Leaflet — bibliothèque de cartes interactives', 'https://leafletjs.com/'),
    'osm': web('OpenStreetMap — droits d’auteur et licence', 'https://www.openstreetmap.org/copyright'),
    'node': web('Node.js — documentation', 'https://nodejs.org/docs/latest/api/'),
    'express': web('Express — documentation', 'https://expressjs.com/'),
    'python': web('Python — documentation', 'https://docs.python.org/3/'),
    'fastapi': web('FastAPI — documentation', 'https://fastapi.tiangolo.com/'),
    'sklearn': web('scikit-learn — méthodes d’ensemble',
                   'https://scikit-learn.org/stable/modules/ensemble.html'),
    'xgboost': web('XGBoost — documentation', 'https://xgboost.readthedocs.io/en/stable/'),
    'supabase': web('Supabase — authentification', 'https://supabase.com/docs/guides/auth'),
    'rls': web('Supabase — Row Level Security',
               'https://supabase.com/docs/guides/database/postgres/row-level-security'),
    'google': web('Supabase — connexion avec Google',
                  'https://supabase.com/docs/guides/auth/social-login/auth-google'),
    'postgres': web('PostgreSQL — documentation', 'https://www.postgresql.org/docs/'),
    'vercel': web('Vercel — documentation', 'https://vercel.com/docs'),
    'render': web('Render — documentation', 'https://render.com/docs'),
    'docker': web('Docker — documentation', 'https://docs.docker.com/'),
    'vitest': web('Vitest — documentation', 'https://vitest.dev/'),
    'pytest': web('pytest — documentation', 'https://docs.pytest.org/en/stable/'),
    'git': web('Git — documentation', 'https://git-scm.com/doc'),
    'vscode': web('Visual Studio Code — documentation', 'https://code.visualstudio.com/docs'),
    # Normes et articles
    'oauth': web('D. Hardt. __The OAuth 2.0 Authorization Framework__, RFC 6749, 2012',
                 'https://datatracker.ietf.org/doc/html/rfc6749'),
    'jwt': web('M. Jones, J. Bradley, N. Sakimura. __JSON Web Token (JWT)__, RFC 7519, 2015',
               'https://datatracker.ietf.org/doc/html/rfc7519'),
    'breiman': 'L. Breiman. « Random Forests ». __Machine Learning__, vol. 45, n° 1, p. 5-32, 2001.',
    'friedman': ('J. H. Friedman. « Greedy Function Approximation: A Gradient Boosting Machine ». '
                 '__The Annals of Statistics__, vol. 29, n° 5, p. 1189-1232, 2001.'),
    'chen': ('T. Chen, C. Guestrin. « XGBoost: A Scalable Tree Boosting System ». '
             '__Proceedings of the 22nd ACM SIGKDD Conference__, 2016.'),
}
