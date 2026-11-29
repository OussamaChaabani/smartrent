// Exige un jeton Supabase valide : « Authorization: Bearer <jeton> »
import { HttpError } from '../lib/errors.js'

const refused = () => new HttpError(401, 'unauthorized', 'Session invalide ou expirée. Reconnectez-vous.')
const unavailable = () =>
  new HttpError(503, 'auth_unavailable', 'Le service de connexion est momentanément indisponible.')

export function requireAuth(verifyClaims) {
  return async (req, res, next) => {
    const token = /^Bearer (\S+)$/i.exec(req.get('authorization') ?? '')?.[1]
    if (!token) throw new HttpError(401, 'unauthorized', 'Connexion requise.')

    let result
    try {
      result = await verifyClaims(token)
    } catch (error) {
      console.error('Vérification du jeton impossible :', error.message)
      throw refused()
    }
    // Supabase injoignable : ce n'est pas la session qui est en cause
    if (result.error?.name === 'AuthRetryableFetchError') throw unavailable()

    const claims = result.data?.claims
    if (result.error || !claims?.sub || claims.role !== 'authenticated') throw refused()

    req.auth = { userId: claims.sub, token }
    next()
  }
}
