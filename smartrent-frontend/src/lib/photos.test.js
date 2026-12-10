import { describe, expect, it } from 'vitest'
import { fileProblem, fitSize, photoUrl } from './photos'

describe('photos', () => {
  it('réduit au plus grand côté sans jamais agrandir', () => {
    expect(fitSize(4000, 3000)).toEqual({ width: 1600, height: 1200 })
    expect(fitSize(3000, 4000)).toEqual({ width: 1200, height: 1600 })
    expect(fitSize(800, 600)).toEqual({ width: 800, height: 600 })
  })

  it('n’accepte que JPEG, PNG et WebP', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) expect(fileProblem({ type })).toBeNull()
    for (const type of ['image/gif', 'image/svg+xml', 'application/pdf', '']) expect(fileProblem({ type })).toBe('type')
  })

  it('construit l’adresse publique du fichier, ou rien sans photo', () => {
    expect(photoUrl(null)).toBeNull()
    expect(photoUrl('u/a.jpg')).toMatch(/\/storage\/v1\/object\/public\/listing-photos\/u\/a\.jpg$/)
  })
})
