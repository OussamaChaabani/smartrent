// Lecture de l'estimation du loyer d'une annonce (calculée par l'IA côté serveur)
import { ESTIMATE_LABEL, ESTIMATE_TEST_LABEL, ESTIMATE_UNAVAILABLE } from '../constants/options'
import { formatPrice } from './format'

// 'ok' : estimation du modèle · 'unavailable' : le modèle ne couvre pas ce logement
// 'test' : ancienne valeur de test, jamais recalculée · 'pending' : pas encore calculée
export function estimateState(listing) {
  if (listing.estimate_status === 'ok' && listing.estimated_price != null) return 'ok'
  if (listing.estimate_status) return 'unavailable'
  return listing.estimated_price != null ? 'test' : 'pending'
}

export const estimateLabel = (listing) => (estimateState(listing) === 'test' ? ESTIMATE_TEST_LABEL : ESTIMATE_LABEL)

export const unavailableText = (listing) => ESTIMATE_UNAVAILABLE[listing.estimate_status] ?? ESTIMATE_UNAVAILABLE.default

// « 650 – 990 DT / mois », ou '' si la fourchette n'est pas connue
export function rangeText(listing) {
  if (listing.estimate_low == null || listing.estimate_high == null) return ''
  return `${formatPrice(listing.estimate_low)} à ${formatPrice(listing.estimate_high)}`
}

// Phrase ajoutée au message d'enregistrement ; vide si l'estimation n'a pas pu être calculée
export function estimateNotice(listing) {
  const state = estimateState(listing)
  if (state === 'ok') {
    const range = rangeText(listing)
    return `${estimateLabel(listing)} : ${formatPrice(listing.estimated_price)}${range ? ` (fourchette conseillée : ${range})` : ''}.`
  }
  return state === 'unavailable' ? unavailableText(listing) : ''
}
