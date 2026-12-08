// Listes centralisées. Les « value » reprennent exactement les valeurs de supabase/schema.sql
// (un test vérifie la cohérence : options.test.js).

export const NO_PREFERENCE = 'peu_importe'

// profiles.status
export const USER_STATUSES = [
  { value: 'etudiant', label: 'Étudiant(e)' },
  { value: 'travailleur', label: 'Travailleur / travailleuse' },
  { value: 'particulier', label: 'Particulier' },
]

// listings.region : les 24 gouvernorats (pas de contrainte en base).
// Mêmes valeurs que backend/src/constants/regions.js (vérifié par un test du backend).
const sameLabel = (value) => ({ value, label: value })
export const REGIONS = [
  'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan', 'Bizerte', 'Béja', 'Jendouba',
  'Le Kef', 'Siliana', 'Sousse', 'Monastir', 'Mahdia', 'Sfax', 'Kairouan', 'Kasserine',
  'Sidi Bouzid', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kébili',
].map(sameLabel)

// profiles.region : choix groupés, puis un gouvernorat. « Toute la Tunisie » est la valeur par défaut.
export const GRAND_TUNIS = 'Grand Tunis'
export const ALL_TUNISIA = 'Toute la Tunisie'
export const GRAND_TUNIS_REGIONS = ['Tunis', 'Ariana', 'Ben Arous', 'Manouba']
export const SEARCH_REGIONS = [sameLabel(ALL_TUNISIA), sameLabel(GRAND_TUNIS), ...REGIONS]

// listings.property_type
export const PROPERTY_TYPES = [
  { value: 'appartement', label: 'Appartement' },
  { value: 'studio', label: 'Studio' },
  { value: 'maison', label: 'Maison' },
  { value: 'colocation', label: 'Colocation' },
]

// listings.rooms (nombre : 1 = S+1)
export const LISTING_ROOMS = [
  { value: 1, label: 'S+1' },
  { value: 2, label: 'S+2' },
  { value: 3, label: 'S+3' },
]

// profiles.rooms (texte : 'S+1', ... ou 'peu_importe')
export const PREFERRED_ROOMS = [
  ...LISTING_ROOMS.map(({ label }) => ({ value: label, label })),
  { value: NO_PREFERENCE, label: 'Peu importe' },
]

// Filtre de recherche sur listings.bedrooms
export const BEDROOM_FILTERS = [
  { value: 'toutes', label: 'Toutes' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3 et plus' },
]

// profiles.furnished
export const FURNISHED_PREFERENCES = [
  { value: 'oui', label: 'Meublé' },
  { value: 'non', label: 'Non meublé' },
  { value: NO_PREFERENCE, label: 'Peu importe' },
]

// listings.<column> et profiles.<preference>
export const EQUIPMENTS = [
  { column: 'parking', preference: 'want_parking', label: 'Parking' },
  { column: 'near_transport', preference: 'want_transport', label: 'Transport à proximité' },
  { column: 'air_conditioning', preference: 'want_ac', label: 'Climatisation' },
  { column: 'heating', preference: 'want_heating', label: 'Chauffage' },
  { column: 'elevator', preference: 'want_elevator', label: 'Ascenseur' },
  { column: 'garden', preference: 'want_garden', label: 'Jardin / terrasse' },
]

// profiles.w_* : poids de 0 à 10 du score de compatibilité (calculé par le backend)
export const SCORE_WEIGHTS = [
  { column: 'w_budget', label: 'Budget', defaultValue: 9 },
  { column: 'w_distance', label: 'Distance', defaultValue: 8 },
  { column: 'w_surface', label: 'Superficie', defaultValue: 5 },
  { column: 'w_equipment', label: 'Équipements', defaultValue: 4 },
  { column: 'w_price', label: 'Prix cohérent avec l’estimation', defaultValue: 6 },
]

// listings.status
export const LISTING_STATUSES = [
  { value: 'active', label: 'En ligne', tone: 'success' },
  { value: 'draft', label: 'Brouillon', tone: 'warning' },
  { value: 'archived', label: 'Archivée', tone: 'warning' },
]

// listings.price_flag : aide à la décision, jamais une accusation
export const PRICE_FLAGS = [
  { value: 'ok', label: 'Prix cohérent', tone: 'success' },
  { value: 'good', label: 'Bonne affaire', tone: 'good' },
  { value: 'high', label: 'Au-dessus de l’estimation', tone: 'warning' },
  { value: 'low', label: 'En dessous de l’estimation', tone: 'warning' },
]

// Valeurs par défaut de la table profiles
export const PROFILE_DEFAULTS = {
  status: 'etudiant',
  budget_max: 600,
  region: ALL_TUNISIA,
  distance_max_km: 5,
  surface_min: 40,
  rooms: NO_PREFERENCE,
  furnished: NO_PREFERENCE,
}

// Bornes des curseurs de l'interface
export const BUDGET_RANGE = { min: 200, max: 1500, step: 10 }
export const DISTANCE_RANGE = { min: 1, max: 30, step: 1 }

export const MIN_PASSWORD_LENGTH = 6

// Estimation du modèle de la phase 5 ; une annonce jamais recalculée garde sa valeur de test
export const ESTIMATE_LABEL = 'Prix estimé par l’IA'
export const ESTIMATE_TEST_LABEL = 'Prix estimé (données de test)'
// Raison renvoyée par le service IA quand il ne couvre pas le logement
export const ESTIMATE_UNAVAILABLE = {
  type_non_couvert: 'Estimation non disponible pour ce type de logement (colocation, foyer).',
  gouvernorat_non_couvert: 'Estimation non disponible pour ce gouvernorat : pas assez de données.',
  default: 'Estimation non disponible pour ce logement.',
}

export const findOption = (options, value) => options.find((o) => o.value === value)
export const labelOf = (options, value) => findOption(options, value)?.label ?? ''
