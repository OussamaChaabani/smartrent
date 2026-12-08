import { describe, expect, it } from 'vitest'
import { estimateLabel, estimateNotice, estimateState, isRareDistrict, rangeText, unavailableText } from './estimate'

describe('estimation', () => {
  it.each([
    [{ estimate_status: 'ok', estimated_price: 800 }, 'ok'],
    [{ estimate_status: 'ok_quartier_peu_represente', estimated_price: 800 }, 'ok'],
    [{ estimate_status: 'type_non_couvert', estimated_price: null }, 'unavailable'],
    [{ estimate_status: null, estimated_price: 800 }, 'test'],
    [{ estimate_status: null, estimated_price: null }, 'pending'],
  ])('état de %j → %s', (listing, state) => {
    expect(estimateState(listing)).toBe(state)
  })

  it('nomme une ancienne valeur « données de test »', () => {
    expect(estimateLabel({ estimated_price: 800 })).toMatch(/test/)
    expect(estimateLabel({ estimate_status: 'ok', estimated_price: 800 })).toBe('Prix estimé par l’IA')
  })

  it('explique pourquoi l’estimation manque', () => {
    expect(unavailableText({ estimate_status: 'type_non_couvert' })).toMatch(/colocation/)
    expect(unavailableText({ estimate_status: 'gouvernorat_non_couvert' })).toMatch(/gouvernorat/)
    expect(unavailableText({ estimate_status: 'autre' })).toMatch(/non disponible/)
  })

  it('affiche la fourchette seulement si elle est connue', () => {
    expect(rangeText({ estimate_low: null, estimate_high: 900 })).toBe('')
    expect(rangeText({ estimate_low: 650, estimate_high: 990 })).toMatch(/650.*990/)
  })

  it('résume l’estimation après un enregistrement', () => {
    expect(estimateNotice({ estimate_status: 'ok', estimated_price: 800, estimate_low: 650, estimate_high: 990 })).toMatch(/Prix estimé par l’IA : .*800.*fourchette/)
    expect(estimateNotice({ estimate_status: 'type_non_couvert' })).toMatch(/non disponible/)
    expect(estimateNotice({ estimate_status: null, estimated_price: null })).toBe('')
  })
})

describe('quartier peu représenté', () => {
  const rare = { estimate_status: 'ok_quartier_peu_represente', estimated_price: 800 }
  it('signale une estimation moins précise', () => {
    expect(isRareDistrict(rare)).toBe(true)
    expect(isRareDistrict({ estimate_status: 'ok', estimated_price: 800 })).toBe(false)
    expect(estimateNotice(rare)).toMatch(/peu représenté.*moins précise/)
  })
})
