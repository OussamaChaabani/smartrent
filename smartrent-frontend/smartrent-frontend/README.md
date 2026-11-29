# SmartRent – Frontend (React + Vite)

## Lancer le projet
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # version de production dans dist/
```

## Structure
```
src/
├── pages/        Home, Login, Profil, Recherche, Detail, Comparer,
│                 Favoris, Dashboard, MesAnnonces  (+ un .css par page)
├── components/   Navbar, ListingCard
├── data/         listings.js  (données d'exemple)
├── App.jsx       routes
└── main.jsx
```

## Routes
`/` · `/login` · `/profil` · `/recherche` · `/logement/:id` · `/comparer` · `/favoris` · `/dashboard` · `/mes-annonces`

## Prochaines étapes
- Remplacer `data/listings.js` par des appels à l'API Express (`src/lib/api.js`).
- Brancher l'authentification Supabase (Login / Navbar).
- Extraire d'autres composants réutilisables (ScoreBadge, FilterSidebar, FavoriteCard…).
- Ajouter la vraie carte (Leaflet + OpenStreetMap) dans Recherche et Detail.
