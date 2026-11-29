// Toutes les erreurs sortent sous la forme { error: { code, message, details? } }
import { HttpError } from '../lib/errors.js'

export function notFound() {
  throw new HttpError(404, 'not_found', 'Adresse inconnue.')
}

function toHttpError(error) {
  if (error instanceof HttpError) return error
  // Erreurs de lecture du corps de la requête (express.json)
  if (error.type === 'entity.parse.failed') {
    return new HttpError(400, 'invalid_json', 'Le corps de la requête n’est pas un JSON valide.')
  }
  if (error.type === 'entity.too.large') {
    return new HttpError(413, 'too_large', 'La requête est trop volumineuse.')
  }
  console.error(error)
  return new HttpError(500, 'server_error', 'Une erreur est survenue.')
}

// Express reconnaît un gestionnaire d'erreurs à ses quatre paramètres
export function errorHandler(error, req, res, next) {
  const { status, code, message, details } = toHttpError(error)
  res.status(status).json({ error: { code, message, details } })
}
