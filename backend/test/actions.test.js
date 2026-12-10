// Favoris, comparaisons, annonces personnelles et tableau de bord
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { compareListings } from '../src/domain/comparison.js'
import { budgetSummary, recentActivity, rentsByDistrict } from '../src/domain/dashboard.js'
import { PROFILE, ROW } from './fixtures.js'
import {
  fakeComparisons, fakeFavorites, fakeListings, fakeProfiles, testApp, TOKEN, USER_ID,
} from './helpers.js'

const MINE = { ...ROW, id: '55555555-5555-4555-8555-555555555555', owner_id: USER_ID, title: 'Mon annonce' }
const OTHER = { ...ROW, id: '33333333-3333-4333-8333-333333333333', price: 900, surface: 90, lat: 36.88, lng: 10.245 }
const HIDDEN = { ...ROW, id: '66666666-6666-4666-8666-666666666666', status: 'draft', owner_id: 'autre' }
const UNKNOWN = '44444444-4444-4444-8444-444444444444'

function setup({ rows = [ROW, OTHER, MINE, HIDDEN], favorites = [], comparisons = [], options } = {}) {
  const repositories = {
    profiles: fakeProfiles({ id: USER_ID, ...PROFILE }),
    listings: fakeListings(rows, options),
    favorites: fakeFavorites(favorites),
    comparisons: fakeComparisons(comparisons),
  }
  const app = testApp(repositories)
  const call = (method, url, body) => {
    const req = request(app)[method](url).set('Authorization', `Bearer ${TOKEN}`)
    return body ? req.send(body) : req
  }
  return { app, call, ...repositories }
}

describe('accès', () => {
  it.each([
    ['get', '/api/favorites'], ['put', `/api/favorites/${ROW.id}`], ['get', '/api/comparisons'],
    ['post', '/api/listings'], ['delete', `/api/listings/${ROW.id}`], ['get', '/api/me/listings'],
    ['get', '/api/dashboard'],
  ])('%s %s exige une connexion', async (method, url) => {
    expect((await request(setup().app)[method](url)).status).toBe(401)
  })
})

describe('favoris', () => {
  it('ajoute, liste et retire un favori', async () => {
    const { call, favorites } = setup()
    expect((await call('put', `/api/favorites/${ROW.id}`)).status).toBe(204)
    expect((await call('put', `/api/favorites/${ROW.id}`)).status).toBe(204)
    const list = await call('get', '/api/favorites')
    expect(list.body.listings).toHaveLength(1)
    expect(list.body.listings[0]).toMatchObject({ id: ROW.id, is_favorite: true, total_cost: 520 })
    expect((await call('delete', `/api/favorites/${ROW.id}`)).status).toBe(204)
    expect(favorites.ids).toEqual([])
  })

  it.each([UNKNOWN, HIDDEN.id, 'abc'])('refuse une annonce invisible (%s)', async (id) => {
    const { call, favorites } = setup()
    expect((await call('put', `/api/favorites/${id}`)).status).toBe(404)
    expect(favorites.ids).toEqual([])
  })

  it('omet un favori devenu invisible', async () => {
    const { call } = setup({ favorites: [{ listing_id: HIDDEN.id }, { listing_id: OTHER.id }] })
    const res = await call('get', '/api/favorites')
    expect(res.body.listings.map((l) => l.id)).toEqual([OTHER.id])
  })

  it('est signalé dans la recherche et la fiche', async () => {
    const { call } = setup({ favorites: [{ listing_id: OTHER.id }] })
    const search = await call('get', '/api/listings?over_budget=show')
    expect(search.body.listings.find((l) => l.id === OTHER.id).is_favorite).toBe(true)
    expect(search.body.listings.find((l) => l.id === ROW.id).is_favorite).toBe(false)
    expect((await call('get', `/api/listings/${OTHER.id}`)).body.listing.is_favorite).toBe(true)
  })
})

describe('comparaisons', () => {
  it('compare dans l’ordre demandé, avec les points forts', async () => {
    const res = await setup().call('get', `/api/listings/compare?ids=${OTHER.id},${ROW.id}`)
    expect(res.status).toBe(200)
    expect(res.body.listings.map((l) => l.id)).toEqual([OTHER.id, ROW.id])
    expect(res.body.highlights).toEqual({
      lowest_total: ROW.id, best_score: ROW.id, nearest: ROW.id, largest: OTHER.id,
    })
    expect(res.body.summary.map((s) => s.key)).toEqual(['lowest_total', 'best_score', 'nearest', 'largest'])
    expect(res.body.summary[0]).toEqual({ key: 'lowest_total', name: expect.any(String), value: ROW.total_cost ?? expect.any(Number) })
  })

  it.each([
    ['une seule annonce', ROW.id],
    ['deux fois la même', `${ROW.id},${ROW.id}`],
    ['cinq annonces', Array(5).fill(0).map((_, i) => `${i}${ROW.id.slice(1)}`).join(',')],
    ['un identifiant illisible', `${ROW.id},abc`],
  ])('refuse %s', async (_, ids) => {
    expect((await setup().call('get', `/api/listings/compare?ids=${ids}`)).status).toBe(400)
  })

  it('répond 404 si une annonce n’est pas visible', async () => {
    const res = await setup().call('get', `/api/listings/compare?ids=${ROW.id},${HIDDEN.id}`)
    expect(res.status).toBe(404)
  })

  it('enregistre une comparaison et la retrouve', async () => {
    const { call } = setup()
    const saved = await call('post', '/api/comparisons', { listing_ids: [ROW.id, OTHER.id] })
    expect(saved.status).toBe(201)
    const history = await call('get', '/api/comparisons')
    expect(history.body).toMatchObject({ total: 1, comparisons: [{ listing_ids: [ROW.id, OTHER.id] }] })
  })

  it('n’enregistre pas une annonce inconnue', async () => {
    const { call, comparisons } = setup()
    const res = await call('post', '/api/comparisons', { listing_ids: [ROW.id, UNKNOWN] })
    expect(res.status).toBe(404)
    expect(comparisons.rows).toEqual([])
  })

  it('ne met rien en avant quand les valeurs sont égales ou inconnues', () => {
    const item = (id) => ({ id, total_cost: 500, distance_km: null, surface: 40, compatibility: { score: 80 } })
    expect(compareListings([item('a'), item('b')])).toEqual({ highlights: {}, summary: [] })
  })
})

describe('mes annonces', () => {
  const draft = { title: 'S+2 à louer', region: 'Sousse', price: 500 }

  it('liste ses annonces avec le nombre de consultations', async () => {
    const { call } = setup({ options: { counts: [{ listing_id: MINE.id, views: 7 }] } })
    const res = await call('get', '/api/me/listings')
    expect(res.body.listings).toHaveLength(1)
    expect(res.body.listings[0]).toMatchObject({ id: MINE.id, views: 7 })
    expect(res.body.listings[0]).not.toHaveProperty('owner_id')
  })

  it('reste disponible sans le comptage des consultations', async () => {
    const { call, listings } = setup()
    listings.viewCounts = async () => {
      throw new Error('fonction absente')
    }
    expect((await call('get', '/api/me/listings')).body.listings[0].views).toBeNull()
  })

  it('crée un brouillon par défaut', async () => {
    const { call, listings } = setup()
    const res = await call('post', '/api/listings', { ...draft, rooms: 2, district: '  ' })
    expect(res.status).toBe(201)
    expect(listings.writes[0][1]).toEqual({ ...draft, rooms: 2, bedrooms: 2, district: null, status: 'draft' })
    expect(res.body.listing).not.toHaveProperty('owner_id')
  })

  it.each([
    ['sans titre', { region: 'Sousse', price: 500 }],
    ['sans loyer', { title: 'Annonce', region: 'Sousse' }],
    ['avec un prix estimé', { ...draft, estimated_price: 400 }],
    ['avec une source', { ...draft, source: 'seed' }],
    ['avec un propriétaire imposé', { ...draft, owner_id: USER_ID }],
    ['avec une région inconnue', { ...draft, region: 'Grand Tunis' }],
    ['archivée dès la création', { ...draft, status: 'archived' }],
    ['avec une seule coordonnée', { ...draft, lat: 35.8 }],
    ['publiée sans surface', { ...draft, status: 'active' }],
  ])('refuse une annonce %s', async (_, body) => {
    const { call, listings } = setup()
    expect((await call('post', '/api/listings', body)).status).toBe(400)
    expect(listings.writes).toEqual([])
  })

  it('modifie et publie sa propre annonce', async () => {
    const { call, listings } = setup()
    const res = await call('patch', `/api/listings/${MINE.id}`, { price: 520, status: 'active' })
    expect(res.status).toBe(200)
    expect(res.body.listing.price).toBe(520)
    expect(listings.writes[0]).toEqual(['update', MINE.id, { price: 520, status: 'active' }])
  })

  it('ne change que les champs envoyés', async () => {
    const { call, listings } = setup()
    await call('patch', `/api/listings/${MINE.id}`, { title: 'Nouveau titre' })
    expect(listings.writes[0][2]).toEqual({ title: 'Nouveau titre' })
  })

  it('refuse de retirer la surface d’une annonce en ligne', async () => {
    const res = await setup().call('patch', `/api/listings/${MINE.id}`, { surface: null })
    expect(res.status).toBe(400)
  })

  it.each([
    ['patch', 403, OTHER.id], ['delete', 403, OTHER.id],
    ['patch', 404, HIDDEN.id], ['delete', 404, HIDDEN.id], ['delete', 404, UNKNOWN],
  ])('%s : %s sur l’annonce d’autrui ou inconnue', async (method, status, id) => {
    const { call, listings } = setup()
    const res = await call(method, `/api/listings/${id}`, method === 'patch' ? { price: 1 } : undefined)
    expect(res.status).toBe(status)
    expect(listings.writes).toEqual([])
  })

  it('supprime sa propre annonce', async () => {
    const { call } = setup()
    expect((await call('delete', `/api/listings/${MINE.id}`)).status).toBe(204)
    expect((await call('get', '/api/me/listings')).body.listings).toEqual([])
  })
})

describe('photos des annonces', () => {
  const mine = (n) => `${USER_ID}/00000000-0000-4000-8000-${String(n).padStart(12, '0')}.jpg`
  const foreign = '22222222-2222-4222-8222-222222222222/00000000-0000-4000-8000-000000000001.jpg'
  const patch = (call, photos) => call('patch', `/api/listings/${MINE.id}`, { photos })

  it('enregistre jusqu’à 10 photos de son dossier', async () => {
    const { call, listings } = setup()
    const photos = Array.from({ length: 10 }, (_, n) => mine(n))
    expect((await patch(call, photos)).status).toBe(200)
    expect(listings.writes[0][2]).toEqual({ photos })
  })

  it.each([
    ['11 photos', () => Array.from({ length: 11 }, (_, n) => mine(n))],
    ['deux fois la même', () => [mine(1), mine(1)]],
    ['un chemin quelconque', () => ['../../x.jpg']],
    ['un fichier non image', () => [`${USER_ID}/00000000-0000-4000-8000-000000000001.exe`]],
    ['une adresse web', () => ['https://exemple.tn/a.jpg']],
  ])('refuse %s', async (_, photos) => {
    const { call, listings } = setup()
    expect((await patch(call, photos())).status).toBe(400)
    expect(listings.writes).toEqual([])
  })

  it('refuse une photo du dossier d’une autre personne', async () => {
    const { call, listings } = setup()
    const res = await patch(call, [foreign])
    expect(res.status).toBe(400)
    expect(res.body.error.details).toEqual([{ field: 'photos', code: 'photo_not_own', params: {} }])
    expect(listings.writes).toEqual([])
    expect((await call('post', '/api/listings', { title: 'Annonce', region: 'Sousse', price: 500, photos: [foreign] })).status).toBe(400)
  })

  it('supprime les fichiers retirés de l’annonce', async () => {
    const { call, listings } = setup({ rows: [ROW, { ...MINE, photos: [mine(1), mine(2)] }] })
    await patch(call, [mine(2), mine(3)])
    expect(listings.removedPhotos).toEqual([mine(1)])
  })

  it('supprime les fichiers avec l’annonce, sans bloquer si la suppression échoue', async () => {
    const { call, listings } = setup({ rows: [ROW, { ...MINE, photos: [mine(1)] }] })
    listings.removePhotos = async () => {
      throw new Error('stockage indisponible')
    }
    expect((await call('delete', `/api/listings/${MINE.id}`)).status).toBe(204)
  })
})

describe('tableau de bord', () => {
  it('rassemble les chiffres de la personne', async () => {
    const view = (listing_id, viewed_at) => ({ listing_id, viewed_at })
    const { call } = setup({
      favorites: [{ listing_id: ROW.id, created_at: '2026-11-29T10:00:00Z' }],
      comparisons: [{ id: 'c', listing_ids: [ROW.id, OTHER.id], created_at: '2026-11-29T09:00:00Z' }],
      options: { userViews: [view(OTHER.id, '2026-11-29T12:00:00Z'), view(OTHER.id, '2026-11-28T12:00:00Z')] },
    })
    const res = await call('get', '/api/dashboard')
    expect(res.status).toBe(200)
    expect(res.body.stats).toEqual({ views: 1, favorites: 1, comparisons: 1, recommendations: 1 })
    expect(res.body.budget).toEqual({ favorites_average_rent: 480, favorites_average_total: 520, margin: 80 })
    // Sa propre annonce n'est pas recommandée
    expect(res.body.recommended.map((l) => l.id)).toEqual([ROW.id])
    expect(res.body.activity.map((e) => e.type)).toEqual(['view', 'favorite', 'comparison', 'view'])
  })

  it('compte le même nombre de recommandations que la recherche, quel que soit le score', async () => {
    const { call } = setup()
    const search = (await call('get', '/api/listings')).body
    const dashboard = (await call('get', '/api/dashboard')).body
    expect(dashboard.stats.recommendations).toBe(search.total)
    expect(dashboard.recommended.map((l) => l.id)).toEqual(search.listings.map((l) => l.id))
  })

  it('fonctionne pour un compte sans activité', async () => {
    const res = await setup({ rows: [] }).call('get', '/api/dashboard')
    expect(res.body.stats).toEqual({ views: 0, favorites: 0, comparisons: 0, recommendations: 0 })
    expect(res.body.budget.margin).toBeNull()
    expect(res.body.rents_by_district).toEqual([])
    expect(res.body.activity).toEqual([])
  })

  it('calcule les loyers moyens par quartier', () => {
    const rows = [{ district: 'B', price: 500 }, { district: 'B', price: 601 }, { district: 'A', price: 400 }, { price: 1 }]
    expect(rentsByDistrict(rows)).toEqual([
      { district: 'A', average: 400, count: 1 },
      { district: 'B', average: 551, count: 2 },
    ])
  })

  it('sépare un même quartier de deux gouvernorats et ignore les colocations', () => {
    const rows = [
      { district: 'Centre', region: 'Sfax', price: 400 },
      { district: 'Centre', region: 'Sousse', price: 600 },
      { district: 'Centre', region: 'Sousse', price: 800, property_type: 'colocation' },
      { district: 'Seul', region: 'Sfax', price: 300, property_type: 'colocation' },
    ]
    expect(rentsByDistrict(rows)).toEqual([
      { district: 'Centre (Sfax)', average: 400, count: 1 },
      { district: 'Centre (Sousse)', average: 600, count: 1 },
    ])
  })

  it('peut indiquer un dépassement de budget', () => {
    expect(budgetSummary(400, [{ price: 480, total_cost: 520 }]).margin).toBe(-120)
  })

  const activityOf = (views, favorites = []) =>
    recentActivity({
      favorites, comparisons: [], views, profile: {},
      listingsById: new Map([['a', { title: 'A' }], ['b', { title: 'B' }]]),
    })
  const seen = (listing_id, hour) => ({ listing_id, viewed_at: `2026-11-29T${hour}:00:00Z` })

  it('regroupe les consultations consécutives d’une même annonce', () => {
    const events = activityOf([seen('a', 15), seen('a', 14), seen('b', 13), seen('a', 12)])
    expect(events.map((e) => [e.type, e.name, e.count])).toEqual([
      ['view', 'A', 2],
      ['view', 'B', 1],
      ['view', 'A', 1],
    ])
    expect(events[0].date).toBe('2026-11-29T15:00:00Z')
  })

  it('ne regroupe pas au-delà d’une autre action', () => {
    const favorite = { listing_id: 'b', created_at: '2026-11-29T13:00:00Z' }
    const events = activityOf([seen('a', 14), seen('a', 12)], [favorite])
    expect(events.map((e) => e.type)).toEqual(['view', 'favorite', 'view'])
  })

  it('remplit la liste après regroupement', () => {
    const views = [seen('a', 20), seen('a', 19), seen('a', 18), seen('a', 17), seen('a', 16), seen('b', 15)]
    expect(activityOf(views).map((e) => e.count)).toEqual([5, 1])
  })

  it('mentionne la mise à jour du profil, pas les annonces retirées', () => {
    const events = recentActivity({
      favorites: [{ listing_id: 'retiree', created_at: '2026-11-29T10:00:00Z' }],
      comparisons: [], views: [], listingsById: new Map(),
      profile: { created_at: '2026-11-01T00:00:00Z', updated_at: '2026-11-29T00:00:00Z' },
    })
    expect(events.map((e) => e.type)).toEqual(['profile'])
  })
})
