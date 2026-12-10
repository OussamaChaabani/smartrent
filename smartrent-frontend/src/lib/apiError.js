import { t } from '../i18n'

// Erreur d'un appel à l'API. « message » est traduit d'après le code, prêt à être affiché
// (le texte du serveur ne sert que si le code est inconnu).
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(t(`errors.${code}`, { defaultValue: message }))
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}
