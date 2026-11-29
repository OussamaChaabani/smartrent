import { MY_LISTINGS, NEW_LISTING, PRICE_SUGGESTION } from '../data/myListings'
import { respond } from './respond'

export function getMyListings() {
  const result = { listings: MY_LISTINGS, draft: NEW_LISTING, suggestion: PRICE_SUGGESTION }
  return respond(result, { ...result, listings: [] })
}
