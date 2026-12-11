import { useState } from 'react'
import { adjustFavoriteCount } from '../lib/favoriteCount'
import { addFavorite, removeFavorite } from '../services/listings'

// Ajout et retrait de favoris : affichage immédiat, annulé si l'API refuse
export function useFavorites() {
  const [changed, setChanged] = useState({})
  const [pending, setPending] = useState({})
  const [error, setError] = useState('')

  const isFavorite = (listing) => changed[listing.id] ?? listing.is_favorite

  const toggle = async (listing) => {
    const { id } = listing
    if (pending[id]) return
    const wanted = !isFavorite(listing)
    setError('')
    setPending((current) => ({ ...current, [id]: true }))
    setChanged((current) => ({ ...current, [id]: wanted }))
    try {
      await (wanted ? addFavorite(id) : removeFavorite(id))
      adjustFavoriteCount(wanted ? 1 : -1)
    } catch (failure) {
      setChanged((current) => ({ ...current, [id]: !wanted }))
      setError(failure.message)
    } finally {
      setPending((current) => ({ ...current, [id]: false }))
    }
  }

  return { error, isFavorite, isPending: (id) => Boolean(pending[id]), toggle }
}
