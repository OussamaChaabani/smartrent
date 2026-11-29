import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import './Login.css'

const label = { fontSize: 14, fontWeight: 600, color: '#334155' }
const field = { display: 'flex', flexDirection: 'column', gap: 6 }

// Messages d'erreur Supabase traduits pour l'utilisateur
function translate(msg = '') {
  if (/invalid login credentials/i.test(msg)) return 'E-mail ou mot de passe incorrect.'
  if (/already registered|already exists/i.test(msg)) return 'Un compte existe déjà avec cet e-mail.'
  if (/password should be at least/i.test(msg)) return 'Le mot de passe doit contenir au moins 6 caractères.'
  if (/email not confirmed/i.test(msg)) return 'Confirmez votre e-mail avant de vous connecter.'
  if (/invalid.*email|unable to validate email/i.test(msg)) return 'Adresse e-mail invalide.'
  if (/failed to fetch|network/i.test(msg)) return 'Impossible de joindre le serveur. Vérifiez votre connexion et le fichier .env.'
  return msg || 'Une erreur est survenue.'
}

export default function Login() {
  const { user, signIn, signUp, resetPassword } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [mode, setMode] = useState(params.get('mode') === 'signup' ? 'signup' : 'login')
  const [form, setForm] = useState({ fullName: '', status: 'etudiant', email: '', password: '' })
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const isLogin = mode === 'login'
  const isSignup = mode === 'signup'
  const redirectTo = location.state?.from || '/recherche'

  if (user && !busy) return <Navigate to={redirectTo} replace />

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const switchMode = (m) => {
    setMode(m)
    setError('')
    setInfo('')
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (isSignup && !form.fullName.trim()) return setError('Indiquez votre nom complet.')
    setBusy(true)
    try {
      if (isLogin) {
        const { error } = await signIn(form.email.trim(), form.password)
        if (error) return setError(translate(error.message))
        navigate(redirectTo, { replace: true })
      } else {
        const { data, error } = await signUp({
          email: form.email.trim(),
          password: form.password,
          fullName: form.fullName.trim(),
          status: form.status,
        })
        if (error) return setError(translate(error.message))
        if (data.session) navigate('/profil', { replace: true })
        else setInfo('Compte créé. Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous.')
      }
    } finally {
      setBusy(false)
    }
  }

  const onReset = async () => {
    setError('')
    setInfo('')
    if (!form.email.trim()) return setError('Saisissez votre e-mail, puis cliquez sur « Réinitialiser ».')
    const { error } = await resetPassword(form.email.trim())
    if (error) setError(translate(error.message))
    else setInfo('Un e-mail de réinitialisation vous a été envoyé.')
  }

  return (
    <div className="pg-login" style={{ minHeight: '100%', background: '#F6F7F9', fontFamily: 'Inter,system-ui,sans-serif', color: '#0F172A', display: 'flex', flexDirection: 'column' }}>
      <Navbar active="search" />
      <main style={{ flex: 1, display: 'flex', flexWrap: 'wrap', minHeight: 700 }}>
        <section style={{ flex: '1 1 480px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 32px', boxSizing: 'border-box' }}>
          <div style={{ width: '100%', maxWidth: 440, display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div>
              <h1 style={{ margin: '0 0 6px', fontFamily: "'Space Grotesk',Inter,sans-serif", fontSize: 36, letterSpacing: '-0.02em' }}>Bienvenue sur SmartRent</h1>
              <p style={{ margin: 0, fontSize: 16, color: '#475569' }}>Accédez à vos recommandations et à vos favoris.</p>
            </div>

            <div style={{ display: 'flex', gap: 4, padding: 4, background: '#E9EDF2', borderRadius: 12 }} role="tablist">
              <button type="button" className={isLogin ? 'tab on' : 'tab'} onClick={() => switchMode('login')} role="tab" aria-selected={isLogin}>Connexion</button>
              <button type="button" className={isSignup ? 'tab on' : 'tab'} onClick={() => switchMode('signup')} role="tab" aria-selected={isSignup}>Inscription</button>
            </div>

            <form style={{ display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={onSubmit} noValidate>
              {isSignup && (
                <>
                  <div style={field}>
                    <label htmlFor="nom" style={label}>Nom complet</label>
                    <input id="nom" className="fld" type="text" autoComplete="name" value={form.fullName} onChange={set('fullName')} />
                  </div>
                  <div style={field}>
                    <label htmlFor="statut" style={label}>Je suis</label>
                    <select id="statut" className="fld" value={form.status} onChange={set('status')}>
                      <option value="etudiant">Étudiant(e)</option>
                      <option value="travailleur">Travailleur / travailleuse</option>
                      <option value="particulier">Particulier</option>
                    </select>
                  </div>
                </>
              )}
              <div style={field}>
                <label htmlFor="mail" style={label}>Adresse e-mail</label>
                <input id="mail" className="fld" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
              </div>
              <div style={field}>
                <label htmlFor="mdp" style={label}>Mot de passe</label>
                <input id="mdp" className="fld" type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} required minLength={6} value={form.password} onChange={set('password')} />
                {isSignup && <span style={{ fontSize: 13, color: '#475569' }}>6 caractères minimum.</span>}
              </div>

              {error && <p role="alert" style={{ margin: 0, padding: '10px 14px', borderRadius: 10, background: '#FEE2E2', color: '#991B1B', fontSize: 14 }}>{error}</p>}
              {info && <p role="status" style={{ margin: 0, padding: '10px 14px', borderRadius: 10, background: '#E8F5EC', color: '#166534', fontSize: 14 }}>{info}</p>}

              <button type="submit" className="cta" disabled={busy} style={{ border: 0, cursor: busy ? 'wait' : 'pointer', font: 'inherit', fontWeight: 600, fontSize: 16, opacity: busy ? 0.7 : 1 }}>
                {busy ? 'Patientez…' : isLogin ? 'Se connecter' : 'Créer mon compte'}
              </button>

              {isLogin ? (
                <span style={{ fontSize: 14, color: '#475569', textAlign: 'center' }}>
                  Mot de passe oublié ?{' '}
                  <button type="button" onClick={onReset} style={{ border: 0, background: 'none', padding: 0, color: '#0F766E', textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}>Réinitialiser</button>
                </span>
              ) : (
                <span style={{ fontSize: 14, color: '#475569', textAlign: 'center' }}>Étape suivante : définir votre profil de recherche.</span>
              )}
            </form>
          </div>
        </section>

        <aside style={{ flex: '1 1 420px', background: '#0F3D3A', color: '#fff', display: 'flex', alignItems: 'center', padding: 48, boxSizing: 'border-box' }}>
          <div style={{ maxWidth: 440, display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h2 style={{ margin: 0, fontFamily: "'Space Grotesk',Inter,sans-serif", fontSize: 34, lineHeight: 1.15, letterSpacing: '-0.01em' }}>Une recherche plus rapide, plus claire, plus juste.</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 17, color: '#D3ECE8' }}>
              <span>✓ Recommandations classées par compatibilité</span>
              <span>✓ Prix estimé comparé au prix de l’annonce</span>
              <span>✓ Coût mensuel global avec le transport</span>
              <span>✓ Comparaison de plusieurs logements</span>
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}
