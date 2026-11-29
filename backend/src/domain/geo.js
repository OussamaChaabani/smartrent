// Distances à vol d'oiseau
const EARTH_RADIUS_KM = 6371
const radians = (degrees) => (degrees * Math.PI) / 180

export const hasCoordinates = (lat, lng) => Number.isFinite(lat) && Number.isFinite(lng)

// Formule de haversine, arrondie à 100 m
export function distanceKm(from, to) {
  const dLat = radians(to.lat - from.lat)
  const dLng = radians(to.lng - from.lng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(dLng / 2) ** 2
  return Math.round(2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a)) * 10) / 10
}
