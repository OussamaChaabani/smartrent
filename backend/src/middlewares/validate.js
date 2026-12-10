import { HttpError } from '../lib/errors.js'

function parse(schema, value) {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  // Aucun texte : « code » (code Zod, ou code choisi dans le schéma) et « params » sont traduits par le frontend
  const details = result.error.issues.map((issue) => ({
    field: issue.path.join('.') || (issue.keys?.join(', ') ?? ''),
    code: issue.code === 'custom' ? issue.message : issue.code,
    params: Object.fromEntries(
      Object.entries({ min: issue.minimum, max: issue.maximum, expected: issue.expected, values: issue.values }).filter(
        ([, value]) => value !== undefined,
      ),
    ),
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
