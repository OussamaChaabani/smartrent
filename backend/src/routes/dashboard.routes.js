import { Router } from 'express'

export function dashboardRoutes(controller) {
  return Router().get('/', controller.get)
}
