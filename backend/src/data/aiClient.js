// Appel du service IA (FastAPI), jamais depuis le frontend
const TIMEOUT_MS = 5000
const HEALTH_TIMEOUT_MS = 2000

export function createAiClient({ url, key, fetchImpl = fetch }) {
  const base = url.replace(/\/+$/, '')
  return {
    // Le service répond-il ? (GET /health est libre, sans clé)
    async isAlive() {
      try {
        const response = await fetchImpl(`${base}/health`, { signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS) })
        return response.ok
      } catch {
        return false
      }
    },

    async predict(input) {
      let response
      try {
        response = await fetchImpl(`${base}/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-API-Key': key },
          body: JSON.stringify(input),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        })
      } catch {
        throw new Error('Service IA injoignable.')
      }
      if (!response.ok) throw new Error(`Service IA : réponse ${response.status}.`)
      const result = await response.json()
      if (typeof result?.available !== 'boolean') throw new Error('Service IA : réponse inattendue.')
      return result
    },
  }
}
