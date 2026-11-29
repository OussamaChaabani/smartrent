import { describe, expect, it } from 'vitest'
import { translateAuthError } from './authErrors'

describe('translateAuthError', () => {
  it.each([
    ['Invalid login credentials', 'E-mail ou mot de passe incorrect.'],
    ['User already registered', 'Un compte existe déjà avec cet e-mail.'],
    ['Password should be at least 6 characters.', 'Le mot de passe doit contenir au moins 6 caractères.'],
    ['New password should be different from the old password.', 'Choisissez un mot de passe différent de l’ancien.'],
    ['Email not confirmed', 'Confirmez votre e-mail avant de vous connecter.'],
    ['Unable to validate email address: invalid format', 'Adresse e-mail invalide.'],
    ['email rate limit exceeded', 'Trop de tentatives. Patientez un moment avant de réessayer.'],
    ['Auth session missing!', 'Votre session a expiré. Demandez un nouveau lien.'],
    ['Failed to fetch', 'Impossible de joindre le serveur. Vérifiez votre connexion et le fichier .env.'],
  ])('traduit « %s »', (message, expected) => {
    expect(translateAuthError(message)).toBe(expected)
  })

  it('garde un message inconnu', () => {
    expect(translateAuthError('Autre erreur')).toBe('Autre erreur')
  })

  it('donne un message par défaut sans détail', () => {
    expect(translateAuthError()).toBe('Une erreur est survenue.')
  })
})
