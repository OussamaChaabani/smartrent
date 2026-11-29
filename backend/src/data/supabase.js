// Seul endroit qui crée des clients Supabase.
import { createClient } from '@supabase/supabase-js'

const NO_SESSION = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }

export function createSupabaseGateway({ supabaseUrl, supabaseKey }) {
  const authClient = createClient(supabaseUrl, supabaseKey, { auth: NO_SESSION })

  return {
    // Vérifie la signature et l'expiration du jeton
    verifyClaims: (token) => authClient.auth.getClaims(token),

    // Client agissant au nom de la personne connectée : les règles RLS s'appliquent
    clientFor: (token) =>
      createClient(supabaseUrl, supabaseKey, {
        auth: NO_SESSION,
        global: { headers: { Authorization: `Bearer ${token}` } },
      }),
  }
}
