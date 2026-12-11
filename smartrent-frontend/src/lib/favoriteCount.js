// Nombre de favoris affiché dans le menu : lu une fois puis mis à jour quand on ajoute ou retire un favori
import { useEffect, useState } from 'react'
import { getFavorites } from '../services/listings'

let count = null
let loading = false
const listeners = new Set()
const publish = () => listeners.forEach((listener) => listener(count))

export function setFavoriteCount(n) {
  count = n
  publish()
}

export function adjustFavoriteCount(delta) {
  if (count !== null) setFavoriteCount(Math.max(0, count + delta))
}

export function resetFavoriteCount() {
  count = null
  publish()
}

export function useFavoriteCount(enabled = true) {
  const [value, setValue] = useState(count)
  useEffect(() => {
    if (!enabled) return undefined
    listeners.add(setValue)
    setValue(count)
    if (count === null && !loading) {
      loading = true
      getFavorites()
        .then((result) => setFavoriteCount(result.listings.length))
        .catch(() => {}) // un badge manquant ne gêne pas
        .finally(() => { loading = false })
    }
    return () => listeners.delete(setValue)
  }, [enabled])
  return value
}
