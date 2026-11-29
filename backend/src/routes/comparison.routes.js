import { Router } from 'express'
import { validateBody } from '../middlewares/validate.js'
import { comparisonSchema } from '../schemas/listing.schema.js'

export function comparisonRoutes(controller) {
  return Router()
    .get('/', controller.history)
    .post('/', validateBody(comparisonSchema), controller.save)
}
