import { describe, expect, it } from 'vitest'
import { findPlace, placeFields, placeGroups, toForm, toPayload } from './profileForm'

const PLACES = [
  { id: 'q-sahloul', name: 'Sahloul', type: 'quartier', region: 'Sousse', lat: 35.8, lng: 10.5 },
  { id: 'g-sousse', name: 'Sousse', type: 'gouvernorat', region: 'Sousse', lat: 35.82, lng: 10.63 },
  { id: 'u-sousse', name: 'Université de Sousse', type: 'universite', region: 'Sousse', lat: 35.83, lng: 10.59 },
  { id: 'q-akouda', name: 'Akouda', type: 'quartier', region: 'Sousse', lat: 35.86, lng: 10.56 },
  { id: 'g-tunis', name: 'Tunis', type: 'gouvernorat', region: 'Tunis', lat: 36.8, lng: 10.18 },
]

// Ligne telle que renvoyée par l'API
const ROW = {
  id: 'abc', created_at: 'x', updated_at: 'y', full_name: 'Test', status: 'travailleur', budget_max: 800,
  workplace_name: null, workplace_lat: null, workplace_lng: null, region: 'Sfax', distance_max_km: '7.5',
  surface_min: 50, rooms: 'S+2', furnished: 'non', want_parking: true, w_budget: 0,
}

describe('formulaire du profil', () => {
  it('ne reprend que les champs modifiables', () => {
    const form = toForm(ROW)
    expect(form).not.toHaveProperty('id')
    expect(form).not.toHaveProperty('updated_at')
    expect(form).toMatchObject({ distance_max_km: 7.5, surface_min: '50', want_parking: true, want_garden: false })
    expect(form).toMatchObject({ w_budget: 0, w_distance: 8 })
  })

  it('part de « Toute la Tunisie » sans lieu pour un profil vide', () => {
    expect(toForm({})).toMatchObject({
      region: 'Toute la Tunisie', workplace_name: null, workplace_lat: null, full_name: '', budget_max: 600,
    })
    expect(toForm({ region: 'Ailleurs' }).region).toBe('Toute la Tunisie')
  })

  it('prépare les données envoyées à l’API', () => {
    const { payload } = toPayload({ ...toForm(ROW), full_name: '  Test  ', surface_min: '45' })
    expect(payload).toMatchObject({ full_name: 'Test', surface_min: 45, budget_max: 800, region: 'Sfax' })
  })

  it.each([
    [{ full_name: ' ' }, /nom/],
    [{ surface_min: '' }, /superficie/],
    [{ surface_min: '-1' }, /superficie/],
    [{ surface_min: '12.5' }, /superficie/],
  ])('refuse %o', (changes, message) => {
    expect(toPayload({ ...toForm(ROW), ...changes }).error).toMatch(message)
  })
})

describe('lieux', () => {
  it('groupe par gouvernorat : universités, chef-lieu puis quartiers', () => {
    const groups = placeGroups(PLACES)
    expect(groups.map((g) => g.region)).toEqual(['Tunis', 'Sousse'])
    expect(groups[1].options.map((o) => o.label)).toEqual([
      'Université de Sousse', 'Sousse (chef-lieu)', 'Akouda', 'Sahloul',
    ])
  })

  it('remplit le nom et les coordonnées, ou les efface ensemble', () => {
    const chosen = placeFields(PLACES, 'u-sousse')
    expect(chosen).toEqual({ workplace_name: 'Université de Sousse', workplace_lat: 35.83, workplace_lng: 10.59 })
    expect(findPlace(PLACES, chosen).id).toBe('u-sousse')
    expect(placeFields(PLACES, '')).toEqual({ workplace_name: null, workplace_lat: null, workplace_lng: null })
  })

  it('ne confond pas un lieu libre avec un lieu de la liste', () => {
    expect(findPlace(PLACES, { workplace_name: 'Sousse', workplace_lat: null, workplace_lng: null })).toBeUndefined()
  })
})
