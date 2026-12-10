// Annonce telle que renvoyée par l'API : données de la base et valeurs calculées pour ce profil
import { findDistrict } from '../constants/places.js'
import { monthlyCost } from './cost.js'
import { hasEquipment } from './estimate.js'
import { distanceKm, hasCoordinates } from './geo.js'
import { compatibility } from './score.js'

const DAY_MS = 86_400_000

// Position de l'annonce, ou à défaut celle de son quartier
export function positionOf(listing) {
  if (hasCoordinates(listing.lat, listing.lng)) {
    return { lat: listing.lat, lng: listing.lng, position_precision: 'exact' }
  }
  const district = findDistrict(listing.district)
  return district
    ? { lat: district.lat, lng: district.lng, position_precision: 'district' }
    : { lat: null, lng: null, position_precision: null }
}

// Lieu d'étude ou de travail du profil ; null s'il n'est pas renseigné
export const originOf = (profile) =>
  hasCoordinates(profile.workplace_lat, profile.workplace_lng)
    ? { lat: profile.workplace_lat, lng: profile.workplace_lng }
    : null

export function evaluateListing(listing, profile, userId, now = Date.now()) {
  // L'identifiant du propriétaire n'est pas communiqué
  const { owner_id: ownerId, ...fields } = listing
  const position = positionOf(listing)
  const origin = originOf(profile)
  const km = origin && position.position_precision ? distanceKm(origin, position) : null
  const created = Date.parse(listing.created_at)

  // Sans équipement indiqué, l'estimation est basse : « au-dessus de l'estimation » serait trompeur
  const equipmentDeclared = hasEquipment(listing)
  const hideGap = !equipmentDeclared && listing.price_flag === 'high'

  return {
    ...fields,
    ...position,
    equipment_declared: equipmentDeclared,
    price_flag: hideGap ? null : listing.price_flag,
    price_gap_pct: listing.price_gap_pct == null || hideGap ? null : Number(listing.price_gap_pct),
    distance_km: km,
    ...monthlyCost(listing, km),
    compatibility: compatibility(listing, profile, km),
    is_owner: ownerId === userId,
    published_days_ago: Number.isNaN(created) ? null : Math.max(0, Math.floor((now - created) / DAY_MS)),
  }
}

// Budget du profil : par défaut les annonces plus chères sont masquées (« show » ou un loyer maximum choisi les affiche)
export function splitByBudget(results, profile, query) {
  if (query.over_budget === 'show' || query.price_max !== undefined || !(profile.budget_max > 0)) {
    return { visible: results, hidden: 0 }
  }
  const visible = results.filter((l) => l.price <= profile.budget_max)
  return { visible, hidden: results.length - visible.length }
}

const unknownLast = (a, b, compare) => {
  if (a === null || b === null) return (a === null) - (b === null)
  return compare(a, b)
}
const ascending = (a, b) => a - b

const SORTERS = {
  score: (a, b) => b.compatibility.score - a.compatibility.score,
  price: (a, b) => a.price - b.price,
  distance: (a, b) => unknownLast(a.distance_km, b.distance_km, ascending),
  total: (a, b) => a.total_cost - b.total_cost,
}
export const SORT_KEYS = Object.keys(SORTERS)

// À égalité, le loyer le plus bas d'abord
export const sortListings = (listings, key) =>
  [...listings].sort((a, b) => SORTERS[key](a, b) || a.price - b.price || String(a.id).localeCompare(String(b.id)))
