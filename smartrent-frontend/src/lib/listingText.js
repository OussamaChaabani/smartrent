// Phrases affichées à propos d'une annonce renvoyée par l'API
import { isolate, t } from '../i18n'
import { formatArea, formatDistance, formatPrice } from './format'

const present = (items) => items.filter((item) => item && item !== '—')
export const joinFacts = (...items) => present(items).join(' · ')

export const areaOf = (listing) => (listing.surface == null ? '' : formatArea(listing.surface))

// « 2,1 km de Université de Sfax ». Sans lieu dans le profil, rien : la page invite à en choisir un.
export function distanceText(listing, context) {
  if (!context.has_location) return ''
  if (listing.distance_km == null) return t('listingText.distanceUnknown')
  return t('listingText.distanceFrom', { distance: formatDistance(listing.distance_km), place: isolate(context.place) || t('listingText.yourPlace') })
}

export function totalText(listing) {
  const key = listing.transport_source === 'unknown' ? 'listingText.totalNoTransport' : 'listingText.totalAll'
  return t(key, { price: formatPrice(listing.total_cost) })
}

export function publishedText(days) {
  if (days == null) return ''
  if (days === 0) return t('listingText.publishedToday')
  return t('listingText.publishedAgo', { count: days })
}

const CRITERIA = ['budget', 'distance', 'surface', 'equipment', 'price']

// Raison pour laquelle un critère ne compte pas dans le score
export function ignoredText({ key, reason }, context) {
  const reasonKey = reason === 'location_missing'
    ? (context.has_location ? 'location_missing_known' : 'location_missing_profile')
    : reason
  const known = ['location_missing_known', 'location_missing_profile', 'surface_missing', 'no_preference', 'estimate_missing', 'equipment_missing']
  return t('listingText.ignored', {
    criterion: CRITERIA.includes(key) ? t(`listingText.criteria.${key}`) : key,
    reason: t(known.includes(reasonKey) ? `listingText.reason.${reasonKey}` : 'listingText.reason.default'),
  })
}
