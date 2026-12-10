// Contrôles faits avant d'appeler Supabase (le serveur reste la référence)
import { t } from '../i18n'

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/

// Renvoie un message d'erreur, ou une chaîne vide si l'adresse est acceptable
export function emailError(value) {
  const email = String(value ?? '').trim()
  if (!email) return t('validation.emailRequired')
  if (!EMAIL.test(email)) return t('auth.errors.invalidEmail')
  return ''
}
