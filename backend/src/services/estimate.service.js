// Estimation du loyer par le service IA, enregistrée avec l'annonce
import { ESTIMATE_FIELDS, isComputed, toAiInput, toColumns } from '../domain/estimate.js'

export function createEstimator({ ai, estimates, now = () => new Date() }) {
  async function refresh(listing) {
    const columns = toColumns(await ai.predict(toAiInput(listing)), now())
    await estimates.save(listing.id, columns)
    return columns
  }

  return {
    refresh,

    // Vrai si l'annonce créée ou modifiée demande un nouveau calcul
    needsRefresh(listing, changes) {
      return !changes || !listing.estimate_status || ESTIMATE_FIELDS.some((field) => field in changes)
    },

    // Recalcule toutes les annonces ; une annonce en échec n'arrête pas les autres
    async refreshAll(onProgress = () => {}) {
      const summary = { ok: 0, unavailable: 0, failed: 0 }
      for (const listing of await estimates.listAll()) {
        try {
          const columns = await refresh(listing)
          summary[isComputed(columns.estimate_status) ? 'ok' : 'unavailable'] += 1
        } catch (error) {
          summary.failed += 1
          onProgress(listing.id, error)
        }
      }
      return summary
    },
  }
}
