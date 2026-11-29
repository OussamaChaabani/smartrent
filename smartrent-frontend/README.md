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
npm test               # tests unitaires (Vitest)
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
├── components/   mise en page, cartes, badges, filtres, états (chargement, erreur, vide)
├── constants/    options.js (listes communes, alignées sur le schéma Supabase)
├── context/      AuthContext (session, profil, connexion, mot de passe)
├── hooks/        useAsync (chargement, erreur, nouvel essai)
├── lib/          supabase.js, authErrors.js, format.js, listing.js, validation.js, redirect.js
├── services/     accès aux données (fictives pour l'instant, API Express en phase 4)
├── styles/       tokens.css (variables), base.css (classes communes « ui- »)
├── data/         listings.js (données fictives, lues par services/ uniquement)
├── App.jsx       routes
└── main.jsx
```

## Tester les états d'affichage (développement seulement)
Ajouter `?etat=chargement`, `?etat=erreur` ou `?etat=vide` à l'adresse de la recherche, d'une fiche
logement, des favoris ou de la comparaison. Ce paramètre n'existe pas dans la version de production.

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
