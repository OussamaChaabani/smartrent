import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import { translateAuthError } from '../lib/authErrors'
import './NouveauMotDePasse.css'

const label = { fontSize: 14, fontWeight: 600, color: '#334155' }
const field = { display: 'flex', flexDirection: 'column', gap: 6 }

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
    if (password.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères.')
    if (password !== confirm) return setError('Les deux mots de passe ne correspondent pas.')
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
        <p role="status" className="msg ok">Votre mot de passe a été mis à jour.</p>
        <Link to="/recherche" className="cta">Continuer</Link>
      </>
    )
  } else if (invalidLink) {
    content = (
      <>
        <p role="alert" className="msg err">Ce lien est invalide ou a expiré.</p>
        <p style={{ margin: 0, fontSize: 15, color: '#475569' }}>
          Sur la page de connexion, saisissez votre e-mail puis cliquez sur « Réinitialiser ».
        </p>
        <Link to={user ? '/recherche' : '/login'} className="cta">
          {user ? 'Retour à la recherche' : 'Retour à la connexion'}
        </Link>
      </>
    )
  } else {
    content = (
      <form style={{ display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={onSubmit} noValidate>
        <div style={field}>
          <label htmlFor="mdp" style={label}>Nouveau mot de passe</label>
          <input id="mdp" className="fld" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          <span style={{ fontSize: 13, color: '#475569' }}>6 caractères minimum.</span>
        </div>
        <div style={field}>
          <label htmlFor="confirmation" style={label}>Confirmer le mot de passe</label>
          <input id="confirmation" className="fld" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {error && <p role="alert" className="msg err">{error}</p>}
        <button type="submit" className="cta" disabled={busy}>
          {busy ? 'Patientez…' : 'Enregistrer le mot de passe'}
        </button>
      </form>
    )
  }

  return (
    <div className="pg-nouveau-mdp" style={{ minHeight: '100%', background: '#F6F7F9', fontFamily: 'Inter,system-ui,sans-serif', color: '#0F172A' }}>
      <Navbar />
      <main style={{ maxWidth: 440, margin: '0 auto', padding: '48px 24px', display: 'flex', flexDirection: 'column', gap: 22 }}>
        <h1 style={{ margin: 0, fontFamily: "'Space Grotesk',Inter,sans-serif", fontSize: 32, letterSpacing: '-0.02em' }}>Nouveau mot de passe</h1>
        {content}
      </main>
    </div>
  )
}
