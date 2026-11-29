import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Session au démarrage + écoute des connexions / déconnexions
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  // Profil de l'utilisateur connecté (table public.profiles)
  useEffect(() => {
    if (!session?.user) {
      setProfile(null)
      return
    }
    supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data))
  }, [session?.user?.id])

  const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password })

  const signUp = async ({ email, password, fullName, status }) => {
    const res = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    // Crée / complète le profil (utile si le trigger handle_new_user n'est pas installé)
    if (!res.error && res.data.session) {
      const { data } = await supabase
        .from('profiles')
        .upsert({ id: res.data.user.id, full_name: fullName, status })
        .select()
        .maybeSingle()
      if (data) setProfile(data)
    }
    return res
  }

  const signOut = () => supabase.auth.signOut()

  const resetPassword = (email) =>
    supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/login' })

  const user = session?.user ?? null
  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email || ''

  return (
    <AuthContext.Provider
      value={{ session, user, profile, setProfile, displayName, loading, signIn, signUp, signOut, resetPassword }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

export function initialsOf(name) {
  const parts = String(name).replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?'
}
