import { HttpError } from '../lib/errors.js'

// Le détail de l'erreur reste dans les journaux du serveur
export function unwrap(table, { data, error }) {
  if (error) {
    console.error(`Erreur Supabase (${table}) :`, error.code, error.message)
    throw new HttpError(502, 'database_error', 'La base de données est momentanément indisponible.')
  }
  return data
}
