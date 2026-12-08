// Phrases affichées à propos d'une annonce renvoyée par l'API
import { formatArea, formatDistance, formatPrice } from './format'

const present = (items) => items.filter((item) => item && item !== '—')
export const joinFacts = (...items) => present(items).join(' · ')

export const areaOf = (listing) => (listing.surface == null ? '' : formatArea(listing.surface))

// « 2,1 km de Université de Sfax ». Sans lieu dans le profil, rien : la page invite à en choisir un.
export function distanceText(listing, context) {
  if (!context.has_location) return ''
  if (listing.distance_km == null) return 'Distance inconnue'
  return `${formatDistance(listing.distance_km)} de ${context.place || 'votre lieu'}`
}

export function totalText(listing) {
  const note = listing.transport_source === 'unknown' ? 'hors transport (inconnu)' : 'tout compris'
  return `≈ ${formatPrice(listing.total_cost)} / mois ${note}`
}

export function publishedText(days) {
  if (days == null) return ''
  if (days === 0) return 'publié aujourd’hui'
  return `publié il y a ${days} ${days > 1 ? 'jours' : 'jour'}`
}

const CRITERIA = { budget: 'Budget', distance: 'Distance', surface: 'Superficie', equipment: 'Équipements', price: 'Prix' }

// Raison pour laquelle un critère ne compte pas dans le score
export function ignoredText({ key, reason }, context) {
  const reasons = {
    location_missing: context.has_location
      ? 'la position de ce logement n’est pas connue'
      : 'aucun lieu d’étude ou de travail dans votre profil',
    surface_missing: 'la superficie n’est pas indiquée',
    no_preference: 'votre profil n’exprime aucun souhait',
    estimate_missing: 'aucune estimation du prix pour le moment',
    equipment_missing: 'aucun équipement n’est indiqué, l’estimation serait trop basse',
  }
  return `${CRITERIA[key] ?? key} : ${reasons[reason] ?? 'donnée indisponible'}`
}
