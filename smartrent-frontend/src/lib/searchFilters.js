// Filtres de la recherche, conservés dans l'adresse de la page. Mêmes noms que l'API.
// Une valeur absente ou invalide n'exclut aucune annonce.
import { EQUIPMENTS, NO_PREFERENCE, SEARCH_REGIONS } from '../constants/options'
import { t } from '../i18n'

export const SORTS = [
  { key: 'score', get label() { return t('sorts.score') } },
  { key: 'price', get label() { return t('sorts.price') } },
  { key: 'distance', get label() { return t('sorts.distance') } },
  { key: 'total', get label() { return t('sorts.total') } },
]
const DEFAULT_SORT = 'score'
export const ALL_BEDROOMS = 'toutes'

export const NO_FILTERS = {
  region: '', // vide : la région du profil
  price_max: null, // null : le budget du profil (les annonces plus chères sont masquées)
  over_budget: false, // vrai : afficher aussi les annonces au-dessus du budget
  distance_max_km: null,
  surface_min: '',
  bedrooms: ALL_BEDROOMS,
  furnished: NO_PREFERENCE,
  equipments: [],
}

const numberIn = (value, min, max, integer = true) => {
  if (value === null || String(value).trim() === '') return null
  const n = Number(value)
  if (!Number.isFinite(n) || n < min || n > max) return null
  return integer && !Number.isInteger(n) ? null : n
}

export function parseSearch(params) {
  const region = params.get('region')
  const surface = numberIn(params.get('surface_min'), 0, 10000)
  const bedrooms = params.get('bedrooms')
  const furnished = params.get('furnished')
  const sort = params.get('sort')

  return {
    filters: {
      region: SEARCH_REGIONS.some((r) => r.value === region) ? region : '',
      price_max: numberIn(params.get('price_max'), 1, 100000),
      over_budget: params.get('over_budget') === 'show',
      distance_max_km: numberIn(params.get('distance_max_km'), 0.1, 1000, false),
      surface_min: surface === null ? '' : String(surface),
      bedrooms: ['1', '2', '3'].includes(bedrooms) ? bedrooms : ALL_BEDROOMS,
      furnished: ['oui', 'non'].includes(furnished) ? furnished : NO_PREFERENCE,
      equipments: EQUIPMENTS.map((e) => e.column).filter((column) => params.get(column) === 'true'),
    },
    sort: SORTS.some((s) => s.key === sort) ? sort : DEFAULT_SORT,
  }
}

export function toSearchParams(filters, sort = DEFAULT_SORT) {
  const params = new URLSearchParams()
  const set = (key, value, empty) => {
    if (value !== empty && value !== null) params.set(key, String(value))
  }
  set('region', filters.region, '')
  set('price_max', filters.price_max, null)
  if (filters.over_budget) params.set('over_budget', 'show')
  set('distance_max_km', filters.distance_max_km, null)
  set('surface_min', String(filters.surface_min).trim(), '')
  set('bedrooms', filters.bedrooms, ALL_BEDROOMS)
  set('furnished', filters.furnished, NO_PREFERENCE)
  for (const column of filters.equipments) params.set(column, 'true')
  set('sort', sort, DEFAULT_SORT)
  return params
}

// Vrai si au moins un critère restreint les résultats ou change la région
export const hasFilters = (filters) => toSearchParams(filters).toString() !== ''
