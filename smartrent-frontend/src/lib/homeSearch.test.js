import { describe, expect, it } from 'vitest'
import { planHomeSearch } from './homeSearch'

const places = [
  { id: 'sfax', name: 'Université de Sfax', region: 'Sfax', lat: 34.73, lng: 10.74 },
  { id: 'ariana', name: 'Ariana Ville', region: 'Ariana', lat: 36.86, lng: 10.19 },
]
const plan = (region, placeId = '', budget = '') =>
  planHomeSearch({ places, profile: { region }, placeId, budget })

describe('recherche depuis l’accueil', () => {
  it('ne modifie rien sans saisie', () => {
    expect(plan('Toute la Tunisie')).toEqual({ changes: {}, to: '/recherche' })
  })

  it('enregistre le lieu et le budget, et filtre sur le budget', () => {
    expect(plan('Toute la Tunisie', 'sfax', '650')).toEqual({
      changes: { budget_max: 650, workplace_name: 'Université de Sfax', workplace_lat: 34.73, workplace_lng: 10.74 },
      to: '/recherche?price_max=650',
    })
  })

  it('cherche dans le gouvernorat du lieu si la région du profil l’écarte', () => {
    expect(plan('Tunis', 'sfax').to).toBe('/recherche?region=Sfax')
    expect(plan('Grand Tunis', 'sfax').to).toBe('/recherche?region=Sfax')
    expect(plan('Grand Tunis', 'ariana').to).toBe('/recherche')
    expect(plan('Sfax', 'sfax').to).toBe('/recherche')
  })

  it('refuse un budget invalide', () => {
    for (const budget of ['0', '-5', '12,5', '1000000']) {
      expect(plan('Sfax', '', budget).error, budget).toBeTruthy()
    }
  })
})
