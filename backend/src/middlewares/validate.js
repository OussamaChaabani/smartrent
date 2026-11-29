import { HttpError } from '../lib/errors.js'

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {})
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || (issue.keys?.join(', ') ?? ''),
        message: issue.message,
      }))
      throw new HttpError(400, 'invalid_request', 'Certaines valeurs sont invalides.', details)
    }
    req.validatedBody = result.data
    next()
  }
}
