import { describe, expect, it } from 'vitest'
import { translateAuthError } from './authErrors'

describe('translateAuthError', () => {
  it.each([
    ['Invalid login credentials', 'E-mail ou mot de passe incorrect.'],
    ['User already registered', 'Un compte existe déjà avec cet e-mail.'],
    ['Password should be at least 6 characters.', 'Le mot de passe doit contenir au moins 6 caractères.'],
    ['New password should be different from the old password.', 'Choisis un mot de passe différent de l’ancien.'],
    ['Email not confirmed', 'Confirme ton e-mail avant de te connecter.'],
    ['Unable to validate email address: invalid format', 'Adresse e-mail invalide.'],
    ['email rate limit exceeded', 'Trop de tentatives. Patiente un moment avant de réessayer.'],
    ['Auth session missing!', 'Ta session a expiré. Demande un nouveau lien.'],
    ['Failed to fetch', 'Impossible de joindre le serveur. Vérifie ta connexion et le fichier .env.'],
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
