# SmartRent

Plateforme web de recommandation et d'aide à la décision pour la location immobilière.
Projet académique, Tunisie, 2026. Couverture : les 24 gouvernorats de Tunisie.

## Fonctionnalités visées
- Recommandation de logements selon le profil, avec explication du score
- Estimation du prix par IA et signalement des prix atypiques (aide à la décision)
- Coût mensuel global : loyer, transport et charges
- Interface en français, arabe et anglais

## Organisation du dépôt
| Dossier | Contenu | État |
|---|---|---|
| `smartrent-frontend/` | Application React + Vite | Raccordement à l’API en cours (profil, recherche, fiche, favoris) |
| `supabase/` | Schéma, règles RLS, fonctions et données de test (SQL) | En place |
| `backend/` | API Express | En place |
| Service IA | Python + FastAPI | À créer |

La base de données, l'authentification et le stockage sont assurés par Supabase.

## Démarrage
L'application a besoin des deux serveurs, chacun dans son terminal :
`npm run dev` dans `backend/`, puis `npm run dev` dans `smartrent-frontend/`.

Voir [smartrent-frontend/README.md](smartrent-frontend/README.md) et [backend/README.md](backend/README.md).
