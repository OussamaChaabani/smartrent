import { compareListings } from '../domain/comparison.js'
import { contextOf, evaluator, findInOrder } from './evaluation.js'
import { listingNotFound } from './listing.service.js'

const HISTORY_SIZE = 20

export function createComparisonService({ comparisons, favorites, listings, profiles }) {
  async function visible(auth, ids) {
    const rows = await findInOrder(listings, auth, ids)
    if (rows.length !== ids.length) throw listingNotFound()
    return rows
  }

  return {
    async compare(auth, ids) {
      const [profile, rows, saved] = await Promise.all([profiles.get(auth), visible(auth, ids), favorites.list(auth)])
      const evaluated = rows.map(evaluator(profile, auth.userId, saved))
      return { listings: evaluated, ...compareListings(evaluated), context: contextOf(profile) }
    },

    async save(auth, ids) {
      await Promise.all([profiles.get(auth), visible(auth, ids)])
      return { comparison: await comparisons.add(auth, ids) }
    },

    history(auth) {
      return comparisons.list(auth, HISTORY_SIZE)
    },
  }
}
