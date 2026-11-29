import { afterEach, describe, expect, it, vi } from 'vitest'
import { getComparison } from './comparison'

afterEach(() => vi.unstubAllGlobals())

describe('comparaison fictive', () => {
  it('renvoie des logements et une lecture, ou rien dans l’état vide', async () => {
    const { listings, summary } = await getComparison()
    expect(listings).toHaveLength(3)
    expect(summary).not.toBe('')
    vi.stubGlobal('window', { location: { search: '?etat=vide' } })
    await expect(getComparison()).resolves.toMatchObject({ listings: [] })
  })
})
