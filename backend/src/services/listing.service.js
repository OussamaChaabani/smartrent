import { EQUIPMENT_COLUMNS } from '../constants/listing.js'
import { governoratesFor } from '../constants/regions.js'
import { originOf, sortListings, splitByBudget } from '../domain/listing.js'
import { HttpError } from '../lib/errors.js'
import { contextOf, evaluator, regionOf } from './evaluation.js'

export const listingNotFound = () => new HttpError(404, 'listing_not_found', 'Annonce introuvable.')

export function createListingService({ listings, favorites, profiles }) {
  return {
    // Seuls les filtres demandés s'appliquent ; la région est par défaut celle du profil.
    // La distance et la surface du profil influencent le classement sans exclure ; le budget masque par défaut
    // les annonces plus chères (leur nombre est renvoyé : « hidden_over_budget »). Vos propres annonces ne sont pas proposées.
    async search(auth, query) {
      const profile = await profiles.get(auth)
      const region = query.region ?? regionOf(profile)
      const [rows, saved] = await Promise.all([
        listings.findActive(auth, {
          ...query,
          regions: governoratesFor(region),
          furnished: query.furnished === 'oui' ? true : query.furnished === 'non' ? false : undefined,
          equipments: EQUIPMENT_COLUMNS.filter((column) => query[column]),
        }),
        favorites.list(auth),
      ])

      let results = rows.filter((row) => row.owner_id !== auth.userId).map(evaluator(profile, auth.userId, saved))
      const warnings = []
      if (!originOf(profile)) warnings.push('location_missing')
      else if (query.distance_max_km !== undefined) {
        results = results.filter((l) => l.distance_km !== null && l.distance_km <= query.distance_max_km)
      }

      const { visible, hidden } = splitByBudget(results, profile, query)
      const sorted = sortListings(visible, query.sort)
      const start = (query.page - 1) * query.limit
      return {
        listings: sorted.slice(start, start + query.limit),
        total: sorted.length,
        page: query.page,
        limit: query.limit,
        context: contextOf(profile, region),
        hidden_over_budget: hidden,
        warnings,
      }
    },

    async detail(auth, id) {
      const [profile, row, saved] = await Promise.all([
        profiles.get(auth),
        listings.findById(auth, id),
        favorites.list(auth),
      ])
      if (!row) throw listingNotFound()

      // La consultation alimente le tableau de bord ; son échec ne bloque pas la fiche
      if (row.owner_id !== auth.userId) {
        await listings.addView(auth, row.id).catch((error) => console.error('Consultation non enregistrée :', error.message))
      }

      return {
        listing: evaluator(profile, auth.userId, saved)(row),
        context: contextOf(profile),
      }
    },
  }
}
