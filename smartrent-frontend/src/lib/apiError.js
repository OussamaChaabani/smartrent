// Erreur d'un appel à l'API. « message » est en français, prêt à être affiché.
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}
