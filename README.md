# SmartRent

Plateforme web de recommandation et d'aide à la décision pour la location immobilière.
Projet académique, Tunisie, 2026. Zone pilote : Grand Tunis ; les annonces peuvent couvrir toute la Tunisie.

## Fonctionnalités visées
- Recommandation de logements selon le profil, avec explication du score
- Estimation du prix par IA et signalement des prix atypiques (aide à la décision)
- Coût mensuel global : loyer, transport et charges
- Interface en français, arabe et anglais

## Organisation du dépôt
| Dossier | Contenu | État |
|---|---|---|
| `smartrent-frontend/` | Application React + Vite | En cours (données fictives) |
| `supabase/` | Schéma, règles RLS, fonctions et données de test (SQL) | En place |
| `backend/` | API Express | En place (données non encore utilisées par le frontend) |
| Service IA | Python + FastAPI | À créer |

La base de données, l'authentification et le stockage sont assurés par Supabase.

## Démarrage
Voir [smartrent-frontend/README.md](smartrent-frontend/README.md) et [backend/README.md](backend/README.md).
