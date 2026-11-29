// Comparaisons, par l'API Express
import { api } from '../lib/api'

export const compareListings = (ids) => api.get(`/listings/compare?ids=${ids.map(encodeURIComponent).join(',')}`)
export const saveComparison = (ids) => api.post('/comparisons', { listing_ids: ids })
