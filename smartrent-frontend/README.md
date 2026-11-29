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
├── pages/        Home, Login, Profil, Recherche, Detail, Comparer,
│                 Favoris, Dashboard, MesAnnonces  (+ un .css par page)
├── components/   Navbar, ListingCard, ProtectedRoute
├── context/      AuthContext (session, profil, connexion, déconnexion)
├── lib/          supabase.js (client Supabase)
├── data/         listings.js (données fictives)
├── App.jsx       routes
└── main.jsx
```

## Routes
| Route | Accès actuel |
|---|---|
| `/`, `/login`, `/recherche`, `/logement/:id`, `/comparer` | Public |
| `/profil`, `/favoris`, `/dashboard`, `/mes-annonces` | Connexion requise |

## État actuel
- Fonctionnel : navigation, inscription, connexion, déconnexion, tri dans la recherche.
- Fictif : annonces, scores, prix, favoris, comparaison, dashboard. Le profil n'est pas encore enregistré.
