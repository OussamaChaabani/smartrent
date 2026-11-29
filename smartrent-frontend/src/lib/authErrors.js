// Messages d'erreur Supabase traduits pour l'utilisateur
export function translateAuthError(msg = '') {
  if (/invalid login credentials/i.test(msg)) return 'E-mail ou mot de passe incorrect.'
  if (/already registered|already exists/i.test(msg)) return 'Un compte existe déjà avec cet e-mail.'
  if (/password should be at least/i.test(msg)) return 'Le mot de passe doit contenir au moins 6 caractères.'
  if (/should be different from the old password/i.test(msg)) return 'Choisissez un mot de passe différent de l’ancien.'
  if (/email not confirmed/i.test(msg)) return 'Confirmez votre e-mail avant de vous connecter.'
  if (/invalid.*email|unable to validate email/i.test(msg)) return 'Adresse e-mail invalide.'
  if (/rate limit|for security purposes/i.test(msg)) return 'Trop de tentatives. Patientez un moment avant de réessayer.'
  if (/session missing|session.*expired/i.test(msg)) return 'Votre session a expiré. Demandez un nouveau lien.'
  if (/failed to fetch|network/i.test(msg)) return 'Impossible de joindre le serveur. Vérifiez votre connexion et le fichier .env.'
  return msg || 'Une erreur est survenue.'
}
