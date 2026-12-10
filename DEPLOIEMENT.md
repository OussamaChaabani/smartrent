# Déploiement de SmartRent

| Élément | Hébergeur | Fichier |
|---|---|---|
| Frontend (React + Vite) | Vercel | `smartrent-frontend/vercel.json` |
| API Express + service IA (un seul conteneur) | Render (offre gratuite) | `Dockerfile`, `deploy/start.sh`, `render.yaml` |
| Base, authentification, photos | Supabase | `supabase/*.sql` |

Secours : Azure for Students, avec le même conteneur (`Dockerfile`).

## Adresses en production
- Frontend : https://smartrent-6lhe.vercel.app
- API : https://smartrent-api-txyh.onrender.com (contrôle : `/api/health` → `{"status":"ok","ai":"ok"}`)
- Supabase (Authentication → URL Configuration) : Site URL `https://smartrent-6lhe.vercel.app`, Redirect URLs `https://smartrent-6lhe.vercel.app/**`.

## Conteneur
- Le service IA écoute sur `127.0.0.1:8000` à l'intérieur du conteneur et n'est jamais exposé ; seul Express (port `PORT`, fourni par Render) l'est.
- `deploy/start.sh` lance le service IA (relancé s'il s'arrête) puis Express. Un service IA arrêté n'empêche pas d'utiliser l'application : les annonces sont enregistrées sans estimation.
- `GET /api/health` répond toujours 200 : `{ "status": "ok", "ai": "ok" | "injoignable" | "non_configuree" }`. Il sert de contrôle à Render et d'appel de réveil.
- Le modèle (`ai-service/models/modele_prix.joblib` et `.json`) est versionné : fichier dérivé, sans donnée brute. `requirements-api.txt` fixe la version de scikit-learn (1.9.1) ; après un nouvel entraînement avec une autre version, mettre ce fichier à jour (le service refuse un modèle d'une autre version).
- L'image n'embarque ni les données (`ai-service/data`), ni les scrapers, ni le frontend.

## Variables d'environnement
Saisies dans les tableaux de bord, jamais dans Git.

| Où | Variable | Valeur |
|---|---|---|
| Render | `SUPABASE_URL` | adresse du projet (`https://….supabase.co`) |
| Render | `SUPABASE_PUBLISHABLE_KEY` | clé publique `sb_publishable_…` |
| Render | `SUPABASE_SECRET_KEY` | clé secrète `sb_secret_…` (seul endroit où elle est utilisée) |
| Render | `CORS_ORIGIN` | adresse du frontend Vercel, sans `/` final |
| Render | `AI_SERVICE_KEY` | générée par Render (`render.yaml`), à ne pas recopier |
| Render | `AI_SERVICE_URL` | `http://127.0.0.1:8000` (déjà dans `render.yaml`) |
| Vercel | `VITE_SUPABASE_URL` | la même adresse |
| Vercel | `VITE_SUPABASE_PUBLISHABLE_KEY` | la même clé publique |
| Vercel | `VITE_API_URL` | `https://<service-render>.onrender.com/api` |

**Piège `CORS_ORIGIN`** : sa valeur par défaut est `http://localhost:5173`. Si elle reste ainsi sur Render, le site Vercel s'affiche mais
toutes les requêtes vers l'API sont bloquées par le navigateur (erreur CORS) alors que `/api/health` répond. Elle doit valoir exactement
l'adresse du frontend (`https://smartrent-6lhe.vercel.app`, sans `/` final) ; après un changement, Render redémarre le service.
Deux projets Vercel ne doivent pas coexister pour le même dépôt : une autre adresse serait refusée par CORS.

`TEST_EMAIL` et `TEST_PASSWORD` ne servent qu'à `npm run essai` en local.
Les variables `VITE_…` sont lues au moment du build : après un changement, redéployer le frontend.

## Supabase (Authentication → URL Configuration)
- Site URL : l'adresse du frontend Vercel.
- Redirect URLs : `https://<frontend>/**` (le lien « mot de passe oublié » mène à `/nouveau-mot-de-passe`).
- L'envoi d'e-mails intégré de Supabase est très limité : vérifier l'inscription et la réinitialisation avant la démonstration.
- Un projet gratuit est mis en pause après environ 7 jours sans activité : le visiter avant la soutenance.

## Réveil avant la soutenance
L'offre gratuite de Render endort le service après un moment d'inactivité ; le premier appel peut prendre 30 à 60 secondes.
10 minutes avant la démonstration : ouvrir `https://<service-render>.onrender.com/api/health` jusqu'à obtenir `{"status":"ok","ai":"ok"}`.

## Après le déploiement
- Recalcul des estimations (shell Render, onglet « Shell ») : `cd /app/backend && node scripts/recalcul.js`.
- Vérifier : connexion, recherche et carte, création d'une annonce avec estimation, mot de passe oublié.
- Les annonces `seed` ont des loyers inventés : des écarts étonnants (par exemple −41 % à Skanes) sont normaux en démonstration.
