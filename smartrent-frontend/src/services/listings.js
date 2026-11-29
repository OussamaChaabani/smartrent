// Accès aux annonces. En phase 4, seules ces fonctions changeront pour appeler l'API Express.
import { COMPARISON, FAVORITE_IDS, LISTINGS, MAP_PINS, SEARCH_CONTEXT } from '../data/listings'
import { respond } from './respond'

const byIds = (ids) => ids.map((id) => LISTINGS.find((l) => l.id === id)).filter(Boolean)

export function searchListings() {
  const result = { listings: LISTINGS, favoriteIds: FAVORITE_IDS, context: SEARCH_CONTEXT, pins: MAP_PINS }
  return respond(result, { ...result, listings: [] })
}

// null : aucune annonce avec cet identifiant
export function getListing(id) {
  const listing = LISTINGS.find((l) => l.id === id)
  return respond(listing ? { ...listing, context: SEARCH_CONTEXT } : null, null)
}

export function getFavorites() {
  return respond(byIds(FAVORITE_IDS), [])
}

export function getComparison() {
  return respond({ listings: byIds(COMPARISON.ids), summary: COMPARISON.summary }, { listings: [], summary: '' })
}
