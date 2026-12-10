// Messages d'erreur Supabase traduits pour l'utilisateur
import { t } from '../i18n'

export function translateAuthError(msg = '') {
  if (/invalid login credentials/i.test(msg)) return t('auth.errors.invalidLogin')
  if (/already registered|already exists/i.test(msg)) return t('auth.errors.alreadyExists')
  if (/password should be at least/i.test(msg)) return t('auth.errors.passwordShort')
  if (/should be different from the old password/i.test(msg)) return t('auth.errors.passwordSame')
  if (/email not confirmed/i.test(msg)) return t('auth.errors.notConfirmed')
  if (/invalid.*email|unable to validate email/i.test(msg)) return t('auth.errors.invalidEmail')
  if (/rate limit|for security purposes/i.test(msg)) return t('auth.errors.rateLimit')
  if (/session missing|session.*expired/i.test(msg)) return t('auth.errors.sessionExpired')
  if (/failed to fetch|network/i.test(msg)) return t('auth.errors.network')
  return msg || t('auth.errors.generic')
}
