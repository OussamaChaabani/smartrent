import { api } from '../lib/api'

// { regions, places } : lieux de référence proposés par l'API
export const getPlaces = () => api.get('/places')
