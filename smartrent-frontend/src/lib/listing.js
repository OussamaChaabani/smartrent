// Aides d'affichage pour les annonces. Le score et le coût global viennent du backend.
import { EQUIPMENTS } from '../constants/options'

export const amenitiesOf = (listing) =>
  EQUIPMENTS.filter(({ column }) => listing[column]).map(({ label }) => label)

const SORTERS = {
  score: (a, b) => b.compatibility.score - a.compatibility.score,
  price: (a, b) => a.price - b.price,
  distance: (a, b) => a.distance_km - b.distance_km,
}

export const sortListings = (listings, key) => [...listings].sort(SORTERS[key] ?? SORTERS.score)

// Positions des meilleures valeurs d'une ligne de comparaison ('min' ou 'max').
// Rien n'est mis en avant quand toutes les valeurs sont égales.
export function bestIndexes(values, direction) {
  const numbers = values.filter(Number.isFinite)
  if (numbers.length < 2) return []
  const best = direction === 'min' ? Math.min(...numbers) : Math.max(...numbers)
  const indexes = values.flatMap((value, i) => (value === best ? [i] : []))
  return indexes.length === values.length ? [] : indexes
}
