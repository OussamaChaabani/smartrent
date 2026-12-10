// Recherche lancée depuis l'accueil : le lieu et le budget saisis sont des préférences du profil
import { ALL_TUNISIA, GRAND_TUNIS, GRAND_TUNIS_REGIONS } from '../constants/options'
import { t } from '../i18n'
import { placeFields } from './profileForm'

const covers = (searchRegion, region) =>
  !searchRegion ||
  searchRegion === ALL_TUNISIA ||
  searchRegion === region ||
  (searchRegion === GRAND_TUNIS && GRAND_TUNIS_REGIONS.includes(region))

// { changes, to } : modifications du profil et adresse à ouvrir ; ou { error }
export function planHomeSearch({ places = [], profile, placeId, budget }) {
  const changes = {}
  const params = new URLSearchParams()

  const text = String(budget).trim()
  if (text) {
    const amount = Number(text)
    if (!Number.isInteger(amount) || amount < 1 || amount > 100000) {
      return { error: t('homeSearch.errors.budget') }
    }
    changes.budget_max = amount
    params.set('price_max', text)
  }

  const place = places.find((p) => p.id === placeId)
  if (place) {
    Object.assign(changes, placeFields(places, placeId))
    // La région du profil est gardée, sauf si elle écarte le lieu choisi
    if (!covers(profile?.region, place.region)) params.set('region', place.region)
  }

  const query = params.toString()
  return { changes, to: query ? `/recherche?${query}` : '/recherche' }
}
