import { afterEach, describe, expect, it, vi } from 'vitest'
import { EQUIPMENTS, PRICE_FLAGS, REGIONS } from '../constants/options'
import { getComparison, getFavorites, getListing, searchListings } from './listings'

const withUrl = (search) => vi.stubGlobal('window', { location: { search } })
afterEach(() => vi.unstubAllGlobals())

describe('service des annonces', () => {
  it('renvoie des annonces complètes et conformes aux listes de la base', async () => {
    const { listings } = await searchListings()
    expect(listings.length).toBeGreaterThan(0)
    expect(new Set(listings.map((l) => l.id)).size).toBe(listings.length)
    for (const listing of listings) {
      expect(REGIONS.map((r) => r.value)).toContain(listing.region)
      expect(PRICE_FLAGS.map((f) => f.value)).toContain(listing.price_flag)
      for (const { column } of EQUIPMENTS) expect(typeof listing[column], column).toBe('boolean')
      expect(listing.compatibility.details).toHaveLength(5)
      // Cohérence des données fictives (le calcul réel sera fait par le backend)
      expect(listing.total_cost).toBe(listing.price + listing.transport_cost_est + listing.charges_est)
    }
  })

  it('retrouve une annonce par identifiant, ou renvoie null', async () => {
    await expect(getListing('b')).resolves.toMatchObject({ id: 'b', district: 'Ariana Ville' })
    await expect(getListing('inconnu')).resolves.toBeNull()
    await expect(getListing(undefined)).resolves.toBeNull()
  })

  it('renvoie les favoris et la comparaison', async () => {
    await expect(getFavorites()).resolves.toHaveLength(3)
    const { listings, summary } = await getComparison()
    expect(listings).toHaveLength(3)
    expect(summary).not.toBe('')
  })

  it('simule les états demandés par l’URL en développement', async () => {
    withUrl('?etat=erreur')
    await expect(getFavorites()).rejects.toThrow('Erreur simulée')
    withUrl('?etat=vide')
    await expect(getFavorites()).resolves.toEqual([])
    await expect(getListing('a')).resolves.toBeNull()
    withUrl('?etat=chargement')
    const pending = await Promise.race([getFavorites(), Promise.resolve('en attente')])
    expect(pending).toBe('en attente')
  })
})
