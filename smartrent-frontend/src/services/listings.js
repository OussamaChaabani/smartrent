// Annonces et favoris, par l'API Express
import { api } from '../lib/api'

// query : paramètres de la recherche (voir lib/searchFilters.js)
export function searchListings(query = '', page = 1) {
  const params = new URLSearchParams(query)
  if (page > 1) params.set('page', String(page))
  const search = params.toString()
  return api.get(search ? `/listings?${search}` : '/listings')
}

// Demandes de fiche en cours : une fiche ouverte ne compte qu'une consultation,
// même si React lance deux fois son chargement en développement
const opening = new Map()

// { listing, context }, ou null si l'annonce n'existe pas
export function getListing(id) {
  if (!id) return Promise.resolve(null)
  if (!opening.has(id)) {
    const request = api
      .get(`/listings/${encodeURIComponent(id)}`)
      .catch((error) => {
        if (error.code === 'listing_not_found') return null
        throw error
      })
      .finally(() => opening.delete(id))
    opening.set(id, request)
  }
  return opening.get(id)
}

export const getFavorites = () => api.get('/favorites')
export const addFavorite = (id) => api.put(`/favorites/${encodeURIComponent(id)}`)
export const removeFavorite = (id) => api.delete(`/favorites/${encodeURIComponent(id)}`)
