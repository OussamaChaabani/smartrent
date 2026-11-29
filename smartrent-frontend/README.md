# SmartRent – Frontend (React + Vite)

## Prérequis
- Node.js 18 ou plus récent
- Un projet Supabase
- L’API lancée dans un autre terminal (`npm run dev` dans `../backend`, voir son README)

## Lancer le projet
```bash
npm install
cp .env.example .env   # puis renseigner les variables Supabase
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
| `VITE_API_URL` | Facultative : adresse de l’API, `http://localhost:3001/api` par défaut |

Le port 5173 est fixe, car l’API n’autorise que cette adresse (`CORS_ORIGIN` du backend).

## Structure
```
src/
├── pages/        Home, Login, NouveauMotDePasse, Profil, Recherche, Detail,
│                 Comparer, Favoris, Dashboard, MesAnnonces, NotFound  (+ un .css par page)
├── components/   mise en page, cartes, badges, filtres, états (chargement, erreur, vide)
├── constants/    options.js (listes communes, alignées sur le schéma Supabase)
├── context/      AuthContext (session, profil, connexion, mot de passe)
├── hooks/        useAsync (chargement, erreur, nouvel essai)
├── lib/          api.js et apiClient.js (appels à l’API), supabase.js, authErrors.js, format.js, listing.js, validation.js, redirect.js
├── services/     accès aux données (API : profil, lieux, annonces et favoris ; le reste est encore fictif)
├── styles/       tokens.css (variables), base.css (classes communes « ui- »)
├── data/         données fictives, lues par services/ uniquement
├── App.jsx       routes
└── main.jsx
```

## Tester les états d'affichage (développement seulement)
Ajouter `?etat=chargement` ou `?etat=erreur` à l'adresse d'une page qui affiche des données (sauf la
connexion). `?etat=vide` ne concerne que les pages encore fictives (comparaison, dashboard, mes annonces).
Ce paramètre n'existe pas dans la version de production.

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
- Réel, par l’API : profil, accueil, recherche, fiche d’un logement (score, coût global) et favoris.
- Fictif : comparaison, dashboard et « mes annonces ».
