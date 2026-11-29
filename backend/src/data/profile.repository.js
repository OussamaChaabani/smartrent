// Table « profiles »
import { HttpError } from '../lib/errors.js'

// Le détail de l'erreur reste dans les journaux du serveur
function unwrap({ data, error }) {
  if (error) {
    console.error('Erreur Supabase (profiles) :', error.code, error.message)
    throw new HttpError(502, 'database_error', 'La base de données est momentanément indisponible.')
  }
  return data
}

export function createProfileRepository(gateway) {
  return {
    async findById({ token, userId }) {
      return unwrap(await gateway.clientFor(token).from('profiles').select('*').eq('id', userId).maybeSingle())
    },

    // Crée la ligne si elle manque ; sinon ne modifie que les colonnes fournies
    async save({ token, userId }, changes) {
      return unwrap(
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
