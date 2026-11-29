# SmartRent – Frontend (React + Vite)

## Prérequis
- Node.js 18 ou plus récent
- Un projet Supabase

## Lancer le projet
```bash
npm install
cp .env.example .env   # puis renseigner les deux variables
npm run dev            # http://localhost:5173
npm run build          # version de production dans dist/
npm run preview        # tester la version de production
```
Redémarrer `npm run dev` après toute modification de `.env`.

## Variables d'environnement
| Variable | Rôle |
|---|---|
| `VITE_SUPABASE_URL` | Adresse du projet Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clé publique (jamais la clé secrète) |

## Structure
```
src/
├── pages/        Home, Login, NouveauMotDePasse, Profil, Recherche, Detail,
│                 Comparer, Favoris, Dashboard, MesAnnonces, NotFound  (+ un .css par page)
├── components/   Navbar, ListingCard, ProtectedRoute, SplashScreen, Logo
├── context/      AuthContext (session, profil, connexion, mot de passe)
├── lib/          supabase.js (client Supabase), authErrors.js (messages d'erreur)
├── data/         listings.js (données fictives)
├── App.jsx       routes
└── main.jsx
```

## Routes
| Route | Accès |
|---|---|
| `/login`, `/nouveau-mot-de-passe` | Public |
| `/`, `/recherche`, `/logement/:id`, `/comparer`, `/profil`, `/favoris`, `/dashboard`, `/mes-annonces` | Connexion requise |

Toute autre adresse affiche la page 404 (après connexion).
La protection côté React ne concerne que la navigation : les données sont protégées par les règles RLS de Supabase.

## Réglage Supabase
Dans *Authentication → URL Configuration → Redirect URLs*, ajouter
`http://localhost:5173/nouveau-mot-de-passe` (et l'adresse équivalente en production).

## État actuel
- Fonctionnel : navigation, inscription, connexion, déconnexion, mot de passe oublié, tri dans la recherche.
- Fictif : annonces, scores, prix, favoris, comparaison, dashboard. Le profil n'est pas encore enregistré.
