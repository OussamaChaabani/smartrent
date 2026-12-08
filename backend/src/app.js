// Assemble l'application. Les accès extérieurs sont passés en paramètres,
// ce qui permet aux tests de les remplacer.
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { createComparisonController } from './controllers/comparison.controller.js'
import { createDashboardController } from './controllers/dashboard.controller.js'
import { createFavoriteController } from './controllers/favorite.controller.js'
import { createListingController } from './controllers/listing.controller.js'
import { createProfileController } from './controllers/profile.controller.js'
import { requireAuth } from './middlewares/auth.js'
import { errorHandler, notFound } from './middlewares/errors.js'
import { comparisonRoutes } from './routes/comparison.routes.js'
import { dashboardRoutes } from './routes/dashboard.routes.js'
import { favoriteRoutes } from './routes/favorite.routes.js'
import { healthRoutes } from './routes/health.routes.js'
import { listingRoutes } from './routes/listing.routes.js'
import { meRoutes } from './routes/me.routes.js'
import { placesRoutes } from './routes/places.routes.js'
import { profileRoutes } from './routes/profile.routes.js'
import { createComparisonService } from './services/comparison.service.js'
import { createDashboardService } from './services/dashboard.service.js'
import { createFavoriteService } from './services/favorite.service.js'
import { createListingService } from './services/listing.service.js'
import { createOwnListingService } from './services/ownListing.service.js'
import { createProfileService } from './services/profile.service.js'

export function createApp({ verifyClaims, repositories, corsOrigins, estimator = null, checkAi = null }) {
  const app = express()
  app.use(helmet())
  app.use(cors({ origin: corsOrigins }))
  app.use(express.json({ limit: '100kb' }))

  app.use('/api/health', healthRoutes(checkAi))

  const authenticated = requireAuth(verifyClaims)
  const profiles = createProfileService(repositories.profiles)
  const dependencies = { ...repositories, profiles, estimator }

  const comparison = createComparisonService(dependencies)
  const listing = createListingController(
    createListingService(dependencies),
    createOwnListingService(dependencies),
    comparison,
  )
  const favorite = createFavoriteController(createFavoriteService(dependencies))
  const dashboard = createDashboardController(createDashboardService(dependencies))

  app.use('/api/profile', authenticated, profileRoutes(createProfileController(profiles)))
  app.use('/api/places', authenticated, placesRoutes())
  app.use('/api/listings', authenticated, listingRoutes(listing))
  app.use('/api/me', authenticated, meRoutes(listing))
  app.use('/api/favorites', authenticated, favoriteRoutes(favorite))
  app.use('/api/comparisons', authenticated, comparisonRoutes(createComparisonController(comparison)))
  app.use('/api/dashboard', authenticated, dashboardRoutes(dashboard))

  app.use(notFound)
  app.use(errorHandler)
  return app
}
