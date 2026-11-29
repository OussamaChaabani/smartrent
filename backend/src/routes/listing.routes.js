import { Router } from 'express'
import { validateBody, validateQuery } from '../middlewares/validate.js'
import {
  compareQuerySchema,
  listingCreateSchema,
  listingUpdateSchema,
  searchSchema,
} from '../schemas/listing.schema.js'

export function listingRoutes(controller) {
  return Router()
    .get('/', validateQuery(searchSchema), controller.search)
    .post('/', validateBody(listingCreateSchema), controller.create)
    // Avant « /:id », qui capterait « compare »
    .get('/compare', validateQuery(compareQuerySchema), controller.compare)
    .get('/:id', controller.detail)
    .patch('/:id', validateBody(listingUpdateSchema), controller.update)
    .delete('/:id', controller.remove)
}
