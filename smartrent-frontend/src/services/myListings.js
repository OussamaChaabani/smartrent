// Annonces de la personne connectée, par l'API Express
import { api } from '../lib/api'

const one = (id) => `/listings/${encodeURIComponent(id)}`

export const getMyListings = () => api.get('/me/listings')
export const createListing = async (values) => (await api.post('/listings', values)).listing
export const updateListing = async (id, changes) => (await api.patch(one(id), changes)).listing
export const deleteListing = (id) => api.delete(one(id))
