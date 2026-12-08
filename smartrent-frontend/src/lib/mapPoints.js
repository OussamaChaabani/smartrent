// Repères de la carte : les annonces à la même position sont regroupées en un seul repère
const hasPosition = (listing) => Number.isFinite(listing.lat) && Number.isFinite(listing.lng)

// Environ 11 m : les annonces d'un même quartier partagent la position du quartier
const PRECISION = 4
const keyOf = (listing) => `${listing.lat.toFixed(PRECISION)},${listing.lng.toFixed(PRECISION)}`

// [{ key, lat, lng, approximate, listings }] ; les annonces sans position sont ignorées
export function groupByPosition(listings) {
  const groups = new Map()
  for (const listing of listings) {
    if (!hasPosition(listing)) continue
    const key = keyOf(listing)
    const group = groups.get(key)
    if (group) {
      group.listings.push(listing)
      group.approximate ||= listing.position_precision !== 'exact'
    } else {
      groups.set(key, {
        key, lat: listing.lat, lng: listing.lng, approximate: listing.position_precision !== 'exact', listings: [listing],
      })
    }
  }
  return [...groups.values()]
}

// Lieu de la personne (profil), s'il est connu
export const originOf = (context) =>
  Number.isFinite(context?.place_lat) && Number.isFinite(context?.place_lng)
    ? { lat: context.place_lat, lng: context.place_lng, name: context.place }
    : null
