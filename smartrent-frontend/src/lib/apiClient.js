// Appels à l'API Express : jeton de connexion, erreurs et session expirée.
// Les accès extérieurs sont passés en paramètres (voir api.js), pour les tests.
import { ApiError } from './apiError'
import { devState } from './devState'

const unreachable = () =>
  new ApiError(0, 'network', 'Impossible de joindre l’API SmartRent. Vérifiez que le backend est lancé.')
const expired = () => new ApiError(401, 'unauthorized', 'Votre session a expiré. Reconnectez-vous.')

// refresh() renvoie 'renewed', 'expired' ou 'unreachable'
export function createApiClient({ baseUrl, getToken, refresh, signOut, fetcher = (...args) => fetch(...args) }) {
  async function send(path, method, body) {
    const token = await getToken()
    try {
      return await fetcher(baseUrl + path, {
        method,
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
          ...(body !== undefined && { 'Content-Type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw unreachable()
    }
  }

  async function request(method, path, body) {
    const simulated = method === 'GET' ? devState() : null
    if (simulated === 'chargement') return new Promise(() => {})
    if (simulated === 'erreur') throw new ApiError(500, 'simulated', 'Erreur simulée (?etat=erreur)')

    let response = await send(path, method, body)
    // Jeton refusé : un seul nouvel essai avec un jeton renouvelé
    if (response.status === 401) {
      const renewal = await refresh()
      if (renewal === 'unreachable') throw unreachable()
      if (renewal === 'expired') {
        await signOut()
        throw expired()
      }
      response = await send(path, method, body)
    }
    if (response.status === 204) return null

    const data = await response.json().catch(() => null)
    if (!response.ok || data === null) {
      const { code = 'server_error', message = 'Une erreur est survenue.', details } = data?.error ?? {}
      throw new ApiError(response.status, code, message, details)
    }
    return data
  }

  return {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body),
    put: (path, body) => request('PUT', path, body),
    patch: (path, body) => request('PATCH', path, body),
    delete: (path) => request('DELETE', path),
  }
}
