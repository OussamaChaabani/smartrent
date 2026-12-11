import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import GoogleButton from '../components/GoogleButton'
import PageLayout from '../components/PageLayout'
import { MIN_PASSWORD_LENGTH, PROFILE_DEFAULTS, USER_STATUSES } from '../constants/options'
import { useAuth } from '../context/AuthContext'
import { t } from '../i18n'
import { translateAuthError } from '../lib/authErrors'
import { safeReturnPath } from '../lib/redirect'
import { emailError } from '../lib/validation'
import './Login.css'

const benefits = () => [
  t('login.benefits.ranked'),
  t('login.benefits.estimate'),
  t('login.benefits.cost'),
  t('login.benefits.compare'),
]

export default function Login() {
  const { user, sessionError, signIn, signInWithGoogle, signUp, resetPassword } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const [form, setForm] = useState({ fullName: '', status: PROFILE_DEFAULTS.status, email: '', password: '' })
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // L'onglet actif vient de l'URL (?mode=signup)
  const mode = ['signup', 'reset'].includes(params.get('mode')) ? params.get('mode') : 'login'
  const isLogin = mode === 'login'
  const isSignup = mode === 'signup'
  const isReset = mode === 'reset'

  // Page demandée avant la connexion ; « / » n'en est pas une
  const redirectTo = safeReturnPath(location.state?.from, isSignup ? '/profil' : '/recherche')

  useEffect(() => {
    setError('')
    setInfo('')
  }, [mode])

  if (user && !busy) return <Navigate to={redirectTo} replace />

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const switchMode = (m) =>
    setParams(m === 'login' ? {} : { mode: m }, { replace: true, state: location.state })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (isReset) return onReset()
    if (isSignup && !form.fullName.trim()) return setError(t('login.nameRequired'))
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
        else setInfo(t('login.created'))
      }
    } finally {
      setBusy(false)
    }
  }

  const onGoogle = async () => {
    setError('')
    setInfo('')
    setBusy(true)
    const { error } = await signInWithGoogle(redirectTo)
    // En cas de succès la page est quittée ; sinon le bouton redevient disponible
    if (error) {
      setError(translateAuthError(error.message))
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
    else setInfo(t('login.resetSent'))
  }

  const shownError = error || sessionError

  return (
    <PageLayout width="full" className="pg-login" mainClassName="login">
      <aside className="login__aside">
        <div className="login__aside-content">
          <span className="login__badge">● {t('login.badge')}</span>
          <h2>{t('login.headline')}</h2>
          <p>{t('login.headlineText')}</p>
          <div className="login__benefits">
            {benefits().map((benefit) => <span key={benefit}><span className="login__tick" aria-hidden="true">✓</span>{benefit}</span>)}
          </div>
        </div>
      </aside>

      <section className="login__form-side">
        <div className="login__content">
          <div>
            <h1 className="ui-title login__title">{isReset ? t('login.resetTitle') : isLogin ? t('login.welcome') : t('login.welcomeSignup')}</h1>
            <p className="ui-text">{isReset ? t('login.resetIntro') : isLogin ? t('login.intro') : t('login.introSignup')}</p>
          </div>

          {!isReset && <div className="login__tabs" role="tablist">
            <button type="button" className="login__tab" onClick={() => switchMode('login')} role="tab" aria-selected={isLogin}>{t('login.tabLogin')}</button>
            <button type="button" className="login__tab" onClick={() => switchMode('signup')} role="tab" aria-selected={isSignup}>{t('login.tabSignup')}</button>
          </div>}

          {!isReset && (
            <>
              <GoogleButton onClick={onGoogle} disabled={busy} />
              <div className="google-divider" aria-hidden="true">{t('login.or')}</div>
            </>
          )}

          <form className="ui-stack" onSubmit={onSubmit} noValidate>
            {isSignup && (
              <>
                <div className="ui-field">
                  <label htmlFor="nom" className="ui-label">{t('login.fullName')}</label>
                  <input id="nom" className="ui-input" type="text" autoComplete="name" value={form.fullName} onChange={set('fullName')} />
                </div>
                <div className="ui-field">
                  <label htmlFor="statut" className="ui-label">{t('login.iAm')}</label>
                  <select id="statut" className="ui-input" value={form.status} onChange={set('status')}>
                    {USER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              </>
            )}
            <div className="ui-field">
              <label htmlFor="mail" className="ui-label">{t('login.email')}</label>
              <input id="mail" className="ui-input" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
            </div>
            {!isReset && <div className="ui-field">
              <label htmlFor="mdp" className="ui-label">{t('login.password')}</label>
              <div className="login__password">
                <input id="mdp" className="ui-input" type={showPassword ? 'text' : 'password'} autoComplete={isLogin ? 'current-password' : 'new-password'} required minLength={MIN_PASSWORD_LENGTH} value={form.password} onChange={set('password')} />
                <button type="button" className="login__eye" aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
                    {showPassword && <path d="M4 4l16 16" />}
                  </svg>
                </button>
              </div>
              {isSignup && <span className="ui-hint">{t('login.minChars', { count: MIN_PASSWORD_LENGTH })}</span>}
            </div>}

            {shownError && <p role="alert" className="ui-alert ui-alert--error">{shownError}</p>}
            {info && <p role="status" className="ui-alert ui-alert--success">{info}</p>}

            {isLogin && (
              <div className="login__forgot">
                <button type="button" className="ui-link-button" onClick={() => switchMode('reset')}>{t('login.forgot')}</button>
              </div>
            )}

            <button type="submit" className="ui-btn ui-btn--primary login__submit" disabled={busy}>
              {busy ? t('common.busy') : isReset ? t('login.sendLink') : isLogin ? t('login.submitLogin') : t('login.submitSignup')}
            </button>

            {isReset ? (
              <span className="login__note">
                {t('login.remember')} <button type="button" className="ui-link-button" onClick={() => switchMode('login')}>{t('login.submitLogin')}</button>
              </span>
            ) : (
              <span className="login__note">{isLogin ? t('login.secure') : t('login.next')}</span>
            )}
          </form>
        </div>
      </section>
    </PageLayout>
  )
}
