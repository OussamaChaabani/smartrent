// Lecture de l'estimation du loyer d'une annonce (calculée par l'IA côté serveur)
import { t } from '../i18n'
import { formatPrice } from './format'

const RARE_DISTRICT_STATUS = 'ok_quartier_peu_represente'
const OK_STATUSES = ['ok', RARE_DISTRICT_STATUS]

// Le quartier saisi est rangé dans « Autre » : l'estimation est moins précise
export const isRareDistrict = (listing) => listing.estimate_status === RARE_DISTRICT_STATUS && listing.estimated_price != null
export const rareDistrictText = () => t('estimate.rareDistrict')

// 'ok' : estimation du modèle · 'unavailable' : le modèle ne couvre pas ce logement
// 'test' : ancienne valeur de test, jamais recalculée · 'pending' : pas encore calculée
export function estimateState(listing) {
  if (OK_STATUSES.includes(listing.estimate_status) && listing.estimated_price != null) return 'ok'
  if (listing.estimate_status) return 'unavailable'
  return listing.estimated_price != null ? 'test' : 'pending'
}

// Estimation du modèle de la phase 5 ; une annonce jamais recalculée garde sa valeur de test
export const estimateLabelBase = () => t('estimate.label')
export const estimateLabel = (listing) => t(estimateState(listing) === 'test' ? 'estimate.testLabel' : 'estimate.label')

export const unavailableText = (listing) => {
  const key = `estimate.unavailable.${listing.estimate_status}`
  const known = ['type_non_couvert', 'gouvernorat_non_couvert'].includes(listing.estimate_status)
  return t(known ? key : 'estimate.unavailable.default')
}

// « 650 – 990 DT / mois », ou '' si la fourchette n'est pas connue
export function rangeText(listing) {
  if (listing.estimate_low == null || listing.estimate_high == null) return ''
  return t('estimate.rangeText', { low: formatPrice(listing.estimate_low), high: formatPrice(listing.estimate_high) })
}

// Phrase ajoutée au message d'enregistrement ; vide si l'estimation n'a pas pu être calculée
export function estimateNotice(listing) {
  const state = estimateState(listing)
  if (state === 'ok') {
    const range = rangeText(listing)
    const text = `${estimateLabel(listing)} : ${formatPrice(listing.estimated_price)}${range ? ` (${t('estimate.range', { range })})` : ''}.`
    return isRareDistrict(listing) ? `${text} ${rareDistrictText()}` : text
  }
  return state === 'unavailable' ? unavailableText(listing) : ''
}
