import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

const SESSION_ERROR = 'Impossible de vérifier votre session. Vérifiez votre connexion, puis reconnectez-vous.'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')
  // Vrai après un clic sur un lien « mot de passe oublié »
  const [recovery, setRecovery] = useState(false)
  // Vrai après une déconnexion volontaire : la page quittée n'est pas mémorisée
  const [signedOut, setSignedOut] = useState(false)

  // Session au démarrage + écoute des connexions / déconnexions
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (s) setSessionError('')
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      if (event === 'SIGNED_IN') setSignedOut(false)
      if (event === 'SIGNED_OUT') setRecovery(false)
    })
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        setSession(data.session)
        if (error) setSessionError(SESSION_ERROR)
      })
      .catch(() => setSessionError(SESSION_ERROR))
      .finally(() => setLoading(false))
    return () => sub.subscription.unsubscribe()
  }, [])

  // Profil de l'utilisateur connecté (table public.profiles)
  useEffect(() => {
    setProfile(null)
    if (!session?.user) return
    let active = true
    supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setProfile(data)
      })
    return () => {
      active = false
    }
  }, [session?.user?.id])

  const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password })

  const signUp = async ({ email, password, fullName, status }) => {
    const res = await supabase.auth.signUp({
      email,
      password,
      // Lues par le trigger handle_new_user, même si l'e-mail reste à confirmer
      options: { data: { full_name: fullName, status } },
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

  // Déconnexion de cet appareil seulement (les autres sessions restent ouvertes)
  const signOut = () => {
    setSignedOut(true)
    return supabase.auth.signOut({ scope: 'local' })
  }

  const resetPassword = (email) =>
    supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/nouveau-mot-de-passe',
    })

  const updatePassword = async (password) => {
    const res = await supabase.auth.updateUser({ password })
    if (!res.error) setRecovery(false)
    return res
  }

  const user = session?.user ?? null
  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email || ''

  return (
    <AuthContext.Provider
      value={{
        session, user, profile, setProfile, displayName,
        loading, sessionError, recovery, signedOut,
        signIn, signUp, signOut, resetPassword, updatePassword,
      }}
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
