// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import ListingMap from './ListingMap'

beforeAll(() => {
  // jsdom n'a pas ResizeObserver
  globalThis.ResizeObserver ??= class { observe() {} disconnect() {} }
})
afterEach(cleanup)

const at = (id, lat, lng, price) => ({ id, title: id, lat, lng, price, position_precision: 'district' })

describe('ListingMap', () => {
  it('affiche l’attribution OpenStreetMap et regroupe les annonces superposées', () => {
    const listings = [at('a', 36.8, 10.18, 500), at('b', 36.8, 10.18, 600), at('c', 36.9, 10.2, 700)]
    const { container } = render(
      <MemoryRouter><ListingMap listings={listings} origin={{ lat: 36.81, lng: 10.06, name: 'Faculté' }} /></MemoryRouter>,
    )
    expect(container.textContent).toMatch(/OpenStreetMap/)
    expect(container.querySelector('a[href*="openstreetmap.org/copyright"]')).not.toBeNull()
    // Un repère groupé (2 annonces), un repère seul (700) et le lieu de la personne
    const pins = [...container.querySelectorAll('.map-pin')].map((p) => p.textContent)
    expect(pins.sort()).toEqual(['2', '700'])
    expect(container.querySelectorAll('.map-origin')).toHaveLength(1)
    expect(container.querySelector('.map-pin--group')).not.toBeNull()
  })
})
