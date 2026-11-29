import { describe, expect, it } from 'vitest'
import { amenitiesOf, bestIndexes, sortListings } from './listing'

const listing = (id, score, price, distance_km) => ({ id, price, distance_km, compatibility: { score } })
const ids = (list) => list.map((l) => l.id)

describe('listing', () => {
  it('liste les équipements présents', () => {
    expect(amenitiesOf({ parking: true, garden: true, heating: false })).toEqual(['Parking', 'Jardin / terrasse'])
    expect(amenitiesOf({})).toEqual([])
  })

  it('trie par compatibilité, prix ou distance sans modifier la liste', () => {
    const list = [listing('a', 80, 500, 3), listing('b', 90, 600, 5), listing('c', 70, 400, 1)]
    expect(ids(sortListings(list, 'score'))).toEqual(['b', 'a', 'c'])
    expect(ids(sortListings(list, 'price'))).toEqual(['c', 'a', 'b'])
    expect(ids(sortListings(list, 'distance'))).toEqual(['c', 'a', 'b'])
    expect(ids(list)).toEqual(['a', 'b', 'c'])
  })

  it('repère les meilleures valeurs d’une ligne', () => {
    expect(bestIndexes([480, 590, 420], 'min')).toEqual([2])
    expect(bestIndexes([52, 78, 45], 'max')).toEqual([1])
    expect(bestIndexes([2, 2, 1], 'max')).toEqual([0, 1])
    expect(bestIndexes([null, 10, 20], 'min')).toEqual([1])
  })

  it('ne met rien en avant sans différence', () => {
    expect(bestIndexes([1, 1, 1], 'max')).toEqual([])
    expect(bestIndexes([5], 'min')).toEqual([])
  })
})
