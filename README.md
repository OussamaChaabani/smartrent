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
| `smartrent-frontend/` | Application React + Vite | Raccordé à l’API |
| `supabase/` | Schéma, règles RLS, fonctions et données de test (SQL) | En place |
| `backend/` | API Express | En place |
| `ai-service/` | Données, modèle et service FastAPI d'estimation (Python) | Service en place, intégration à Express en 5D |

La base de données, l'authentification et le stockage sont assurés par Supabase.

## Démarrage
L'application a besoin des deux serveurs, chacun dans son terminal :
`npm run dev` dans `backend/`, puis `npm run dev` dans `smartrent-frontend/`.

Déploiement (Vercel, Render, conteneur unique Express + IA) : voir [DEPLOIEMENT.md](DEPLOIEMENT.md).
En ligne : frontend https://smartrent-6lhe.vercel.app · API https://smartrent-api-txyh.onrender.com/api/health

Voir [smartrent-frontend/README.md](smartrent-frontend/README.md) et [backend/README.md](backend/README.md).
