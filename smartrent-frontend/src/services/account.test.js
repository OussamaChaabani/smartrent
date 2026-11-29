import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../lib/api'
import { compareListings, saveComparison } from './comparison'
import { getDashboard } from './dashboard'
import { createListing, deleteListing, getMyListings, updateListing } from './myListings'

vi.mock('../lib/api', () => ({ api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

describe('services du compte', () => {
  beforeEach(() => vi.resetAllMocks())

  it('compare et enregistre une sélection', async () => {
    await compareListings(['a', 'b'])
    await saveComparison(['a', 'b'])
    expect(api.get).toHaveBeenCalledWith('/listings/compare?ids=a,b')
    expect(api.post).toHaveBeenCalledWith('/comparisons', { listing_ids: ['a', 'b'] })
  })

  it('lit le tableau de bord', async () => {
    await getDashboard()
    expect(api.get).toHaveBeenCalledWith('/dashboard')
  })

  it('gère ses annonces', async () => {
    api.post.mockResolvedValue({ listing: { id: 'n' } })
    api.patch.mockResolvedValue({ listing: { id: 'n', price: 500 } })
    await getMyListings()
    await expect(createListing({ title: 'S+1' })).resolves.toEqual({ id: 'n' })
    await expect(updateListing('n', { price: 500 })).resolves.toMatchObject({ price: 500 })
    await deleteListing('n')
    expect(api.get).toHaveBeenCalledWith('/me/listings')
    expect(api.post).toHaveBeenCalledWith('/listings', { title: 'S+1' })
    expect(api.patch).toHaveBeenCalledWith('/listings/n', { price: 500 })
    expect(api.delete).toHaveBeenCalledWith('/listings/n')
  })
})
