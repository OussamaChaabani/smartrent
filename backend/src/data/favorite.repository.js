// Table « favorites »
import { unwrap } from './unwrap.js'

export function createFavoriteRepository(gateway) {
  const table = ({ token }) => gateway.clientFor(token).from('favorites')

  return {
    // Du plus récent au plus ancien
    async list(auth) {
      return unwrap(
        'favorites',
        await table(auth)
          .select('listing_id, created_at')
          .eq('user_id', auth.userId)
          .order('created_at', { ascending: false }),
      )
    },

    // Sans effet si l'annonce est déjà en favori
    async add(auth, listingId) {
      unwrap(
        'favorites',
        await table(auth).upsert(
          { user_id: auth.userId, listing_id: listingId },
          { onConflict: 'user_id,listing_id', ignoreDuplicates: true },
        ),
      )
    },

    async remove(auth, listingId) {
      unwrap('favorites', await table(auth).delete().eq('user_id', auth.userId).eq('listing_id', listingId))
    },
  }
}
