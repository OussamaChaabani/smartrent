import { DASHBOARD } from '../config/dashboard.js'
import { governoratesFor } from '../constants/regions.js'
import { budgetSummary, recentActivity, rentsByDistrict } from '../domain/dashboard.js'
import { sortListings } from '../domain/listing.js'
import { evaluator, findInOrder, regionOf } from './evaluation.js'

export function createDashboardService({ comparisons, favorites, listings, profiles }) {
  return {
    async get(auth) {
      const profile = await profiles.get(auth)
      const region = regionOf(profile)
      const [active, saved, history, views] = await Promise.all([
        listings.findActive(auth, { regions: governoratesFor(region), equipments: [] }),
        favorites.list(auth),
        comparisons.list(auth, DASHBOARD.activityShown),
        listings.viewsByUser(auth),
      ])

      // Annonces citées dans les favoris et les dernières consultations
      const recentViews = views.slice(0, DASHBOARD.activityViews)
      const cited = [...new Set([...saved, ...recentViews].map((r) => r.listing_id))]
      const citedRows = await findInOrder(listings, auth, cited)
      const listingsById = new Map(citedRows.map((row) => [row.id, row]))

      const evaluate = evaluator(profile, auth.userId, saved)
      const favoriteListings = saved.map((f) => listingsById.get(f.listing_id)).filter(Boolean).map(evaluate)
      const recommended = sortListings(
        active.filter((row) => row.owner_id !== auth.userId).map(evaluate),
        'score',
      ).filter((l) => l.compatibility.score >= DASHBOARD.recommendedFrom)

      return {
        region,
        budget_max: profile.budget_max,
        stats: {
          // Annonces différentes consultées (parmi les 1000 dernières consultations)
          views: new Set(views.map((v) => v.listing_id)).size,
          favorites: favoriteListings.length,
          comparisons: history.total,
          recommendations: recommended.length,
        },
        rents_by_district: rentsByDistrict(active),
        budget: budgetSummary(profile.budget_max, favoriteListings),
        recommended: recommended.slice(0, DASHBOARD.recommendedShown),
        activity: recentActivity({
          favorites: saved,
          comparisons: history.comparisons,
          views: recentViews,
          profile,
          listingsById,
        }),
      }
    },
  }
}
