import { Router } from 'express'

export function favoriteRoutes(controller) {
  return Router()
    .get('/', controller.list)
    .put('/:id', controller.add)
    .delete('/:id', controller.remove)
}
