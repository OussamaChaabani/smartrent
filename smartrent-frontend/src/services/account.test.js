import { afterEach, describe, expect, it, vi } from 'vitest'
import { LISTING_ROOMS, LISTING_STATUSES, PROPERTY_TYPES, REGIONS } from '../constants/options'
import { getDashboard } from './dashboard'
import { getMyListings } from './myListings'

afterEach(() => vi.unstubAllGlobals())
const values = (options) => options.map((o) => o.value)

describe('services du compte', () => {
  it('renvoie des annonces personnelles et un brouillon conformes', async () => {
    const { listings, draft } = await getMyListings()
    for (const listing of listings) expect(values(LISTING_STATUSES)).toContain(listing.status)
    expect(values(PROPERTY_TYPES)).toContain(draft.property_type)
    expect(values(REGIONS)).toContain(draft.region)
    expect(values(LISTING_ROOMS)).toContain(draft.rooms)
  })

  it('renvoie un tableau de bord avec les annonces recommandées', async () => {
    const dashboard = await getDashboard()
    expect(dashboard.recommendations.map((l) => l.id)).toEqual(['a', 'b', 'c'])
    expect(dashboard.rents_by_district.length).toBeGreaterThan(0)
  })

  it('gère l’état vide', async () => {
    vi.stubGlobal('window', { location: { search: '?etat=vide' } })
    await expect(getDashboard()).resolves.toBeNull()
    await expect(getMyListings()).resolves.toMatchObject({ listings: [] })
  })
})
