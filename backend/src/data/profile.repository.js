// Table « profiles »
import { unwrap } from './unwrap.js'

export function createProfileRepository(gateway) {
  return {
    async findById({ token, userId }) {
      return unwrap('profiles', await gateway.clientFor(token).from('profiles').select('*').eq('id', userId).maybeSingle())
    },

    // Crée la ligne si elle manque ; sinon ne modifie que les colonnes fournies
    async save({ token, userId }, changes) {
      return unwrap(
        'profiles',
        await gateway
          .clientFor(token)
          .from('profiles')
          .upsert({ ...changes, id: userId })
          .select()
          .single(),
      )
    },
  }
}
