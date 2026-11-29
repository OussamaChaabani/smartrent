// Tableau de bord, par l'API Express
import { api } from '../lib/api'

export const getDashboard = () => api.get('/dashboard')
