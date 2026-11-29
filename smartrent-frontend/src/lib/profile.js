import { EQUIPMENTS, FURNISHED_PREFERENCES, NO_PREFERENCE, labelOf } from '../constants/options'
import { formatArea, formatDistance, formatPrice } from './format'

// Résumé affiché à côté du formulaire de profil
export function summarizeProfile(profile) {
  const home = [
    profile.rooms !== NO_PREFERENCE && profile.rooms,
    profile.furnished !== NO_PREFERENCE && labelOf(FURNISHED_PREFERENCES, profile.furnished).toLowerCase(),
    profile.surface_min !== '' && `${formatArea(profile.surface_min)} min`,
  ].filter(Boolean)
  const equipments = EQUIPMENTS.filter((e) => profile[e.preference]).map((e) => e.label)

  return [
    { label: 'Budget', value: `${formatPrice(profile.budget_max)} max` },
    { label: 'Lieu', value: profile.workplace_name || 'À renseigner' },
    { label: 'Région', value: profile.region },
    { label: 'Distance', value: `${formatDistance(profile.distance_max_km)} max` },
    { label: 'Logement', value: home.join(', ') || 'Peu importe' },
    { label: 'Équipements', value: equipments.join(', ') || 'Aucun' },
  ]
}
