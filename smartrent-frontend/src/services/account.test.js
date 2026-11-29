import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  EQUIPMENTS, FURNISHED_PREFERENCES, LISTING_ROOMS, LISTING_STATUSES, PREFERRED_ROOMS,
  PROPERTY_TYPES, REGIONS, SCORE_WEIGHTS, SEARCH_REGIONS, USER_STATUSES,
} from '../constants/options'
import { getDashboard } from './dashboard'
import { getMyListings } from './myListings'
import { getProfile } from './profile'

afterEach(() => vi.unstubAllGlobals())
const values = (options) => options.map((o) => o.value)

describe('services du compte', () => {
  it('renvoie un profil dont les valeurs sont autorisées', async () => {
    const profile = await getProfile()
    expect(values(USER_STATUSES)).toContain(profile.status)
    expect(values(SEARCH_REGIONS)).toContain(profile.region)
    expect(values(PREFERRED_ROOMS)).toContain(profile.rooms)
    expect(values(FURNISHED_PREFERENCES)).toContain(profile.furnished)
    for (const { preference } of EQUIPMENTS) expect(typeof profile[preference], preference).toBe('boolean')
    for (const { column } of SCORE_WEIGHTS) expect(profile[column], column).toBeGreaterThanOrEqual(0)
  })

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
    await expect(getProfile()).resolves.toMatchObject({ full_name: '', budget_max: 600, w_budget: 9 })
  })
})
