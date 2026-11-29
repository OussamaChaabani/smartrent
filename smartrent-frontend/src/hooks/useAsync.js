import { useEffect, useState } from 'react'

// Chargement de données avec nouvel essai.
// « load » doit rester stable d'un rendu à l'autre (fonction de module ou useCallback).
export function useAsync(load) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)

  useEffect(() => {
    let active = true
    load().then(
      (data) => active && setResult({ load, attempt, data }),
      (error) => active && setResult({ load, attempt, error }),
    )
    return () => {
      active = false
    }
  }, [load, attempt])

  // Un résultat d'une demande précédente n'est jamais affiché
  const current = result?.load === load && result.attempt === attempt ? result : null

  return {
    loading: !current,
    data: current?.data,
    error: current?.error,
    retry: () => setAttempt((n) => n + 1),
  }
}
