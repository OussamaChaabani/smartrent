# SmartRent – API

API REST en Node.js et Express. Elle s'appuie sur Supabase pour la base de données et l'authentification.

## Prérequis
- Node.js 22 ou plus récent
- Les scripts SQL exécutés dans Supabase, dans l'ordre : `supabase/schema.sql`, `supabase/functions.sql`, `supabase/phase3.sql`

## Installation
```bash
cd backend
npm install
cp .env.example .env   # puis remplir .env
```

## Commandes
| Commande | Rôle |
|---|---|
| `npm run dev` | Lance l'API et la relance à chaque modification |
| `npm start` | Lance l'API |
| `npm test` | Tests automatiques, sans connexion à Supabase |
| `npm run essai` | Vérifie l'API et les protections de la base avec le compte de test de `.env` |

## Organisation
```
src/
├── routes/        adresses
├── controllers/   requête et réponse
├── services/      règles de l'application
├── data/          accès à Supabase
├── middlewares/   authentification, validation, erreurs
├── schemas/       contrôle des données reçues
├── constants/     valeurs alignées sur la base
├── config/        variables d'environnement
├── app.js         assemblage (utilisé aussi par les tests)
└── server.js      démarrage
```

## Authentification
Toutes les routes, sauf `/api/health`, exigent l'en-tête `Authorization: Bearer <jeton Supabase>`.
Les requêtes à la base sont faites au nom de la personne connectée : les règles RLS s'appliquent.

## Routes
| Méthode | Adresse | Rôle |
|---|---|---|
| GET | `/api/health` | État du serveur |
| GET | `/api/profile` | Profil de la personne connectée |
| PATCH | `/api/profile` | Modification d'une ou plusieurs préférences |

Les erreurs ont la forme `{ "error": { "code", "message", "details" } }`.
