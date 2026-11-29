// Client de l'API utilisé par les services
import { createApiClient } from './apiClient'
import { supabase } from './supabase'

export const api = createApiClient({
  baseUrl: (import.meta.env.VITE_API_URL || 'http://localhost:3001/api').replace(/\/+$/, ''),

  getToken: async () => (await supabase.auth.getSession()).data.session?.access_token,

  refresh: async () => {
    const { data, error } = await supabase.auth.refreshSession()
    if (error?.name === 'AuthRetryableFetchError') return 'unreachable'
    return !error && data.session ? 'renewed' : 'expired'
  },

  // La page demandée reste mémorisée : elle sera rouverte après la reconnexion
  signOut: () => supabase.auth.signOut({ scope: 'local' }),
})
