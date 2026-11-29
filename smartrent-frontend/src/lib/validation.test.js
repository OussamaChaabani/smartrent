import { describe, expect, it } from 'vitest'
import { emailError } from './validation'

describe('emailError', () => {
  it('accepte une adresse valide, même entourée d’espaces', () => {
    for (const email of ['sarra@exemple.tn', '  a.b+test@mail.univ-manouba.tn  ']) {
      expect(emailError(email)).toBe('')
    }
  })

  it('demande une adresse quand le champ est vide', () => {
    for (const email of ['', '   ', undefined, null]) {
      expect(emailError(email)).toBe('Indiquez votre adresse e-mail.')
    }
  })

  it('refuse un format invalide', () => {
    for (const email of ['jesuis', 'je@suis', '@exemple.tn', 'je@.tn', 'je suis@exemple.tn', 'a@@exemple.tn', 'a@exemple..tn', 'a@exemple.t']) {
      expect(emailError(email), email).toBe('Adresse e-mail invalide.')
    }
  })
})
