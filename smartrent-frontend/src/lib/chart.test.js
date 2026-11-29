import { describe, expect, it } from 'vitest'
import { barPercent } from './chart'

describe('barPercent', () => {
  it('calcule la longueur d’une barre', () => {
    expect(barPercent(430, 1000)).toBe(43)
    expect(barPercent(485, 1000)).toBe(48.5)
    expect(barPercent(572, 600)).toBe(95.3)
  })

  it('reste entre 0 et 100', () => {
    expect(barPercent(900, 600)).toBe(100)
    expect(barPercent(-5, 600)).toBe(0)
  })

  it('donne une barre vide sans valeur ou sans échelle', () => {
    expect(barPercent(undefined, 600)).toBe(0)
    expect(barPercent(5, 0)).toBe(0)
  })
})
