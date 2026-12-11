import { afterEach, describe, expect, it } from 'vitest'
import { setLanguage } from '../i18n'
import { activityLink, activityText, summaryText } from './activity'
import { detailText } from './apiDetails'
import { scoreLine } from './scoreText'

afterEach(() => setLanguage('fr'))

describe('textes écrits d’après les codes de l’API', () => {
  it('écrit une ligne du score en français puis en anglais', () => {
    const line = { key: 'budget', code: 'budget_ok', params: { price: 480, max: 600 } }
    expect(scoreLine(line)).toBe('Budget · 480 DT sur 600 DT')
    setLanguage('en')
    expect(scoreLine(line)).toBe('Budget · 480 TND of 600 TND')
  })

  it('traduit les équipements souhaités et garde « S+2 » tel quel', () => {
    const line = { key: 'equipment', code: 'equipment_partial', params: { met: ['furnished'], missing: ['parking', 'S+2'] } }
    expect(scoreLine(line)).toBe('Équipements · meublé ; manque : parking, S+2')
  })

  it('n’accuse jamais : le prix très bas est « à vérifier »', () => {
    expect(scoreLine({ key: 'price', code: 'price_far_below', params: {} })).toContain('à vérifier')
  })

  it('écrit les événements du dashboard', () => {
    expect(activityText({ type: 'view', name: 'A', count: 2 })).toBe('Vous avez consulté « A » (2 fois)')
    expect(activityText({ type: 'comparison', size: 3 })).toBe('Comparaison de 3 logements enregistrée')
    expect(activityLink({ type: 'view', listing_id: 'abc' })).toBe('/logement/abc')
    expect(activityLink({ type: 'favorite', listing_id: 'abc' })).toBe('/logement/abc')
    expect(activityLink({ type: 'comparison', size: 2 })).toBe('/comparer')
    expect(activityLink({ type: 'profile' })).toBe('/profil')
    setLanguage('en')
    expect(activityText({ type: 'favorite', name: 'A' })).toBe('You added “A” to your favourites')
  })

  it('écrit le résumé d’une comparaison, et rien s’il est vide', () => {
    const format = { formatPrice: (n) => `${n} DT`, formatPercent: (n) => `${n} %`, formatDistance: (n) => `${n} km`, formatArea: (n) => `${n} m²` }
    expect(summaryText([{ key: 'lowest_total', name: 'A', value: 500 }], format)).toContain('« A » a le coût mensuel global le plus bas (500 DT)')
    expect(summaryText([], format)).toBe('')
  })

  it('traduit les détails de validation, avec un repli pour un code inconnu', () => {
    expect(detailText({ field: 'price', code: 'too_big', params: { max: 100000 } })).toBe('loyer : Valeur trop grande ou trop longue (maximum 100000).')
    expect(detailText({ field: 'inconnu', code: 'nouveau_code', params: {} })).toBe('inconnu : Valeur invalide.')
    setLanguage('en')
    expect(detailText({ field: 'title', code: 'no_change', params: {} })).toBe('title: No change provided.')
  })
})

import { capText } from './scoreText'
describe('plafond du score', () => {
  it('choisit la phrase selon le critère en échec', () => {
    expect(capText({ limit: 40, params: { failed: ['distance'] } })).toContain('40')
    expect(capText({ limit: 40, params: { failed: ['surface'] } })).not.toBe(capText({ limit: 40, params: { failed: ['distance'] } }))
    expect(capText({ limit: 40, params: { failed: ['distance', 'surface'] } })).not.toBe(capText({ limit: 40, params: { failed: ['surface'] } }))
  })
})
