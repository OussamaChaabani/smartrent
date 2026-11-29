import { ALL_TUNISIA, governoratesFor, SEARCH_REGIONS } from '../constants/regions.js'
import { EQUIPMENT_COLUMNS } from '../constants/listing.js'
import { evaluateListing, originOf, sortListings } from '../domain/listing.js'
import { HttpError } from '../lib/errors.js'

// Rappel des critères du profil, affiché avec les résultats
function contextOf(profile, region) {
  const located = originOf(profile) !== null
  return {
    place: located ? profile.workplace_name : null,
    has_location: located,
    budget_max: profile.budget_max,
    distance_max_km: Number(profile.distance_max_km),
    surface_min: profile.surface_min,
    region,
  }
}

const regionOf = (profile) => (SEARCH_REGIONS.includes(profile.region) ? profile.region : ALL_TUNISIA)

export function createListingService({ listings, profiles }) {
  return {
    // Seuls les filtres demandés s'appliquent ; la région est par défaut celle du profil.
    // Le budget, la distance et la surface du profil influencent le classement sans exclure.
    async search(auth, query) {
      const profile = await profiles.get(auth)
      const region = query.region ?? regionOf(profile)
      const rows = await listings.findActive(auth, {
        ...query,
        regions: governoratesFor(region),
        furnished: query.furnished === 'oui' ? true : query.furnished === 'non' ? false : undefined,
        equipments: EQUIPMENT_COLUMNS.filter((column) => query[column]),
      })

      let results = rows.map((row) => evaluateListing(row, profile, auth.userId))
      const warnings = []
      if (!originOf(profile)) warnings.push('location_missing')
      else if (query.distance_max_km !== undefined) {
        results = results.filter((l) => l.distance_km !== null && l.distance_km <= query.distance_max_km)
      }

      const sorted = sortListings(results, query.sort)
      const start = (query.page - 1) * query.limit
      return {
        listings: sorted.slice(start, start + query.limit),
        total: sorted.length,
        page: query.page,
        limit: query.limit,
        context: contextOf(profile, region),
        warnings,
      }
    },

    async detail(auth, id) {
      const [profile, row] = await Promise.all([profiles.get(auth), listings.findById(auth, id)])
      if (!row) throw new HttpError(404, 'listing_not_found', 'Annonce introuvable.')

      // La consultation alimente le tableau de bord ; son échec ne bloque pas la fiche
      if (row.owner_id !== auth.userId) {
        await listings.addView(auth, row.id).catch((error) => console.error('Consultation non enregistrée :', error.message))
      }

      return {
        listing: evaluateListing(row, profile, auth.userId),
        context: contextOf(profile, regionOf(profile)),
      }
    },
  }
}
