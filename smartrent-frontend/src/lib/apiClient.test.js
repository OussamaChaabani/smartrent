import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApiClient } from './apiClient'
import { ApiError } from './apiError'

afterEach(() => vi.unstubAllGlobals())

const reply = (status, body) => ({
  status,
  ok: status < 400,
  json: async () => {
    if (body === undefined) throw new SyntaxError('vide')
    return body
  },
})

function setup(replies, { renewal = 'renewed' } = {}) {
  let token = 'ancien'
  const fetcher = vi.fn(async () => {
    const next = replies.shift()
    if (next instanceof Error) throw next
    return next
  })
  const signOut = vi.fn()
  const refresh = vi.fn(async () => {
    token = 'nouveau'
    return renewal
  })
  const api = createApiClient({ baseUrl: 'http://api', getToken: async () => token, refresh, signOut, fetcher })
  return { api, fetcher, refresh, signOut }
}

describe('client de l’API', () => {
  it('envoie le jeton et le corps en JSON', async () => {
    const { api, fetcher } = setup([reply(200, { ok: true })])
    await expect(api.patch('/profile', { budget_max: 500 })).resolves.toEqual({ ok: true })
    expect(fetcher).toHaveBeenCalledWith('http://api/profile', {
      method: 'PATCH',
      headers: { Authorization: 'Bearer ancien', 'Content-Type': 'application/json' },
      body: '{"budget_max":500}',
    })
  })

  it('accepte une réponse sans contenu', async () => {
    await expect(setup([reply(204)]).api.delete('/favorites/1')).resolves.toBeNull()
  })

  it('transmet le message et les détails de l’API', async () => {
    const error = { code: 'invalid_request', message: 'Certaines valeurs sont invalides.', details: [{ field: 'price' }] }
    const call = setup([reply(400, { error })]).api.get('/x')
    await expect(call).rejects.toMatchObject({ status: 400, ...error })
    await expect(setup([reply(400, { error })]).api.get('/x')).rejects.toBeInstanceOf(ApiError)
  })

  it('refuse une réponse illisible', async () => {
    await expect(setup([reply(200)]).api.get('/x')).rejects.toMatchObject({ code: 'server_error' })
  })

  it('explique qu’il faut lancer le backend s’il est injoignable', async () => {
    const call = setup([new TypeError('Failed to fetch')]).api.get('/x')
    await expect(call).rejects.toMatchObject({ code: 'network', message: expect.stringContaining('backend') })
  })

  it('renouvelle le jeton refusé puis réessaie', async () => {
    const { api, fetcher, signOut } = setup([reply(401, {}), reply(200, { ok: true })])
    await expect(api.get('/x')).resolves.toEqual({ ok: true })
    expect(fetcher.mock.calls[1][1].headers.Authorization).toBe('Bearer nouveau')
    expect(signOut).not.toHaveBeenCalled()
  })

  it('déconnecte si la session ne peut plus être renouvelée', async () => {
    const { api, signOut } = setup([reply(401, {})], { renewal: 'expired' })
    await expect(api.get('/x')).rejects.toMatchObject({ status: 401 })
    expect(signOut).toHaveBeenCalledOnce()
  })

  it('garde la session hors connexion', async () => {
    const { api, signOut } = setup([reply(401, {})], { renewal: 'unreachable' })
    await expect(api.get('/x')).rejects.toMatchObject({ code: 'network' })
    expect(signOut).not.toHaveBeenCalled()
  })

  it('ne boucle pas si l’API refuse aussi le nouveau jeton', async () => {
    const error = { code: 'unauthorized', message: 'Session invalide.' }
    const { api, fetcher, signOut } = setup([reply(401, { error }), reply(401, { error })])
    await expect(api.get('/x')).rejects.toMatchObject({ code: 'unauthorized' })
    expect(fetcher).toHaveBeenCalledTimes(2)
    expect(signOut).not.toHaveBeenCalled()
  })

  it('simule une erreur en développement, en lecture seulement', async () => {
    vi.stubGlobal('window', { location: { search: '?etat=erreur' } })
    const { api } = setup([reply(204)])
    await expect(api.get('/x')).rejects.toMatchObject({ code: 'simulated' })
    await expect(api.put('/x')).resolves.toBeNull()
  })
})
