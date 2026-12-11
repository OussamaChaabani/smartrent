import { describe, it, expect } from 'vitest'
import { displayFlag } from './priceLevel'

describe('displayFlag', () => {
  it('garde le drapeau de l’API sauf pour un écart modéré', () => {
    expect(displayFlag('ok', 5)).toBe('ok')
    expect(displayFlag('ok', 15)).toBe('slight')
    expect(displayFlag('ok', null)).toBe('ok')
    expect(displayFlag('high', 60)).toBe('high')
    expect(displayFlag('good', -30)).toBe('good')
  })
})
