import { PLACES } from '../constants/places.js'
import { SEARCH_REGIONS } from '../constants/regions.js'

export function getPlaces(req, res) {
  res.json({ regions: SEARCH_REGIONS, places: PLACES })
}
