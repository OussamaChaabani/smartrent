import { EQUIPMENTS, FURNISHED_PREFERENCES, NO_PREFERENCE, labelOf } from '../constants/options'
import { t } from '../i18n'
import { formatArea, formatDistance, formatPrice } from './format'

// Résumé affiché à côté du formulaire de profil
export function summarizeProfile(profile) {
  const home = [
    profile.rooms !== NO_PREFERENCE && profile.rooms,
    profile.furnished !== NO_PREFERENCE && labelOf(FURNISHED_PREFERENCES, profile.furnished).toLowerCase(),
    profile.surface_min !== '' && t('profile.summary.areaMin', { area: formatArea(profile.surface_min) }),
  ].filter(Boolean)
  const equipments = EQUIPMENTS.filter((e) => profile[e.preference]).map((e) => e.label)

  return [
    { label: t('profile.summary.budget'), value: t('profile.summary.budgetMax', { price: formatPrice(profile.budget_max) }) },
    { label: t('profile.summary.place'), value: profile.workplace_name || t('profile.summary.placeEmpty') },
    { label: t('profile.summary.region'), value: profile.region },
    { label: t('profile.summary.distance'), value: t('profile.summary.distanceMax', { distance: formatDistance(profile.distance_max_km) }) },
    { label: t('profile.summary.home'), value: home.join(', ') || t('options.noPreference') },
    { label: t('profile.summary.amenities'), value: equipments.join(', ') || t('profile.summary.none') },
  ]
}
