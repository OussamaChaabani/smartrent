import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { MIN_PASSWORD_LENGTH, PROFILE_DEFAULTS, USER_STATUSES } from '../constants/options'
import { useAuth } from '../context/AuthContext'
import { translateAuthError } from '../lib/authErrors'
import { safeReturnPath } from '../lib/redirect'
import { emailError } from '../lib/validation'
import './Login.css'

const BENEFITS = [
  'Recommandations classées par compatibilité',
  'Prix estimé comparé au prix de l’annonce',
  'Coût mensuel global avec le transport',
  'Comparaison de plusieurs logements',
]

export default function Login() {
  const { user, sessionError, signIn, signUp, resetPassword } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const [form, setForm] = useState({ fullName: '', status: PROFILE_DEFAULTS.status, email: '', password: '' })
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  // L'onglet actif vient de l'URL (?mode=signup)
  const mode = params.get('mode') === 'signup' ? 'signup' : 'login'
  const isLogin = mode === 'login'
  const isSignup = mode === 'signup'

  // Page demandée avant la connexion ; « / » n'en est pas une
  const redirectTo = safeReturnPath(location.state?.from, isSignup ? '/profil' : '/recherche')

  useEffect(() => {
    setError('')
    setInfo('')
  }, [mode])

  if (user && !busy) return <Navigate to={redirectTo} replace />

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const switchMode = (m) =>
    setParams(m === 'signup' ? { mode: 'signup' } : {}, { replace: true, state: location.state })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (isSignup && !form.fullName.trim()) return setError('Indiquez votre nom complet.')
    const invalidEmail = emailError(form.email)
    if (invalidEmail) return setError(invalidEmail)
    setBusy(true)
    try {
      if (isLogin) {
        const { error } = await signIn(form.email.trim(), form.password)
        if (error) return setError(translateAuthError(error.message))
        navigate(redirectTo, { replace: true })
      } else {
        const { data, error } = await signUp({
          email: form.email.trim(),
          password: form.password,
          fullName: form.fullName.trim(),
          status: form.status,
        })
        if (error) return setError(translateAuthError(error.message))
        if (data.session) navigate(redirectTo, { replace: true })
        else setInfo('Compte créé. Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous.')
      }
    } finally {
      setBusy(false)
    }
  }

  const onReset = async () => {
    setError('')
    setInfo('')
    const invalidEmail = emailError(form.email)
    if (invalidEmail) return setError(invalidEmail)
    const { error } = await resetPassword(form.email.trim())
    if (error) setError(translateAuthError(error.message))
    else setInfo('Un e-mail de réinitialisation vous a été envoyé.')
  }

  const shownError = error || sessionError

  return (
    <PageLayout width="full" className="pg-login" mainClassName="login">
      <section className="login__form-side">
        <div className="login__content">
          <div>
            <h1 className="ui-title login__title">Bienvenue sur SmartRent</h1>
            <p className="ui-text">Accédez à vos recommandations et à vos favoris.</p>
          </div>

          <div className="login__tabs" role="tablist">
            <button type="button" className="login__tab" onClick={() => switchMode('login')} role="tab" aria-selected={isLogin}>Connexion</button>
            <button type="button" className="login__tab" onClick={() => switchMode('signup')} role="tab" aria-selected={isSignup}>Inscription</button>
          </div>

          <form className="ui-stack" onSubmit={onSubmit} noValidate>
            {isSignup && (
              <>
                <div className="ui-field">
                  <label htmlFor="nom" className="ui-label">Nom complet</label>
                  <input id="nom" className="ui-input" type="text" autoComplete="name" value={form.fullName} onChange={set('fullName')} />
                </div>
                <div className="ui-field">
                  <label htmlFor="statut" className="ui-label">Je suis</label>
                  <select id="statut" className="ui-input" value={form.status} onChange={set('status')}>
                    {USER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              </>
            )}
            <div className="ui-field">
              <label htmlFor="mail" className="ui-label">Adresse e-mail</label>
              <input id="mail" className="ui-input" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
            </div>
            <div className="ui-field">
              <label htmlFor="mdp" className="ui-label">Mot de passe</label>
              <input id="mdp" className="ui-input" type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} required minLength={MIN_PASSWORD_LENGTH} value={form.password} onChange={set('password')} />
              {isSignup && <span className="ui-hint">{MIN_PASSWORD_LENGTH} caractères minimum.</span>}
            </div>

            {shownError && <p role="alert" className="ui-alert ui-alert--error">{shownError}</p>}
            {info && <p role="status" className="ui-alert ui-alert--success">{info}</p>}

            <button type="submit" className="ui-btn ui-btn--primary" disabled={busy}>
              {busy ? 'Patientez…' : isLogin ? 'Se connecter' : 'Créer mon compte'}
            </button>

            {isLogin ? (
              <span className="login__note">
                Mot de passe oublié ?{' '}
                <button type="button" className="ui-link-button" onClick={onReset}>Réinitialiser</button>
              </span>
            ) : (
              <span className="login__note">Étape suivante : définir votre profil de recherche.</span>
            )}
          </form>
        </div>
      </section>

      <aside className="login__aside">
        <div className="login__aside-content">
          <h2>Une recherche plus rapide, plus claire, plus juste.</h2>
          <div className="login__benefits">
            {BENEFITS.map((benefit) => <span key={benefit}>✓ {benefit}</span>)}
          </div>
        </div>
      </aside>
    </PageLayout>
  )
}
