import { describe, expect, it } from 'vitest'
import { emptyForm, formOf, toListingPayload } from './listingForm'

const filled = { ...emptyForm('Sfax'), title: 'S+1 calme', price: '450', surface: '50' }
const original = {
  title: 'S+2', property_type: 'appartement', region: 'Sfax', district: 'Gremda', address: null, description: null,
  price: 500, surface: 70, rooms: 2, floor: 0, charges_est: null, lat: null, lng: null, status: 'active',
  furnished: false, parking: true, near_transport: false, air_conditioning: false, heating: false, elevator: false,
  garden: false,
}

describe('formulaire d’annonce', () => {
  it('ne suppose aucun lieu', () => {
    expect(emptyForm('Toute la Tunisie').region).toBe('')
    expect(emptyForm('Grand Tunis').region).toBe('')
    expect(emptyForm('Sfax').region).toBe('Sfax')
    expect(emptyForm().title).toBe('')
  })

  it('crée un brouillon sans les champs vides', () => {
    const { payload } = toListingPayload({ ...filled, surface: '' }, { status: 'draft' })
    expect(payload).toMatchObject({ title: 'S+1 calme', price: 450, region: 'Sfax', status: 'draft', furnished: false })
    expect(payload).not.toHaveProperty('surface')
    expect(payload).not.toHaveProperty('district')
  })

  it('exige la superficie pour publier', () => {
    expect(toListingPayload({ ...filled, surface: '' }, { status: 'active' }).error).toContain('superficie')
    const edited = { ...formOf(original), surface: '' }
    expect(toListingPayload(edited, { original }).error).toContain('superficie')
  })

  it('refuse les saisies invalides', () => {
    for (const change of [{ title: 'ab' }, { region: '' }, { price: '' }, { price: '0' }, { floor: '1,5' }, { surface: '-4' }]) {
      expect(toListingPayload({ ...filled, ...change }, { status: 'draft' }).error, JSON.stringify(change)).toBeTruthy()
    }
  })

  it('n’envoie que les modifications', () => {
    expect(toListingPayload(formOf(original), { original }).payload).toEqual({})
    const edited = { ...formOf(original), price: '520', description: ' Rénové ' }
    expect(toListingPayload(edited, { original }).payload).toEqual({ price: 520, description: 'Rénové' })
    expect(toListingPayload(formOf(original), { original, status: 'archived' }).payload).toEqual({ status: 'archived' })
  })

  it('efface un champ vidé', () => {
    expect(toListingPayload({ ...formOf(original), floor: '' }, { original }).payload).toEqual({ floor: null })
  })

  it('oublie les coordonnées d’une annonce qui change de quartier', () => {
    const located = { ...original, lat: 34.77, lng: 10.73 }
    const moved = { ...formOf(located), district: 'Thyna' }
    expect(toListingPayload(moved, { original: located }).payload).toEqual({ district: 'Thyna', lat: null, lng: null })
  })

  it('envoie les photos seulement si elles existent ou ont changé', () => {
    const a = 'u/a.jpg'
    const b = 'u/b.jpg'
    expect(toListingPayload(filled, { status: 'draft' }).payload).not.toHaveProperty('photos')
    expect(toListingPayload({ ...filled, photos: [a, b] }, { status: 'draft' }).payload.photos).toEqual([a, b])
    const withPhotos = { ...original, photos: [a, b] }
    expect(toListingPayload(formOf(withPhotos), { original: withPhotos }).payload).toEqual({})
    expect(toListingPayload({ ...formOf(withPhotos), photos: [b, a] }, { original: withPhotos }).payload).toEqual({ photos: [b, a] })
    expect(toListingPayload({ ...formOf(withPhotos), photos: [] }, { original: withPhotos }).payload).toEqual({ photos: [] })
    expect(toListingPayload({ ...formOf(original), photos: [a] }, { original }).payload).toEqual({ photos: [a] })
  })
})
