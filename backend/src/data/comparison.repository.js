// Table « comparisons »
import { unwrap } from './unwrap.js'

export function createComparisonRepository(gateway) {
  const table = ({ token }) => gateway.clientFor(token).from('comparisons')

  return {
    // Les plus récentes d'abord ; « total » compte toutes les comparaisons enregistrées
    async list(auth, limit) {
      const result = await table(auth)
        .select('id, listing_ids, created_at', { count: 'exact' })
        .eq('user_id', auth.userId)
        .order('created_at', { ascending: false })
        .limit(limit)
      return { comparisons: unwrap('comparisons', result), total: result.count ?? 0 }
    },

    async add(auth, listingIds) {
      return unwrap(
        'comparisons',
        await table(auth)
          .insert({ user_id: auth.userId, listing_ids: listingIds })
          .select('id, listing_ids, created_at')
          .single(),
      )
    },
  }
}
