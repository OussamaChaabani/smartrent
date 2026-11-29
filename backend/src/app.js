// Assemble l'application. Les accès extérieurs sont passés en paramètres,
// ce qui permet aux tests de les remplacer.
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { createProfileController } from './controllers/profile.controller.js'
import { requireAuth } from './middlewares/auth.js'
import { errorHandler, notFound } from './middlewares/errors.js'
import { healthRoutes } from './routes/health.routes.js'
import { profileRoutes } from './routes/profile.routes.js'
import { createProfileService } from './services/profile.service.js'

export function createApp({ verifyClaims, repositories, corsOrigins }) {
  const app = express()
  app.use(helmet())
  app.use(cors({ origin: corsOrigins }))
  app.use(express.json({ limit: '100kb' }))

  app.use('/api/health', healthRoutes())

  const authenticated = requireAuth(verifyClaims)
  const profile = createProfileController(createProfileService(repositories.profiles))
  app.use('/api/profile', authenticated, profileRoutes(profile))

  app.use(notFound)
  app.use(errorHandler)
  return app
}
