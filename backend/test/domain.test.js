import { describe, expect, it } from 'vitest'
import { findDistrict, PLACES, slugify } from '../src/constants/places.js'
import { GOVERNORATES, governoratesFor } from '../src/constants/regions.js'
import { monthlyCost, transportCost } from '../src/domain/cost.js'
import { distanceKm } from '../src/domain/geo.js'
import { evaluateListing, sortListings } from '../src/domain/listing.js'
import { compareListings } from '../src/domain/comparison.js'
import { compatibility } from '../src/domain/score.js'
import { PROFILE, ROW } from './fixtures.js'

const detail = (result, key) => result.details.find((d) => d.key === key)
const score = (listing = {}, profile = {}, km = 2) =>
  compatibility({ ...ROW, ...listing }, { ...PROFILE, ...profile }, km)

describe('lieux et régions', () => {
  it('couvre les 24 gouvernorats avec leur chef-lieu', () => {
    expect(GOVERNORATES).toHaveLength(24)
    const capitals = PLACES.filter((p) => p.type === 'gouvernorat')
    expect(capitals.map((p) => p.name)).toEqual(GOVERNORATES)
  })

  it('a des identifiants uniques, des régions connues et des positions en Tunisie', () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length)
    for (const place of PLACES) {
      expect(GOVERNORATES, place.name).toContain(place.region)
      expect(place.lat, place.name).toBeGreaterThan(30)
      expect(place.lat, place.name).toBeLessThan(37.6)
      expect(place.lng, place.name).toBeGreaterThan(7.5)
      expect(place.lng, place.name).toBeLessThan(11.7)
    }
  })

  it('propose des quartiers dans les grandes villes hors Grand Tunis', () => {
    for (const region of ['Sousse', 'Sfax', 'Monastir', 'Nabeul', 'Bizerte', 'Gabès', 'Kairouan']) {
      expect(PLACES.filter((p) => p.type === 'quartier' && p.region === region).length, region).toBeGreaterThan(1)
    }
  })

  it('n’a pas deux quartiers de même nom', () => {
    const names = PLACES.filter((p) => p.type === 'quartier').map((p) => slugify(p.name))
    expect(new Set(names).size).toBe(names.length)
  })

  it.each(['Université de la Manouba', 'Université de Sousse', 'Université de Monastir', 'Université de Sfax',
    'Université de Gabès', 'Université de Gafsa', 'Université de Jendouba', 'Université de Kairouan',
    'Université de Tunis'])('contient « %s »', (name) => {
    expect(PLACES.map((p) => p.name)).toContain(name)
  })

  it('retrouve un quartier sans tenir compte des accents ni des majuscules', () => {
    expect(findDistrict('cite ghazela')?.name).toBe('Cité Ghazela')
    expect(findDistrict('Quartier inconnu')).toBeNull()
    expect(findDistrict(null)).toBeNull()
  })

  it('étend « Grand Tunis » à quatre gouvernorats', () => {
    expect(governoratesFor('Grand Tunis')).toEqual(['Tunis', 'Ariana', 'Ben Arous', 'Manouba'])
    expect(governoratesFor('Sfax')).toEqual(['Sfax'])
    expect(governoratesFor('Toute la Tunisie')).toBeNull()
  })
})

describe('distance et coût global', () => {
  it('mesure la distance à vol d’oiseau', () => {
    expect(distanceKm({ lat: 36.8065, lng: 10.1815 }, { lat: 35.8256, lng: 10.636 })).toBeCloseTo(116, 0)
    expect(distanceKm(ROW, ROW)).toBe(0)
  })

  it.each([[0, 0], [0.4, 0], [0.5, 14], [1.8, 23], [5, 45], [40, 120]])('transport à %s km : %s DT', (km, cost) => {
    expect(transportCost(km)).toBe(cost)
  })

  it('additionne loyer, transport selon la distance et charges de l’annonce', () => {
    expect(monthlyCost({ price: 480, charges_est: 40, transport_cost_est: 99 }, 5)).toEqual({
      transport_cost_est: 45, transport_source: 'distance', charges_est: 40, charges_source: 'listing', total_cost: 565,
    })
  })

  it('sans distance, reprend le transport de l’annonce et 40 DT de charges', () => {
    expect(monthlyCost({ price: 500, transport_cost_est: 30 }, null)).toMatchObject({
      transport_source: 'listing', charges_est: 40, charges_source: 'default', total_cost: 570,
    })
    expect(monthlyCost({ price: 500 }, null)).toMatchObject({
      transport_cost_est: null, transport_source: 'unknown', total_cost: 540,
    })
  })
})

describe('score de compatibilité', () => {
  it('donne 100 quand tout est respecté, tout près et sans surcoût', () => {
    const result = score({}, {}, 0)
    expect(result.score).toBe(100)
    expect(result.details.map((d) => d.key)).toEqual(['budget', 'distance', 'surface', 'equipment', 'price'])
    expect(result.ignored).toEqual([])
  })

  describe('plafond quand la distance ou la surface vaut 0', () => {
    const far = { distance_max_km: 12 }
    it('limite le score à 40 % (distance 131,9 km pour 12 km max, surface 28 m² pour 101 m² min)', () => {
      const result = score({ surface: 28 }, { ...far, surface_min: 101 }, 131.9)
      expect(result.cap).toEqual({ code: 'hard_fail', limit: 40, params: { failed: ['distance', 'surface'] } })
      expect(result.score).toBe(40)
    })
    it('plafonne aussi pour une seule distance trop grande', () => {
      const result = score({}, far, 40)
      expect(result.score).toBe(40)
      expect(result.cap.params.failed).toEqual(['distance'])
    })
    it('ne touche pas un score déjà sous le plafond ni un logement correct', () => {
      expect(score({}, {}, 1).cap).toBeNull()
      const low = score({ price: 1200 }, { ...far }, 40)
      expect(low.score).toBeLessThanOrEqual(40)
    })
    it('ignore un critère dont le poids est nul', () => {
      const result = score({}, { ...far, w_distance: 0 }, 40)
      expect(result.cap).toBeNull()
    })
  })

  it.each([[600, 100], [750, 50], [900, 0], [1200, 0]])('budget : loyer %s DT → %s', (price, expected) => {
    expect(detail(score({ price }), 'budget').score).toBe(expected)
  })

  it.each([[0, 100], [2.5, 85], [5, 70], [7.5, 35], [10, 0], [30, 0]])('distance %s km → %s', (km, expected) => {
    expect(detail(score({}, {}, km), 'distance').score).toBe(expected)
  })

  it.each([[40, 100], [30, 50], [20, 0], [10, 0]])('surface %s m² → %s', (surface, expected) => {
    expect(detail(score({ surface }), 'surface').score).toBe(expected)
  })

  it.each([[200, 70], [324, 70], [325, 100], [400, 100], [500, 100], [650, 40], [750, 0]])('prix %s DT pour 500 estimés → %s', (price, expected) => {
    expect(detail(score({ price, estimated_price: 500, furnished: true }), 'price').score).toBe(expected)
  })

  it('présente un écart de prix par un code neutre, sans accuser', () => {
    const codes = [200, 460, 500, 700].map((price) => detail(score({ price, estimated_price: 500, furnished: true }), 'price').code)
    expect(codes).toEqual(['price_far_below', 'price_below', 'price_consistent', 'price_above'])
    expect(codes.join(' ')).not.toMatch(/fraud|scam|suspect/i)
  })

  it('ne renvoie aucun texte : seulement des codes et des paramètres', () => {
    const result = score({ price: 600, estimated_price: 500, furnished: true, parking: false }, { want_parking: true }, 2)
    for (const d of result.details) expect(d).not.toHaveProperty('label')
    expect(detail(result, 'equipment').params).toMatchObject({ missing: ['parking'] })
  })

  it('compte les équipements, l’ameublement et les pièces souhaités', () => {
    const result = score({ parking: false, rooms: 2 }, { want_parking: true, rooms: 'S+1' })
    expect(detail(result, 'equipment')).toMatchObject({
      score: 50, code: 'equipment_partial', params: { met: ['transport', 'furnished'], missing: ['parking', 'S+1'] },
    })
  })

  it('ignore les critères sans donnée et l’explique', () => {
    const result = score(
      { surface: null, estimated_price: null },
      { want_transport: false, furnished: 'peu_importe' },
      null,
    )
    expect(result.details.map((d) => d.key)).toEqual(['budget'])
    expect(result.ignored).toEqual([
      { key: 'distance', reason: 'location_missing' },
      { key: 'surface', reason: 'surface_missing' },
      { key: 'equipment', reason: 'no_preference' },
      { key: 'price', reason: 'estimate_missing' },
    ])
    expect(result.score).toBe(100)
  })

  it('pondère les notes par les poids du profil', () => {
    const weights = { w_budget: 10, w_distance: 0, w_surface: 0, w_equipment: 0, w_price: 0 }
    expect(score({ price: 750 }, weights).score).toBe(50)
  })

  it('compte les critères à égalité si tous les poids sont nuls', () => {
    const zero = { w_budget: 0, w_distance: 0, w_surface: 0, w_equipment: 0, w_price: 0 }
    // 0 (budget) + 100 × 4
    expect(score({ price: 900, estimated_price: 900 }, zero, 0).score).toBe(80)
  })
})

describe('annonce évaluée et tri', () => {
  it('utilise la position du quartier quand l’annonce n’en a pas', () => {
    const result = evaluateListing({ ...ROW, lat: null, lng: null, district: 'Le Bardo' }, PROFILE, 'moi')
    expect(result.position_precision).toBe('district')
    expect(result.distance_km).toBeGreaterThan(5)
  })

  it('laisse la distance inconnue sans quartier connu ou sans lieu au profil', () => {
    const unknown = evaluateListing({ ...ROW, lat: null, lng: null, district: 'Ailleurs' }, PROFILE, 'moi')
    const noPlace = evaluateListing(ROW, { ...PROFILE, workplace_lat: null, workplace_lng: null }, 'moi')
    expect(unknown.distance_km).toBeNull()
    expect(noPlace.distance_km).toBeNull()
    expect(noPlace.transport_source).toBe('listing')
  })

  it('masque le propriétaire et indique la publication', () => {
    const now = Date.parse('2026-11-29T12:00:00Z')
    const result = evaluateListing({ ...ROW, owner_id: 'moi', price_gap_pct: '-4.0' }, PROFILE, 'moi', now)
    expect(result).not.toHaveProperty('owner_id')
    expect(result).toMatchObject({ is_owner: true, price_gap_pct: -4, published_days_ago: 2 })
  })

  const item = (id, scoreValue, price, distance_km, total_cost) => ({
    id, price, distance_km, total_cost, compatibility: { score: scoreValue },
  })
  const items = [item('a', 80, 500, null, 540), item('b', 90, 600, 3, 700), item('c', 80, 400, 1, 460)]

  it.each([
    ['score', ['b', 'c', 'a']],
    ['price', ['c', 'a', 'b']],
    ['distance', ['c', 'b', 'a']],
    ['total', ['c', 'a', 'b']],
  ])('trie par %s', (key, expected) => {
    expect(sortListings(items, key).map((l) => l.id)).toEqual(expected)
  })
})

describe('points forts d’une comparaison', () => {
  const listing = (id, total_cost, transport_source) => ({
    id, title: id, district: null, total_cost, transport_source, distance_km: null, surface: null, compatibility: { score: 80 },
  })

  it('ne déclare pas le moins coûteux un total sans transport', () => {
    const { highlights } = compareListings([listing('a', 300, 'unknown'), listing('b', 500, 'distance'), listing('c', 600, 'listing')])
    expect(highlights.lowest_total).toBe('b')
  })

  it('ne désigne rien s’il ne reste qu’un total connu', () => {
    expect(compareListings([listing('a', 300, 'unknown'), listing('b', 500, 'distance')]).highlights).toEqual({})
  })
})
