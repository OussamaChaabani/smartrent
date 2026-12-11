// Listes centralisées. Les « value » reprennent exactement les valeurs de supabase/schema.sql
// (un test vérifie la cohérence : options.test.js).

import { t } from '../i18n'

// Le libellé est lu à l'affichage (getter) : il suit la langue courante.
const option = (value, key, extra = {}) => ({ value, ...extra, get label() { return t(key) } })

export const NO_PREFERENCE = 'peu_importe'

// profiles.status
export const USER_STATUSES = [
  option('etudiant', 'options.status.etudiant'),
  option('travailleur', 'options.status.travailleur'),
  option('particulier', 'options.status.particulier'),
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
export const SEARCH_REGIONS = [option(ALL_TUNISIA, 'options.region.all'), option(GRAND_TUNIS, 'options.region.grandTunis'), ...REGIONS]

// Libellé d'une région : les deux choix groupés sont traduits, les gouvernorats gardent leur nom
export const regionLabel = (value) => SEARCH_REGIONS.find((r) => r.value === value)?.label ?? value

// listings.property_type
export const PROPERTY_TYPES = [
  option('appartement', 'options.type.appartement'),
  option('studio', 'options.type.studio'),
  option('maison', 'options.type.maison'),
  option('colocation', 'options.type.colocation'),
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
  option(NO_PREFERENCE, 'options.noPreference'),
]

// Filtre de recherche sur listings.bedrooms
export const BEDROOM_FILTERS = [
  option('toutes', 'options.bedrooms.all'),
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  option('3', 'options.bedrooms.threePlus'),
]

// profiles.furnished
export const FURNISHED_PREFERENCES = [
  option('oui', 'options.furnished.yes'),
  option('non', 'options.furnished.no'),
  option(NO_PREFERENCE, 'options.noPreference'),
]

// listings.<column> et profiles.<preference>
export const EQUIPMENTS = [
  { column: 'parking', preference: 'want_parking', get label() { return t('options.equipment.parking') } },
  { column: 'near_transport', preference: 'want_transport', get label() { return t('options.equipment.near_transport') } },
  { column: 'air_conditioning', preference: 'want_ac', get label() { return t('options.equipment.air_conditioning') } },
  { column: 'heating', preference: 'want_heating', get label() { return t('options.equipment.heating') } },
  { column: 'elevator', preference: 'want_elevator', get label() { return t('options.equipment.elevator') } },
  { column: 'garden', preference: 'want_garden', get label() { return t('options.equipment.garden') } },
]

// profiles.w_* : poids de 0 à 10 du score de compatibilité (calculé par le backend)
export const SCORE_WEIGHTS = [
  { column: 'w_budget', defaultValue: 9, get label() { return t('options.weight.budget') } },
  { column: 'w_distance', defaultValue: 8, get label() { return t('options.weight.distance') } },
  { column: 'w_surface', defaultValue: 5, get label() { return t('options.weight.surface') } },
  { column: 'w_equipment', defaultValue: 4, get label() { return t('options.weight.equipment') } },
  { column: 'w_price', defaultValue: 6, get label() { return t('options.weight.price') } },
]

// listings.status
export const LISTING_STATUSES = [
  option('active', 'options.listingStatus.active', { tone: 'success' }),
  option('draft', 'options.listingStatus.draft', { tone: 'warning' }),
  option('archived', 'options.listingStatus.archived', { tone: 'warning' }),
]

// listings.price_flag : aide à la décision, jamais une accusation
export const PRICE_FLAGS = [
  option('ok', 'options.flag.ok', { tone: 'normal' }),
  option('good', 'options.flag.good', { tone: 'success' }),
  option('high', 'options.flag.high', { tone: 'warning' }),
  option('low', 'options.flag.low', { tone: 'warning' }),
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

export const findOption = (options, value) => options.find((o) => o.value === value)
export const labelOf = (options, value) => findOption(options, value)?.label ?? ''
