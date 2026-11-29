import { Router } from 'express'

export function meRoutes(listingController) {
  return Router().get('/listings', listingController.mine)
}
