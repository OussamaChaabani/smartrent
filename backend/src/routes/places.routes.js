import { Router } from 'express'
import { getPlaces } from '../controllers/places.controller.js'

export function placesRoutes() {
  return Router().get('/', getPlaces)
}
