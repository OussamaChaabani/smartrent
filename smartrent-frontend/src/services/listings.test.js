import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../lib/api'
import { ApiError } from '../lib/apiError'
import { addFavorite, getFavorites, getListing, removeFavorite, searchListings } from './listings'

vi.mock('../lib/api', () => ({ api: { get: vi.fn(), put: vi.fn(), delete: vi.fn() } }))

describe('services des annonces', () => {
  beforeEach(() => vi.resetAllMocks())

  it('transmet les filtres et la page demandée', async () => {
    await searchListings()
    expect(api.get).toHaveBeenLastCalledWith('/listings')
    await searchListings('region=Sfax&sort=price')
    expect(api.get).toHaveBeenLastCalledWith('/listings?region=Sfax&sort=price')
    await searchListings('region=Sfax', 2)
    expect(api.get).toHaveBeenLastCalledWith('/listings?region=Sfax&page=2')
  })

  it('ne lit qu’une fois une fiche demandée deux fois en même temps', async () => {
    api.get.mockResolvedValue({ listing: { id: 'x' } })
    const [first, second] = await Promise.all([getListing('x'), getListing('x')])
    expect(first).toBe(second)
    expect(api.get).toHaveBeenCalledTimes(1)
    await getListing('x')
    expect(api.get).toHaveBeenCalledTimes(2)
  })

  it('renvoie null pour une annonce introuvable et garde les autres erreurs', async () => {
    api.get.mockRejectedValueOnce(new ApiError(404, 'listing_not_found', 'Annonce introuvable.'))
    await expect(getListing('absente')).resolves.toBeNull()
    api.get.mockRejectedValueOnce(new ApiError(0, 'network', 'API injoignable'))
    await expect(getListing('absente')).rejects.toThrow('Impossible de joindre')
    await expect(getListing(undefined)).resolves.toBeNull()
    expect(api.get).toHaveBeenCalledTimes(2)
  })

  it('lit, ajoute et retire des favoris', async () => {
    await getFavorites()
    await addFavorite('x')
    await removeFavorite('x')
    expect(api.get).toHaveBeenCalledWith('/favorites')
    expect(api.put).toHaveBeenCalledWith('/favorites/x')
    expect(api.delete).toHaveBeenCalledWith('/favorites/x')
  })
})
