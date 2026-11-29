import { describe, expect, it } from 'vitest'
import { safeReturnPath } from './redirect'

describe('safeReturnPath', () => {
  it('garde une adresse interne avec ses paramètres', () => {
    expect(safeReturnPath('/favoris', '/recherche')).toBe('/favoris')
    expect(safeReturnPath('/logement/12?vue=carte#prix', '/recherche')).toBe('/logement/12?vue=carte#prix')
  })

  it('remplace l’accueil et les valeurs absentes', () => {
    expect(safeReturnPath('/', '/recherche')).toBe('/recherche')
    expect(safeReturnPath(undefined, '/profil')).toBe('/profil')
    expect(safeReturnPath(null, '/profil')).toBe('/profil')
  })

  it('refuse les adresses qui sortent du site', () => {
    for (const from of ['//exemple.com', '/\\exemple.com', 'https://exemple.com', 'exemple.com', 42]) {
      expect(safeReturnPath(from, '/recherche')).toBe('/recherche')
    }
  })
})
