// Tables « listings » et « listing_views »
import { unwrap } from './unwrap.js'

// Au-delà, le classement devra être fait dans la base
export const MAX_RESULTS = 1000

export function createListingRepository(gateway) {
  const table = ({ token }) => gateway.clientFor(token).from('listings')
  const views = ({ token }) => gateway.clientFor(token).from('listing_views')

  return {
    async findActive(auth, filters) {
      let query = table(auth).select('*').eq('status', 'active')

      if (filters.regions) query = query.in('region', filters.regions)
      if (filters.price_max !== undefined) query = query.lte('price', filters.price_max)
      if (filters.surface_min !== undefined) query = query.gte('surface', filters.surface_min)
      // « 3 » signifie 3 chambres et plus
      if (filters.bedrooms === 3) query = query.gte('bedrooms', 3)
      else if (filters.bedrooms !== undefined) query = query.eq('bedrooms', filters.bedrooms)
      if (filters.furnished !== undefined) query = query.eq('furnished', filters.furnished)
      for (const column of filters.equipments) query = query.eq(column, true)

      return unwrap('listings', await query.order('created_at', { ascending: false }).limit(MAX_RESULTS))
    },

    // Les règles RLS limitent aux annonces actives et à celles de la personne
    async findById(auth, id) {
      return unwrap('listings', await table(auth).select('*').eq('id', id).maybeSingle())
    },

    async findByIds(auth, ids) {
      if (!ids.length) return []
      return unwrap('listings', await table(auth).select('*').in('id', ids))
    },

    async findByOwner(auth) {
      return unwrap(
        'listings',
        await table(auth).select('*').eq('owner_id', auth.userId).order('created_at', { ascending: false }),
      )
    },

    async insert(auth, values) {
      return unwrap('listings', await table(auth).insert({ ...values, owner_id: auth.userId }).select('*').single())
    },

    // null : aucune annonce de cette personne avec cet identifiant
    async update(auth, id, changes) {
      return unwrap(
        'listings',
        await table(auth).update(changes).eq('id', id).eq('owner_id', auth.userId).select('*').maybeSingle(),
      )
    },

    async remove(auth, id) {
      unwrap('listings', await table(auth).delete().eq('id', id).eq('owner_id', auth.userId))
    },

    // Supprime des fichiers du bucket (règles RLS : seulement son propre dossier)
    async removePhotos({ token }, paths) {
      const { error } = await gateway.clientFor(token).storage.from('listing-photos').remove(paths)
      if (error) throw new Error(error.message)
    },

    // Totaux par annonce de la personne (fonction de supabase/phase3c.sql)
    async viewCounts({ token }) {
      return unwrap('listing_views', await gateway.clientFor(token).rpc('my_listing_view_counts'))
    },

    // Dernières consultations faites par la personne
    async viewsByUser(auth) {
      return unwrap(
        'listing_views',
        await views(auth)
          .select('listing_id, viewed_at')
          .eq('user_id', auth.userId)
          .order('viewed_at', { ascending: false })
          .limit(MAX_RESULTS),
      )
    },

    async addView(auth, listingId) {
      unwrap('listing_views', await views(auth).insert({ user_id: auth.userId, listing_id: listingId }))
    },
  }
}
