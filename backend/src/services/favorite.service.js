import { contextOf, evaluator, findInOrder } from './evaluation.js'
import { listingNotFound } from './listing.service.js'

export function createFavoriteService({ favorites, listings, profiles }) {
  return {
    async list(auth) {
      const [profile, saved] = await Promise.all([profiles.get(auth), favorites.list(auth)])
      const rows = await findInOrder(listings, auth, saved.map((f) => f.listing_id))
      return { listings: rows.map(evaluator(profile, auth.userId, saved)), context: contextOf(profile) }
    },

    async add(auth, listingId) {
      // Le favori est lié au profil : il est créé s'il manque
      const [, listing] = await Promise.all([profiles.get(auth), listings.findById(auth, listingId)])
      if (!listing) throw listingNotFound()
      await favorites.add(auth, listingId)
    },

    remove(auth, listingId) {
      return favorites.remove(auth, listingId)
    },
  }
}
