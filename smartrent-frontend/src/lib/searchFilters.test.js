import { describe, expect, it } from 'vitest'
import { NO_FILTERS, hasFilters, parseSearch, toSearchParams } from './searchFilters'

const parse = (query) => parseSearch(new URLSearchParams(query))

describe('filtres de recherche', () => {
  it('n’exclut rien par défaut', () => {
    expect(parse('')).toEqual({ filters: NO_FILTERS, sort: 'score' })
    expect(toSearchParams(NO_FILTERS).toString()).toBe('')
    expect(hasFilters(NO_FILTERS)).toBe(false)
  })

  it('relit les filtres écrits dans l’adresse', () => {
    const query =
      'region=Sfax&price_max=700&distance_max_km=3&surface_min=40&bedrooms=2&furnished=oui&parking=true&garden=true&sort=total'
    const { filters, sort } = parse(query)
    expect(filters).toMatchObject({
      region: 'Sfax', price_max: 700, distance_max_km: 3, surface_min: '40', bedrooms: '2', furnished: 'oui',
      equipments: ['parking', 'garden'],
    })
    expect(sort).toBe('total')
    expect(parse(toSearchParams(filters, sort).toString())).toEqual({ filters, sort })
  })

  it('garde le choix d’afficher les annonces au-dessus du budget', () => {
    const { filters } = parse('over_budget=show')
    expect(filters.over_budget).toBe(true)
    expect(toSearchParams(filters).toString()).toBe('over_budget=show')
    expect(hasFilters(filters)).toBe(true)
    expect(parse('over_budget=oui').filters.over_budget).toBe(false)
  })

  it('ignore les valeurs que l’API refuserait', () => {
    const query =
      'region=Paris&price_max=abc&distance_max_km=0&surface_min=-3&bedrooms=9&furnished=x&parking=oui&sort=hasard&page=4&etat=vide'
    expect(parse(query)).toEqual({ filters: NO_FILTERS, sort: 'score' })
  })

  it('ne considère pas le tri comme un filtre', () => {
    expect(hasFilters(parse('sort=price').filters)).toBe(false)
    expect(hasFilters(parse('price_max=500').filters)).toBe(true)
  })
})
