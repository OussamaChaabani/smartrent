import { describe, expect, it } from 'vitest'
import { amenitiesOf, bestIndexes } from './listing'

describe('listing', () => {
  it('liste les équipements présents', () => {
    expect(amenitiesOf({ parking: true, garden: true, heating: false })).toEqual(['Parking', 'Jardin / terrasse'])
    expect(amenitiesOf({})).toEqual([])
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
