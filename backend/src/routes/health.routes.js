import { Router } from 'express'
import { createHealthController } from '../controllers/health.controller.js'

// checkAi : fonction asynchrone (vrai si le service IA répond) ou null quand l'estimation est désactivée
export function healthRoutes(checkAi = null) {
  return Router().get('/', createHealthController(checkAi))
}
