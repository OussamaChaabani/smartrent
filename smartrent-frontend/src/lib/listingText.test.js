import { describe, expect, it } from 'vitest'
import { distanceText, ignoredText, joinFacts, publishedText, totalText } from './listingText'

const located = { has_location: true, place: 'Université de Sfax' }
const unlocated = { has_location: false, place: null }

describe('textes des annonces', () => {
  it('omet les informations absentes', () => {
    expect(joinFacts('Sahloul', null, '', '—', 'Sousse')).toBe('Sahloul · Sousse')
  })

  it('nomme le lieu de la personne et signale une distance inconnue', () => {
    expect(distanceText({ distance_km: 2.1 }, located)).toBe('2,1 km de Université de Sfax')
    expect(distanceText({ distance_km: null }, located)).toBe('Distance inconnue')
    expect(distanceText({ distance_km: null }, unlocated)).toBe('')
  })

  it('précise quand le transport n’est pas compté', () => {
    expect(totalText({ total_cost: 540, transport_source: 'distance' })).toContain('tout compris')
    expect(totalText({ total_cost: 540, transport_source: 'unknown' })).toContain('hors transport')
  })

  it('date la publication', () => {
    expect(publishedText(0)).toBe('publié aujourd’hui')
    expect(publishedText(1)).toBe('publié il y a 1 jour')
    expect(publishedText(5)).toBe('publié il y a 5 jours')
    expect(publishedText(null)).toBe('')
  })

  it('explique les critères non notés', () => {
    const distance = { key: 'distance', reason: 'location_missing' }
    expect(ignoredText(distance, unlocated)).toContain('aucun lieu')
    expect(ignoredText(distance, located)).toContain('position de ce logement')
    expect(ignoredText({ key: 'price', reason: 'estimate_missing' }, located)).toContain('Prix : aucune estimation')
    expect(ignoredText({ key: 'equipment', reason: 'no_preference' }, located)).toContain('Équipements')
  })
})
