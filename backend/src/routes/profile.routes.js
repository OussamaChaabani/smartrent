import { Router } from 'express'
import { validateBody } from '../middlewares/validate.js'
import { profileUpdateSchema } from '../schemas/profile.schema.js'

export function profileRoutes(controller) {
  return Router()
    .get('/', controller.get)
    .patch('/', validateBody(profileUpdateSchema), controller.update)
}
