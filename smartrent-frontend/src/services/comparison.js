// Comparaison encore fictive, raccordée à l'API à l'étape 4C
import { COMPARISON, LISTINGS } from '../data/listings'
import { respond } from './respond'

export function getComparison() {
  const listings = COMPARISON.ids.map((id) => LISTINGS.find((l) => l.id === id)).filter(Boolean)
  return respond({ listings, summary: COMPARISON.summary }, { listings: [], summary: '' })
}
