import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'
import { fakeProfiles, ORIGIN, testApp, TOKEN, USER_ID } from './helpers.js'

const bearer = `Bearer ${TOKEN}`

describe('routes publiques', () => {
  it('répond sur /api/health sans connexion', async () => {
    const res = await request(testApp()).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok', ai: 'non_configuree' })
  })

  it('signale l’état du service IA sans jamais échouer', async () => {
    const up = await request(testApp({ checkAi: async () => true })).get('/api/health')
    const down = await request(testApp({ checkAi: async () => false })).get('/api/health')
    expect(up.body).toEqual({ status: 'ok', ai: 'ok' })
    expect(down.status).toBe(200)
    expect(down.body).toEqual({ status: 'ok', ai: 'injoignable' })
  })

  it('renvoie une erreur JSON pour une adresse inconnue', async () => {
    const res = await request(testApp()).get('/api/inconnue')
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('not_found')
  })

  it('autorise uniquement les origines configurées', async () => {
    const allowed = await request(testApp()).get('/api/health').set('Origin', ORIGIN)
    const other = await request(testApp()).get('/api/health').set('Origin', 'http://exemple.test')
    expect(allowed.headers['access-control-allow-origin']).toBe(ORIGIN)
    expect(other.headers['access-control-allow-origin']).toBeUndefined()
  })
})

describe('authentification', () => {
  it.each([
    ['aucun en-tête', undefined],
    ['un schéma différent', 'Basic abc'],
    ['un jeton vide', 'Bearer '],
    ['un jeton invalide', 'Bearer faux'],
  ])('refuse la requête avec %s, sans toucher à la base', async (_, header) => {
    const profiles = fakeProfiles()
    const call = request(testApp({ profiles })).get('/api/profile')
    const res = await (header ? call.set('Authorization', header) : call)
    expect(res.status).toBe(401)
    expect(profiles.calls).toEqual([])
  })

  it('refuse un jeton qui n’est pas celui d’une personne connectée', async () => {
    const verifyClaims = async () => ({ data: { claims: { sub: USER_ID, role: 'anon' } }, error: null })
    const res = await request(testApp({ verifyClaims })).get('/api/profile').set('Authorization', bearer)
    expect(res.status).toBe(401)
  })

  it('signale le service indisponible sans parler de session expirée', async () => {
    const verifyClaims = async () => ({ data: null, error: { name: 'AuthRetryableFetchError' } })
    const res = await request(testApp({ verifyClaims })).get('/api/profile').set('Authorization', bearer)
    expect(res.status).toBe(503)
    expect(res.body.error.code).toBe('auth_unavailable')
  })

  it('refuse le jeton si sa vérification échoue de façon inattendue', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const verifyClaims = async () => {
      throw new Error('Invalid alg claim')
    }
    const res = await request(testApp({ verifyClaims })).get('/api/profile').set('Authorization', bearer)
    expect(res.status).toBe(401)
    vi.restoreAllMocks()
  })
})

describe('profil', () => {
  const patch = (app, body) => request(app).patch('/api/profile').set('Authorization', bearer).send(body)

  it('renvoie le profil de la personne connectée', async () => {
    const profiles = fakeProfiles({ id: USER_ID, budget_max: 700 })
    const res = await request(testApp({ profiles })).get('/api/profile').set('Authorization', bearer)
    expect(res.status).toBe(200)
    expect(res.body.profile.budget_max).toBe(700)
    expect(profiles.calls).toEqual([['findById', { userId: USER_ID, token: TOKEN }]])
  })

  it('crée le profil s’il manque', async () => {
    const profiles = fakeProfiles()
    const res = await request(testApp({ profiles })).get('/api/profile').set('Authorization', bearer)
    expect(res.body.profile.id).toBe(USER_ID)
    expect(profiles.calls.map(([name]) => name)).toEqual(['findById', 'save'])
  })

  it('enregistre les préférences et les poids', async () => {
    const profiles = fakeProfiles({ id: USER_ID })
    const changes = {
      budget_max: 550, status: 'travailleur', furnished: 'oui', rooms: 'S+2', want_parking: true,
      w_price: 0, workplace_name: 'Université de Sfax', workplace_lat: 34.74, workplace_lng: 10.76,
    }
    const res = await patch(testApp({ profiles }), changes)
    expect(res.status).toBe(200)
    expect(profiles.calls[0][2]).toEqual(changes)
  })

  it('permet d’effacer le lieu d’étude ou de travail', async () => {
    const res = await patch(testApp(), { workplace_name: null, workplace_lat: null, workplace_lng: null })
    expect(res.status).toBe(200)
  })

  it.each([
    ['un statut inconnu', { status: 'admin' }],
    ['un poids supérieur à 10', { w_budget: 11 }],
    ['un budget négatif', { budget_max: -1 }],
    ['un budget sous forme de texte', { budget_max: '600' }],
    ['une préférence de pièces inconnue', { rooms: 'beaucoup' }],
    ['une latitude sans longitude', { workplace_lat: 36.8 }],
    ['une seule coordonnée effacée', { workplace_lat: null, workplace_lng: 10 }],
    ['un identifiant imposé', { id: 'autre' }],
    ['une colonne inconnue', { is_admin: true }],
    ['aucune modification', {}],
  ])('refuse %s', async (_, body) => {
    const profiles = fakeProfiles()
    const res = await patch(testApp({ profiles }), body)
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('invalid_request')
    expect(profiles.calls).toEqual([])
  })

  it('refuse un JSON mal formé', async () => {
    const res = await request(testApp())
      .patch('/api/profile')
      .set('Authorization', bearer)
      .set('Content-Type', 'application/json')
      .send('{ budget')
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('invalid_json')
  })

  it('ne dévoile pas le détail d’une erreur interne', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const profiles = {
      findById: async () => {
        throw new Error('détail confidentiel')
      },
    }
    const res = await request(testApp({ profiles })).get('/api/profile').set('Authorization', bearer)
    expect(res.status).toBe(500)
    expect(JSON.stringify(res.body)).not.toContain('confidentiel')
    vi.restoreAllMocks()
  })
})
