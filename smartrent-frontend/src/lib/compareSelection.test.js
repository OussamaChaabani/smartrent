import { describe, expect, it } from 'vitest'
import { readSelection, toggleSelection, writeSelection } from './compareSelection'

const memory = () => {
  const values = new Map()
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}

describe('sélection à comparer', () => {
  it('ajoute et retire, jusqu’à quatre logements', () => {
    expect(toggleSelection([], 'a')).toEqual({ ids: ['a'], full: false })
    expect(toggleSelection(['a', 'b'], 'a')).toEqual({ ids: ['b'], full: false })
    const four = ['a', 'b', 'c', 'd']
    expect(toggleSelection(four, 'e')).toEqual({ ids: four, full: true })
    expect(toggleSelection(four, 'd').ids).toHaveLength(3)
  })

  it('garde un choix par compte', () => {
    const storage = memory()
    writeSelection('u1', ['a'], storage)
    expect(readSelection('u1', storage)).toEqual(['a'])
    expect(readSelection('u2', storage)).toEqual([])
  })

  it('supporte un stockage abîmé ou indisponible', () => {
    const storage = memory()
    storage.setItem('smartrent.compare.u1', 'pas du JSON')
    expect(readSelection('u1', storage)).toEqual([])
    const blocked = { getItem: () => { throw new Error('bloqué') }, setItem: () => { throw new Error('bloqué') } }
    expect(readSelection('u1', blocked)).toEqual([])
    expect(() => writeSelection('u1', ['a'], blocked)).not.toThrow()
  })
})
