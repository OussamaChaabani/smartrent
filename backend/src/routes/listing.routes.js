import { Router } from 'express'
import { validateQuery } from '../middlewares/validate.js'
import { searchSchema } from '../schemas/listing.schema.js'

export function listingRoutes(controller) {
  return Router()
    .get('/', validateQuery(searchSchema), controller.search)
    .get('/:id', controller.detail)
}
