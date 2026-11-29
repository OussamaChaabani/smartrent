import { HttpError } from '../lib/errors.js'

function parse(schema, value) {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  const details = result.error.issues.map((issue) => ({
    field: issue.path.join('.') || (issue.keys?.join(', ') ?? ''),
    message: issue.message,
  }))
  throw new HttpError(400, 'invalid_request', 'Certaines valeurs sont invalides.', details)
}

export function validateBody(schema) {
  return (req, res, next) => {
    req.validatedBody = parse(schema, req.body ?? {})
    next()
  }
}

export function validateQuery(schema) {
  return (req, res, next) => {
    req.validatedQuery = parse(schema, { ...req.query })
    next()
  }
}
