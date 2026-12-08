// Appel du service IA (FastAPI), jamais depuis le frontend
const TIMEOUT_MS = 5000

export function createAiClient({ url, key, fetchImpl = fetch }) {
  const base = url.replace(/\/+$/, '')
  return {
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
