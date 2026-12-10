import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'
import { PROFILE, ROW } from './fixtures.js'
import { fakeListings, fakeProfiles, testApp, TOKEN, USER_ID } from './helpers.js'

const OTHER = { ...ROW, id: '33333333-3333-4333-8333-333333333333', price: 900, lat: 36.88, lng: 10.245 }

function setup({ rows = [OTHER, ROW], profile = {} } = {}) {
  const listings = fakeListings(rows)
  const app = testApp({ listings, profiles: fakeProfiles({ id: USER_ID, ...PROFILE, ...profile }) })
  const get = (url) => request(app).get(url).set('Authorization', `Bearer ${TOKEN}`)
  return { app, listings, get }
}

describe('recherche', () => {
  it('exige une connexion', async () => {
    const { app } = setup()
    expect((await request(app).get('/api/listings')).status).toBe(401)
    expect((await request(app).get('/api/places')).status).toBe(401)
  })

  it('classe par compatibilité et rappelle les critères', async () => {
    const res = await setup().get('/api/listings?over_budget=show')
    expect(res.status).toBe(200)
    expect(res.body.listings.map((l) => l.id)).toEqual([ROW.id, OTHER.id])
    expect(res.body.total).toBe(2)
    expect(res.body.context).toMatchObject({ place: 'Université de la Manouba', has_location: true, region: 'Grand Tunis' })
    expect(res.body.context.place_lat).toEqual(expect.any(Number))
    expect(res.body.context.place_lng).toEqual(expect.any(Number))
    expect(res.body.listings[0]).toMatchObject({ distance_km: 0, total_cost: 520 })
    expect(res.body.listings[0].compatibility.details).toHaveLength(5)
  })

  it('applique la région du profil par défaut, et aucun autre critère', async () => {
    const { get, listings } = setup()
    await get('/api/listings')
    expect(listings.calls[0].regions).toEqual(['Tunis', 'Ariana', 'Ben Arous', 'Manouba'])
    expect(listings.calls[0].price_max).toBeUndefined()
    expect(listings.calls[0].equipments).toEqual([])
  })

  it('transmet les filtres demandés', async () => {
    const { get, listings } = setup()
    const query = 'region=Sfax&price_max=500&surface_min=30&bedrooms=2&furnished=non&parking=true&elevator=false'
    expect((await get(`/api/listings?${query}`)).status).toBe(200)
    expect(listings.calls[0]).toMatchObject({
      regions: ['Sfax'], price_max: 500, surface_min: 30, bedrooms: 2, furnished: false, equipments: ['parking'],
    })
  })

  it('ne restreint pas la région pour « Toute la Tunisie »', async () => {
    const { get, listings } = setup({ profile: { region: 'Toute la Tunisie' } })
    await get('/api/listings')
    expect(listings.calls[0].regions).toBeNull()
  })

  it('filtre par distance au lieu du profil', async () => {
    const res = await setup().get('/api/listings?distance_max_km=3')
    expect(res.body.listings.map((l) => l.id)).toEqual([ROW.id])
    expect(res.body.total).toBe(1)
  })

  it('signale un lieu manquant sans appliquer le filtre de distance', async () => {
    const { get } = setup({ profile: { workplace_lat: null, workplace_lng: null } })
    const res = await get('/api/listings?distance_max_km=3&over_budget=show')
    expect(res.body.total).toBe(2)
    expect(res.body.warnings).toEqual(['location_missing'])
    expect(res.body.context.place).toBeNull()
  })

  it('masque par défaut les annonces au-dessus du budget et en donne le nombre', async () => {
    const res = await setup().get('/api/listings')
    expect(res.body.listings.map((l) => l.id)).toEqual([ROW.id])
    expect(res.body).toMatchObject({ total: 1, hidden_over_budget: 1 })
    expect(res.body.context.budget_max).toBe(600)
  })

  it('affiche tout avec over_budget=show, et un loyer maximum choisi remplace le budget', async () => {
    const { get } = setup()
    expect(await get('/api/listings?over_budget=show').then((r) => r.body)).toMatchObject({ total: 2, hidden_over_budget: 0 })
    expect(await get('/api/listings?price_max=1000').then((r) => r.body)).toMatchObject({ total: 2, hidden_over_budget: 0 })
    expect((await get('/api/listings?over_budget=hide')).status).toBe(400)
  })

  it('trie et pagine', async () => {
    const res = await setup().get('/api/listings?sort=price&page=2&limit=1&over_budget=show')
    expect(res.body.listings.map((l) => l.price)).toEqual([900])
    expect(res.body).toMatchObject({ total: 2, page: 2, limit: 1 })
  })

  it.each([
    'price_max=abc', 'price_max=', 'bedrooms=4', 'region=Paris', 'sort=surface', 'parking=oui', 'limit=500',
    'owner_id=x', 'price_max=1&price_max=2',
  ])('refuse « %s »', async (query) => {
    const { get, listings } = setup()
    expect((await get(`/api/listings?${query}`)).status).toBe(400)
    expect(listings.calls).toEqual([])
  })
})

describe('fiche d’une annonce', () => {
  it('renvoie le score, le coût et enregistre la consultation', async () => {
    const { get, listings } = setup()
    const res = await get(`/api/listings/${ROW.id}`)
    expect(res.status).toBe(200)
    expect(res.body.listing).toMatchObject({ id: ROW.id, is_owner: false })
    expect(res.body.listing).not.toHaveProperty('owner_id')
    expect(listings.views).toEqual([[USER_ID, ROW.id]])
  })

  it('n’enregistre pas la consultation de sa propre annonce', async () => {
    const { get, listings } = setup({ rows: [{ ...ROW, owner_id: USER_ID }] })
    await get(`/api/listings/${ROW.id}`)
    expect(listings.views).toEqual([])
  })

  it('reste disponible si la consultation ne peut pas être enregistrée', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { get, listings } = setup()
    listings.addView = async () => {
      throw new Error('indisponible')
    }
    expect((await get(`/api/listings/${ROW.id}`)).status).toBe(200)
    vi.restoreAllMocks()
  })

  it.each(['44444444-4444-4444-8444-444444444444', 'abc'])('répond 404 pour « %s »', async (id) => {
    const res = await setup().get(`/api/listings/${id}`)
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('listing_not_found')
  })
})

describe('lieux', () => {
  it('liste les régions et les lieux de référence', async () => {
    const res = await setup().get('/api/places')
    expect(res.body.regions).toHaveLength(26)
    expect(res.body.places.find((p) => p.id === 'universite-universite-de-la-manouba')).toMatchObject({
      lat: 36.811, lng: 10.061,
    })
  })
})
