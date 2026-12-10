import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { MIN_PASSWORD_LENGTH } from '../constants/options'
import { useAuth } from '../context/AuthContext'
import { t } from '../i18n'
import { translateAuthError } from '../lib/authErrors'

export default function NouveauMotDePasse() {
  const { user, updatePassword } = useAuth()
  const { hash } = useLocation()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  // Supabase signale un lien expiré ou déjà utilisé dans la partie « # » de l'URL
  const linkParams = new URLSearchParams(hash.slice(1))
  const invalidLink = linkParams.has('error') || linkParams.has('error_code') || !user

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < MIN_PASSWORD_LENGTH) return setError(t('newPassword.tooShort', { count: MIN_PASSWORD_LENGTH }))
    if (password !== confirm) return setError(t('newPassword.mismatch'))
    setBusy(true)
    try {
      const { error } = await updatePassword(password)
      if (error) setError(translateAuthError(error.message))
      else setDone(true)
    } finally {
      setBusy(false)
    }
  }

  let content
  if (done) {
    content = (
      <>
        <p role="status" className="ui-alert ui-alert--success">{t('newPassword.updated')}</p>
        <Link to="/recherche" className="ui-btn ui-btn--primary">{t('newPassword.continue')}</Link>
      </>
    )
  } else if (invalidLink) {
    content = (
      <>
        <p role="alert" className="ui-alert ui-alert--error">{t('newPassword.invalidLink')}</p>
        <p className="ui-text">{t('newPassword.invalidHelp')}</p>
        <Link to={user ? '/recherche' : '/login'} className="ui-btn ui-btn--primary">
          {user ? t('newPassword.backSearch') : t('newPassword.backLogin')}
        </Link>
      </>
    )
  } else {
    content = (
      <form className="ui-stack" onSubmit={onSubmit} noValidate>
        <div className="ui-field">
          <label htmlFor="mdp" className="ui-label">{t('newPassword.label')}</label>
          <input id="mdp" className="ui-input" type="password" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} value={password} onChange={(e) => setPassword(e.target.value)} />
          <span className="ui-hint">{t('login.minChars', { count: MIN_PASSWORD_LENGTH })}</span>
        </div>
        <div className="ui-field">
          <label htmlFor="confirmation" className="ui-label">{t('newPassword.confirm')}</label>
          <input id="confirmation" className="ui-input" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {error && <p role="alert" className="ui-alert ui-alert--error">{error}</p>}
        <button type="submit" className="ui-btn ui-btn--primary" disabled={busy}>
          {busy ? t('common.busy') : t('newPassword.save')}
        </button>
      </form>
    )
  }

  return (
    <PageLayout width="narrow" mainClassName="ui-stack">
      <h1 className="ui-title">{t('newPassword.label')}</h1>
      {content}
    </PageLayout>
  )
}
