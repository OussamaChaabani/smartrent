import { describe, expect, it } from 'vitest'
import { summarizeProfile } from './profile'

const base = { budget_max: 600, workplace_name: 'Manouba', distance_max_km: 5, surface_min: 40, rooms: 'S+1', furnished: 'oui' }
const summary = (changes) => Object.fromEntries(summarizeProfile({ ...base, ...changes }).map((l) => [l.label, l.value]))

describe('summarizeProfile', () => {
  it('résume les préférences', () => {
    expect(summary({ want_parking: true, want_garden: true })).toEqual({
      Budget: '600 DT max',
      Lieu: 'Manouba',
      Distance: '5 km max',
      Logement: 'S+1, meublé, 40 m² min',
      Équipements: 'Parking, Jardin / terrasse',
    })
  })

  it('gère l’absence de préférence', () => {
    const result = summary({ workplace_name: '', rooms: 'peu_importe', furnished: 'peu_importe', surface_min: '' })
    expect(result.Lieu).toBe('À renseigner')
    expect(result.Logement).toBe('Peu importe')
    expect(result.Équipements).toBe('Aucun')
  })
})
