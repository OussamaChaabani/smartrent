// Relie l'application à Supabase (utilisé par le serveur et par « npm run essai »)
import { createApp } from './app.js'
import { createComparisonRepository } from './data/comparison.repository.js'
import { createFavoriteRepository } from './data/favorite.repository.js'
import { createListingRepository } from './data/listing.repository.js'
import { createProfileRepository } from './data/profile.repository.js'
import { createSupabaseGateway } from './data/supabase.js'

export function buildApp(config) {
  const gateway = createSupabaseGateway(config)
  return createApp({
    verifyClaims: gateway.verifyClaims,
    repositories: {
      profiles: createProfileRepository(gateway),
      listings: createListingRepository(gateway),
      favorites: createFavoriteRepository(gateway),
      comparisons: createComparisonRepository(gateway),
    },
    corsOrigins: config.corsOrigins,
  })
}
