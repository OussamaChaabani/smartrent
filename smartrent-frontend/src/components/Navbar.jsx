import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, initialsOf } from '../context/AuthContext'
import Logo from './Logo'
import './Navbar.css'

const LINKS = [
  { key: 'search', label: 'Rechercher', to: '/recherche' },
  { key: 'compare', label: 'Comparer', to: '/comparer' },
  { key: 'fav', label: 'Favoris', to: '/favoris' },
  { key: 'dash', label: 'Tableau de bord', to: '/dashboard' },
  { key: 'mine', label: 'Mes annonces', to: '/mes-annonces' },
]

export default function Navbar({ active = '' }) {
  const { user, displayName, signOut } = useAuth()
  const navigate = useNavigate()
  // « state » est transmis aux liens visiteurs pour ne pas perdre la page demandée
  const { pathname, state } = useLocation()
  // Menu replié sur les écrans étroits
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const guest = !user

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const logout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }
  const close = () => setOpen(false)

  return (
    <header className="navbar">
      <Link to="/" state={state} className="navbar__brand">
        <Logo />
      </Link>

      {guest ? (
        <div className="navbar__guest">
          <Link to="/login" state={state} className="btn2">Se connecter</Link>
          <Link to="/login?mode=signup" state={state} className="btn1">Créer un compte</Link>
        </div>
      ) : (
        <>
          <button ref={toggle} type="button" className="navbar__toggle btn2" aria-expanded={open} aria-controls="navbar-menu" onClick={() => setOpen(!open)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
            Menu
          </button>
          <div id="navbar-menu" className={open ? 'navbar__menu navbar__menu--open' : 'navbar__menu'}>
            <nav className="navbar__links" aria-label="Navigation principale">
              {LINKS.map((l) => (
                <Link key={l.key} to={l.to} onClick={close} className={l.key === active ? 'nl on' : 'nl'}>{l.label}</Link>
              ))}
            </nav>
            <div className="navbar__actions">
              <Link to="/mes-annonces" onClick={close} className="btn2">Publier une annonce</Link>
              <Link to="/profil" onClick={close} className="navbar__profile" aria-label="Mon profil" title={displayName}>
                <span className="navbar__avatar">{initialsOf(displayName)}</span>
                <span className="navbar__profile-label">Mon profil</span>
              </Link>
              <button type="button" onClick={logout} className="btn2">Déconnexion</button>
            </div>
          </div>
        </>
      )}
    </header>
  )
}
