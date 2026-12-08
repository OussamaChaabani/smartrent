// Recalcule l'estimation de toutes les annonces : « npm run recalcul »
import { readConfig } from '../src/config/env.js'
import { createAiClient } from '../src/data/aiClient.js'
import { createEstimateRepository } from '../src/data/estimate.repository.js'
import { createSupabaseGateway } from '../src/data/supabase.js'
import { createEstimator } from '../src/services/estimate.service.js'

let config
try {
  config = readConfig()
  if (!config.estimation) throw new Error('Renseignez SUPABASE_SECRET_KEY et AI_SERVICE_KEY dans backend/.env.')
} catch (error) {
  console.error(error.message)
  process.exit(1)
}

const estimator = createEstimator({
  ai: createAiClient(config.estimation.ai),
  estimates: createEstimateRepository(createSupabaseGateway(config)),
})
const summary = await estimator.refreshAll((id, error) => console.error(`Annonce ${id} : ${error.message}`))
console.log(`Estimations recalculées : ${summary.ok} calculées, ${summary.unavailable} non disponibles, ${summary.failed} en échec.`)
process.exit(summary.failed ? 1 : 0)
