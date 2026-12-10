# SmartRent – API

API REST en Node.js et Express. Elle s'appuie sur Supabase pour la base de données et l'authentification.

## Prérequis
- Node.js 22 ou plus récent
- Les scripts SQL exécutés dans Supabase, dans l'ordre : `supabase/schema.sql`, `supabase/functions.sql`, `supabase/phase3.sql`, `supabase/phase3c.sql`, `supabase/phase4.sql` ; `supabase/seed_regions.sql` ajoute des annonces de test hors Grand Tunis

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
| `npm run recalcul` | Recalcule l'estimation de toutes les annonces (service IA lancé, clés dans `.env`) |

## Organisation
```
src/
├── routes/        adresses
├── controllers/   requête et réponse
├── services/      règles de l'application
├── data/          accès à Supabase
├── domain/        distance, coût global, score (calculs sans accès extérieur)
├── middlewares/   authentification, validation, erreurs
├── schemas/       contrôle des données reçues
├── constants/     lieux, régions et valeurs alignées sur la base
├── config/        variables d'environnement, tarifs et réglages du score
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
| GET | `/api/places` | Régions de recherche et lieux de référence |
| GET | `/api/listings` | Recherche d'annonces actives, avec score et coût global |
| GET | `/api/listings/:id` | Fiche d'une annonce ; enregistre la consultation |
| GET | `/api/listings/compare?ids=a,b,c` | Comparaison de 2 à 4 annonces, avec les points forts (un coût sans transport n’est pas classé) |
| POST | `/api/listings` | Publication d'une annonce (brouillon par défaut) |
| PATCH | `/api/listings/:id` | Modification de sa propre annonce |
| DELETE | `/api/listings/:id` | Suppression de sa propre annonce |
| GET | `/api/me/listings` | Ses annonces, avec leur nombre de consultations |
| GET | `/api/favorites` | Annonces en favori, de la plus récente à la plus ancienne |
| PUT | `/api/favorites/:id` | Ajout d'un favori |
| DELETE | `/api/favorites/:id` | Retrait d'un favori |
| GET | `/api/comparisons` | 20 dernières comparaisons enregistrées et leur nombre total |
| POST | `/api/comparisons` | Enregistrement d'une comparaison : `{ "listing_ids": [...] }` |
| GET | `/api/dashboard` | Chiffres, loyers moyens, budget, recommandations et activité |

### Paramètres de `/api/listings`
| Paramètre | Valeurs |
|---|---|
| `region` | `Toute la Tunisie`, `Grand Tunis` ou un gouvernorat ; par défaut celle du profil |
| `price_max`, `surface_min`, `distance_max_km` | nombres |
| `over_budget` | `show` : affiche aussi les annonces au-dessus du budget du profil (masquées par défaut, leur nombre est dans `hidden_over_budget`) ; un `price_max` choisi remplace le budget |
| `bedrooms` | `1`, `2` ou `3` (3 et plus) |
| `furnished` | `oui`, `non`, `peu_importe` |
| `parking`, `near_transport`, `air_conditioning`, `heating`, `elevator`, `garden` | `true` ou `false` |
| `sort` | `score` (défaut), `price`, `distance`, `total` |
| `page`, `limit` | page 1, 20 résultats par défaut, 50 au plus |

Seuls les paramètres fournis excluent des annonces. Sans lieu d'étude ou de travail dans le profil,
le filtre de distance est ignoré et la réponse contient `"warnings": ["location_missing"]`.
La recherche examine au plus 1000 annonces.

### Annonce envoyée à `POST` et `PATCH`
- Obligatoires à la création : `title` (3 à 120 caractères), `region` (un gouvernorat), `price`.
- Facultatifs : `property_type`, `district`, `address`, `surface`, `rooms`, `bedrooms`, `floor`, `furnished`,
  les six équipements, `description`, `lat` et `lng` (ensemble), `transport_cost_est`, `charges_est`.
- `status` : `draft` (défaut) ou `active` à la création ; `archived` possible ensuite.
- Une annonce `active` doit avoir une surface. Sans `bedrooms`, la valeur de `rooms` est reprise.
- Le prix estimé, l'écart, le drapeau et la source ne sont pas modifiables. Les photos arrivent en phase 6.

### Réponses
Les annonces renvoyées par la recherche, la fiche, la comparaison, les favoris et le tableau de bord contiennent
les colonnes de la base (sans le propriétaire) et : `distance_km`, `transport_cost_est`, `charges_est`,
`total_cost`, `compatibility`, `is_favorite`, `is_owner`, `position_precision`, `published_days_ago`.

## Estimation du loyer (phase 5D)
À la création et à la modification d'une annonce, Express appelle le service IA (`AI_SERVICE_URL`, clé `AI_SERVICE_KEY`)
puis enregistre le résultat avec la clé secrète Supabase (`SUPABASE_SECRET_KEY`, seul endroit où elle est utilisée).
Colonnes : `estimated_price`, `estimate_low`, `estimate_high`, `price_gap_pct`, `price_flag`, `estimate_status`
(`ok`, `ok_quartier_peu_represente` quand le quartier saisi n'est pas connu du modèle, ou la raison d'une estimation non disponible), `estimated_at` (`supabase/phase5.sql`).
Sans les deux clés, l'estimation est désactivée ; si le service IA est arrêté, l'annonce est quand même enregistrée.

## Textes : codes et paramètres (phase 7)
L'API ne renvoie aucune phrase destinée à l'écran ; le frontend traduit (fr, en, ar) d'après :
- les erreurs : `error.code` (`unauthorized`, `listing_not_found`, `invalid_request`, etc.) ; `error.message` n'est qu'un repli en français ;
- les détails de validation : `details[] = { field, code, params }` (code Zod, ou `coordinates_together`, `ids_distinct`, `no_change`) ;
- le score : `details[] = { key, score, level, code, params }` (équipements : `params.met` et `params.missing` sont des codes comme `parking` ou `furnished`) ;
- la comparaison : `summary` est une liste `{ key, name, value }` ;
- l'activité du dashboard : `{ type, date, name?, count?, size? }`.

## Calculs
- **Score** (`src/domain/score.js`, réglages dans `src/config/scoring.js`) : moyenne pondérée par les poids du profil
  de cinq critères sur 100. Un critère sans donnée est ignoré et listé dans `ignored`.
  - Budget : 100 jusqu'au budget, puis baisse jusqu'à 0 à +50 %.
  - Distance : de 100 (sur place) à 70 (distance maximale), puis 0 au double.
  - Surface : 100 à partir du minimum, puis baisse jusqu'à 0 à la moitié.
  - Équipements : part des souhaits satisfaits (équipements, ameublement, pièces).
  - Prix : 100 jusqu'à l'estimation, 70 en dessous de −30 % (à vérifier), 40 à +30 %, 0 à +50 %. C'est une aide à la décision.
- **Coût global** (`src/domain/cost.js`, tarifs dans `src/config/costs.js`) : loyer + transport + charges.
  Le transport est estimé selon la distance au lieu du profil ; sans distance, la valeur de l'annonce est utilisée.
- **Distances** : à vol d'oiseau. Une annonce sans coordonnées prend celles de son quartier
  (`src/constants/places.js`, positions approximatives).

Les erreurs ont la forme `{ "error": { "code", "message", "details" } }`.

## Photos des annonces (phase 6C)
Les fichiers vont directement du navigateur au bucket Supabase `listing-photos` (JPEG, PNG ou WebP, 2 Mo au plus, règles RLS : dossier `<id utilisateur>/`).
L'API ne reçoit que les chemins, dans `photos` (10 au plus, forme `<id utilisateur>/<uuid>.jpg|png|webp`, sans doublon) ; un chemin d'un autre dossier
est refusé (`photo_not_own`). Les fichiers retirés d'une annonce, ou d'une annonce supprimée, sont effacés du bucket (un échec n'empêche pas la réponse).
SQL : `supabase/phase6c.sql` (limites du bucket, au plus 10 photos par annonce).
