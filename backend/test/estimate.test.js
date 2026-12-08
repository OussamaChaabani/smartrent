import { describe, expect, it } from 'vitest'
import { readConfig } from '../src/config/env.js'
import { createAiClient } from '../src/data/aiClient.js'
import { hasEquipment, toAiInput, toColumns } from '../src/domain/estimate.js'
import { createEstimator } from '../src/services/estimate.service.js'
import { evaluateListing } from '../src/domain/listing.js'
import { compatibility } from '../src/domain/score.js'
import { fakeListings, testApp, TOKEN, USER_ID } from './helpers.js'

const OK = { available: true, estimated_price: 812.4, range_low: 650.2, range_high: 990.6, price_gap_pct: 10.5, price_flag: 'ok' }
const NO = { available: false, reason: 'type_non_couvert' }
const NOW = new Date('2026-12-09T10:00:00Z')

describe('domaine', () => {
  it('prépare la demande sans valeurs vides', () => {
    expect(toAiInput({ property_type: 'studio', region: 'Tunis', surface: null, price: 500, title: 'x', parking: true }))
      .toEqual({ property_type: 'studio', region: 'Tunis', price: 500, parking: true })
  })
  it('arrondit une estimation disponible', () => {
    expect(toColumns(OK, NOW)).toMatchObject({ estimated_price: 812, estimate_low: 650, estimate_high: 991, estimate_status: 'ok', estimated_at: NOW.toISOString() })
  })
  it('garde la raison d’une estimation non disponible', () => {
    expect(toColumns({ ...OK, district_known: true }, NOW).estimate_status).toBe('ok')
    expect(toColumns({ ...OK, district_known: null }, NOW).estimate_status).toBe('ok')
    expect(toColumns({ ...OK, district_known: false }, NOW)).toMatchObject({ estimate_status: 'ok_quartier_peu_represente', estimated_price: 812 })
    expect(toColumns(NO, NOW)).toMatchObject({ estimated_price: null, price_flag: null, estimate_status: 'type_non_couvert' })
  })
  it('détecte l’absence d’équipement', () => {
    expect(hasEquipment({ furnished: false, parking: false })).toBe(false)
    expect(hasEquipment({ elevator: true })).toBe(true)
  })
})

describe('client IA', () => {
  const reply = (status, body) => async () => ({ ok: status < 300, status, json: async () => body })
  it('envoie la clé et lit la réponse', async () => {
    let seen
    const ai = createAiClient({ url: 'http://ia/', key: 'k', fetchImpl: async (url, init) => ((seen = [url, init]), reply(200, OK)()) })
    expect(await ai.predict({ region: 'Tunis' })).toEqual(OK)
    expect(seen[0]).toBe('http://ia/predict')
    expect(seen[1].headers['X-API-Key']).toBe('k')
  })
  it('sait si le service répond', async () => {
    const calls = []
    const up = createAiClient({ url: 'http://ia/', key: 'k', fetchImpl: async (url, init) => (calls.push([url, init]), { ok: true }) })
    expect(await up.isAlive()).toBe(true)
    expect(calls[0][0]).toBe('http://ia/health')
    expect(calls[0][1].headers).toBeUndefined()
    expect(await createAiClient({ url: 'http://ia', key: 'k', fetchImpl: reply(503, {}) }).isAlive()).toBe(false)
    expect(await createAiClient({ url: 'http://ia', key: 'k', fetchImpl: async () => { throw new Error('refus') } }).isAlive()).toBe(false)
  })
  it.each([[reply(503, {})], [reply(200, { x: 1 })], [async () => { throw new Error('refus') }]])('échoue proprement', async (fetchImpl) => {
    await expect(createAiClient({ url: 'http://ia', key: 'k', fetchImpl }).predict({})).rejects.toThrow(/Service IA/)
  })
})

describe('estimateur', () => {
  const setup = (results) => {
    const saved = []
    const rows = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
    const ai = { predict: async () => { const r = results.shift(); if (r instanceof Error) throw r; return r } }
    const estimates = { save: async (id, c) => saved.push([id, c]), listAll: async () => rows }
    return { saved, estimator: createEstimator({ ai, estimates, now: () => NOW }) }
  }
  it('recalcule tout et continue après un échec', async () => {
    const { estimator, saved } = setup([OK, new Error('panne'), NO])
    const errors = []
    expect(await estimator.refreshAll((id) => errors.push(id))).toEqual({ ok: 1, unavailable: 1, failed: 1 })
    expect(errors).toEqual(['b'])
    expect(saved.map(([id]) => id)).toEqual(['a', 'c'])
  })
  it('ne recalcule que si un champ utile change', () => {
    const { estimator } = setup([])
    expect(estimator.needsRefresh({ estimate_status: 'ok' }, { title: 'x' })).toBe(false)
    expect(estimator.needsRefresh({ estimate_status: 'ok' }, { price: 1 })).toBe(true)
    expect(estimator.needsRefresh({ estimate_status: null }, { title: 'x' })).toBe(true)
  })
})

describe('configuration de l’estimation', () => {
  const base = { SUPABASE_URL: 'https://e.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_e' }
  it('est désactivée sans les deux clés', () => {
    expect(readConfig(base).estimation).toBeNull()
    expect(readConfig({ ...base, SUPABASE_SECRET_KEY: 'sb_secret_x' }).estimation).toBeNull()
  })
  it('est activée avec les deux clés', () => {
    const config = readConfig({ ...base, SUPABASE_SECRET_KEY: 'sb_secret_x', AI_SERVICE_KEY: 'k' })
    expect(config.estimation.ai.url).toBe('http://127.0.0.1:8000')
  })
  it('refuse une clé secrète invalide sans la recopier', () => {
    expect(() => readConfig({ ...base, SUPABASE_SECRET_KEY: 'sb_publishable_zzz' })).toThrow(/clé secrète/)
    expect(() => readConfig({ ...base, SUPABASE_SECRET_KEY: 'sb_publishable_zzz' })).not.toThrow(/zzz/)
  })
})

describe('annonces avec estimation', () => {
  const MINE = { id: '22222222-2222-4222-8222-222222222222', owner_id: USER_ID, status: 'active', title: 'S+2', region: 'Tunis', price: 700, surface: 60, estimate_status: 'ok' }
  const run = async (method, path, body, estimator) => {
    const listings = fakeListings([MINE])
    const { default: request } = await import('supertest')
    const res = await request(testApp({ listings, estimator }))[method](path).set('Origin', 'http://localhost:5173').set('Authorization', `Bearer ${TOKEN}`).send(body)
    return { res, listings }
  }
  const estimator = (over = {}) => ({
    calls: [],
    needsRefresh: () => true,
    async refresh(listing) { this.calls.push(listing.id); return { estimated_price: 800, estimate_status: 'ok' } },
    ...over,
  })

  it('estime à la publication', async () => {
    const e = estimator()
    const { res } = await run('post', '/api/listings', { title: 'Nouveau', region: 'Tunis', price: 600, surface: 50, status: 'active' }, e)
    expect(res.status).toBe(201)
    expect(res.body.listing).toMatchObject({ estimated_price: 800, estimate_status: 'ok' })
    expect(e.calls).toHaveLength(1)
  })
  it('estime à la modification', async () => {
    const e = estimator()
    const { res } = await run('patch', `/api/listings/${MINE.id}`, { price: 650 }, e)
    expect(res.body.listing.estimated_price).toBe(800)
  })
  it('enregistre l’annonce même si l’estimation échoue', async () => {
    const e = estimator({ refresh: async () => { throw new Error('panne') } })
    const { res } = await run('patch', `/api/listings/${MINE.id}`, { price: 650 }, e)
    expect(res.status).toBe(200)
    expect(res.body.listing.price).toBe(650)
  })
  it('fonctionne sans estimateur', async () => {
    expect((await run('patch', `/api/listings/${MINE.id}`, { price: 650 }, null)).res.status).toBe(200)
  })
})

describe('annonce sans équipement indiqué', () => {
  const base = { id: 'x', price: 900, estimated_price: 500, price_gap_pct: '80.0', price_flag: 'high', created_at: '2026-12-01T00:00:00Z' }
  const profile = { budget_max: 1000 }

  it('ne présente pas « au-dessus de l’estimation »', () => {
    const view = evaluateListing(base, profile, 'u')
    expect(view).toMatchObject({ price_flag: null, price_gap_pct: null, equipment_declared: false, estimated_price: 500 })
  })
  it('garde le drapeau quand un équipement est coché', () => {
    const view = evaluateListing({ ...base, parking: true }, profile, 'u')
    expect(view).toMatchObject({ price_flag: 'high', price_gap_pct: 80, equipment_declared: true })
  })
  it('n’entre pas dans le score', () => {
    const { ignored } = compatibility(base, profile, null)
    expect(ignored).toContainEqual({ key: 'price', reason: 'equipment_missing' })
  })
})
