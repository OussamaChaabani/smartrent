// Contrôles faits avant d'appeler Supabase (le serveur reste la référence)

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/

// Renvoie un message d'erreur, ou une chaîne vide si l'adresse est acceptable
export function emailError(value) {
  const email = String(value ?? '').trim()
  if (!email) return 'Indiquez votre adresse e-mail.'
  if (!EMAIL.test(email)) return 'Adresse e-mail invalide.'
  return ''
}
