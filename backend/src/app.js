// Assemble l'application. Les accès extérieurs sont passés en paramètres,
// ce qui permet aux tests de les remplacer.
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { createListingController } from './controllers/listing.controller.js'
import { createProfileController } from './controllers/profile.controller.js'
import { requireAuth } from './middlewares/auth.js'
import { errorHandler, notFound } from './middlewares/errors.js'
import { healthRoutes } from './routes/health.routes.js'
import { listingRoutes } from './routes/listing.routes.js'
import { placesRoutes } from './routes/places.routes.js'
import { profileRoutes } from './routes/profile.routes.js'
import { createListingService } from './services/listing.service.js'
import { createProfileService } from './services/profile.service.js'

export function createApp({ verifyClaims, repositories, corsOrigins }) {
  const app = express()
  app.use(helmet())
  app.use(cors({ origin: corsOrigins }))
  app.use(express.json({ limit: '100kb' }))

  app.use('/api/health', healthRoutes())

  const authenticated = requireAuth(verifyClaims)
  const profileService = createProfileService(repositories.profiles)
  const listingService = createListingService({ listings: repositories.listings, profiles: profileService })

  app.use('/api/profile', authenticated, profileRoutes(createProfileController(profileService)))
  app.use('/api/places', authenticated, placesRoutes())
  app.use('/api/listings', authenticated, listingRoutes(createListingController(listingService)))

  app.use(notFound)
  app.use(errorHandler)
  return app
}
