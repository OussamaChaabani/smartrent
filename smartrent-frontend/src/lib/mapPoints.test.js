import { describe, expect, it } from 'vitest'
import { groupByPosition, originOf } from './mapPoints'

const at = (id, lat, lng, position_precision = 'district') => ({ id, lat, lng, position_precision })

describe('groupByPosition', () => {
  it('regroupe les annonces superposées et garde les autres seules', () => {
    const groups = groupByPosition([at('a', 36.8, 10.18), at('b', 36.8, 10.18), at('c', 36.9, 10.2)])
    expect(groups).toHaveLength(2)
    expect(groups[0].listings.map((l) => l.id)).toEqual(['a', 'b'])
    expect(groups[1].listings.map((l) => l.id)).toEqual(['c'])
  })

  it('regroupe les positions qui ne diffèrent que de quelques mètres', () => {
    expect(groupByPosition([at('a', 36.80001, 10.18), at('b', 36.80003, 10.18)])).toHaveLength(1)
    expect(groupByPosition([at('a', 36.8, 10.18), at('b', 36.801, 10.18)])).toHaveLength(2)
  })

  it('ignore les annonces sans position', () => {
    expect(groupByPosition([at('a', null, null, null), { id: 'b' }, at('c', 36.8, 10.18)])).toHaveLength(1)
    expect(groupByPosition([])).toEqual([])
  })

  it('signale une position approximative dès qu’une annonce du groupe l’est', () => {
    const [group] = groupByPosition([at('a', 36.8, 10.18, 'exact'), at('b', 36.8, 10.18, 'district')])
    expect(group.approximate).toBe(true)
    expect(groupByPosition([at('a', 36.8, 10.18, 'exact')])[0].approximate).toBe(false)
  })
})

describe('originOf', () => {
  it('lit le lieu du profil', () => {
    expect(originOf({ place: 'Faculté', place_lat: 36.8, place_lng: 10.1 })).toEqual({ lat: 36.8, lng: 10.1, name: 'Faculté' })
    expect(originOf({ place: null, place_lat: null, place_lng: null })).toBeNull()
    expect(originOf(undefined)).toBeNull()
  })
})
