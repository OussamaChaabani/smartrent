// Tables « listings » et « listing_views »
import { unwrap } from './unwrap.js'

// Au-delà, le classement devra être fait dans la base
export const MAX_RESULTS = 1000

export function createListingRepository(gateway) {
  return {
    async findActive({ token }, filters) {
      let query = gateway.clientFor(token).from('listings').select('*').eq('status', 'active')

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
    async findById({ token }, id) {
      return unwrap('listings', await gateway.clientFor(token).from('listings').select('*').eq('id', id).maybeSingle())
    },

    async addView({ token, userId }, listingId) {
      unwrap(
        'listing_views',
        await gateway.clientFor(token).from('listing_views').insert({ user_id: userId, listing_id: listingId }),
      )
    },
  }
}
