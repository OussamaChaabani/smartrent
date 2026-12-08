// Calculs communs aux services : profil de la personne et annonces évaluées pour elle
import { ALL_TUNISIA, SEARCH_REGIONS } from '../constants/regions.js'
import { evaluateListing, originOf } from '../domain/listing.js'

export const regionOf = (profile) => (SEARCH_REGIONS.includes(profile.region) ? profile.region : ALL_TUNISIA)

// Rappel des critères du profil, affiché avec les résultats
export function contextOf(profile, region = regionOf(profile)) {
  const origin = originOf(profile)
  const located = origin !== null
  return {
    place: located ? profile.workplace_name : null,
    place_lat: origin?.lat ?? null,
    place_lng: origin?.lng ?? null,
    has_location: located,
    budget_max: profile.budget_max,
    distance_max_km: Number(profile.distance_max_km),
    surface_min: profile.surface_min,
    region,
  }
}

export function evaluator(profile, userId, favorites = []) {
  const favoriteIds = new Set(favorites.map((f) => f.listing_id))
  return (row) => ({ ...evaluateListing(row, profile, userId), is_favorite: favoriteIds.has(row.id) })
}

// Annonces dans l'ordre des identifiants demandés ; celles devenues invisibles sont omises
export async function findInOrder(listings, auth, ids) {
  const byId = new Map((await listings.findByIds(auth, ids)).map((row) => [row.id, row]))
  return ids.map((id) => byId.get(id)).filter(Boolean)
}
