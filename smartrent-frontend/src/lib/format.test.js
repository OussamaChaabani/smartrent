import { describe, expect, it } from 'vitest'
import {
  formatArea, formatBedrooms, formatDay, formatDistance, formatFloor, formatFurnished,
  formatGap, formatPercent, formatPrice,
} from './format'

// Les séparateurs de milliers français sont des espaces insécables : on les normalise
const plain = (text) => text.replace(/\s/g, ' ')

describe('format', () => {
  it('affiche les prix en dinars', () => {
    expect(formatPrice(480)).toBe('480 DT')
    expect(plain(formatPrice(1400))).toBe('1 400 DT')
    expect(formatPrice(0)).toBe('0 DT')
  })

  it('affiche les distances avec une virgule', () => {
    expect(formatDistance(1.8)).toBe('1,8 km')
    expect(formatDistance('4.2')).toBe('4,2 km')
    expect(formatDistance(5)).toBe('5 km')
  })

  it('affiche la date d’un événement', () => {
    expect(formatDay('2026-11-29T12:00:00Z')).toBe('29 nov.')
    expect(formatDay('pas une date')).toBe('')
    expect(formatDay(null)).toBe('')
  })

  it('affiche les surfaces et les pourcentages', () => {
    expect(formatArea(52)).toBe('52 m²')
    expect(formatPercent(94)).toBe('94 %')
  })

  it('accorde les chambres, les étages et l’ameublement', () => {
    expect(formatBedrooms(1)).toBe('1 chambre')
    expect(formatBedrooms(2)).toBe('2 chambres')
    expect(formatFloor(0)).toBe('Rez-de-chaussée')
    expect(formatFloor(1)).toBe('1er étage')
    expect(formatFloor(3)).toBe('3e étage')
    expect(formatFloor(null)).toBe('—')
    expect(formatFurnished(true)).toBe('Meublé')
    expect(formatFurnished(false)).toBe('Non meublé')
  })

  it('affiche le signe de l’écart avec l’estimation', () => {
    expect(formatGap(38.4)).toBe('+38 %')
    expect(formatGap(-6.3)).toBe('−6 %')
    expect(formatGap(0.2)).toBe('0 %')
    expect(formatGap(-0.2)).toBe('0 %')
  })

  it('affiche un tiret quand la valeur est absente ou invalide', () => {
    for (const format of [formatPrice, formatDistance, formatArea, formatPercent, formatGap]) {
      expect(format(null)).toBe('—')
      expect(format(undefined)).toBe('—')
      expect(format('')).toBe('—')
      expect(format('abc')).toBe('—')
    }
  })
})
