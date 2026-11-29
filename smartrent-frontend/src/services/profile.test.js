import { describe, expect, it, vi } from 'vitest'
import { api } from '../lib/api'
import { getPlaces } from './places'
import { getProfile, saveProfile } from './profile'

vi.mock('../lib/api', () => ({ api: { get: vi.fn(), patch: vi.fn() } }))

describe('services du profil', () => {
  it('lit le profil', async () => {
    api.get.mockResolvedValueOnce({ profile: { budget_max: 700 } })
    await expect(getProfile()).resolves.toEqual({ budget_max: 700 })
    expect(api.get).toHaveBeenLastCalledWith('/profile')
  })

  it('enregistre les modifications', async () => {
    api.patch.mockResolvedValueOnce({ profile: { budget_max: 500 } })
    await expect(saveProfile({ budget_max: 500 })).resolves.toEqual({ budget_max: 500 })
    expect(api.patch).toHaveBeenCalledWith('/profile', { budget_max: 500 })
  })

  it('lit les lieux de référence', async () => {
    api.get.mockResolvedValueOnce({ places: [] })
    await expect(getPlaces()).resolves.toEqual({ places: [] })
    expect(api.get).toHaveBeenLastCalledWith('/places')
  })
})
