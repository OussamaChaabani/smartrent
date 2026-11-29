import { Link, useNavigate } from 'react-router-dom'
import { useAuth, initialsOf } from '../context/AuthContext'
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
  const guest = !user
  const links = guest ? LINKS.slice(0, 1) : LINKS
  const logout = async () => {
    await signOut()
    navigate('/')
  }
  return (
    <header
      style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
        gap: '12px 24px', padding: '10px 32px', background: '#fff', borderBottom: '1px solid #E3E7EC',
        fontFamily: 'Inter, system-ui, sans-serif', boxSizing: 'border-box', width: '100%',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 28px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: '#0F172A', minHeight: 44 }}>
          <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
            <rect width="30" height="30" rx="8" fill="#0F766E" />
            <path d="M8 14.5 15 8l7 6.5V22a1 1 0 0 1-1 1h-4v-5h-4v5H9a1 1 0 0 1-1-1v-7.5Z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          <span style={{ fontFamily: "'Space Grotesk', Inter, sans-serif", fontWeight: 700, fontSize: 21, letterSpacing: '-0.01em' }}>SmartRent</span>
        </Link>
        <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }} aria-label="Navigation principale">
          {links.map((l) => (
            <Link key={l.key} to={l.to} className={l.key === active ? 'nl on' : 'nl'}>{l.label}</Link>
          ))}
        </nav>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        {guest ? (
          <>
            <Link to="/login" className="btn2">Se connecter</Link>
            <Link to="/login?mode=signup" className="btn1">Créer un compte</Link>
          </>
        ) : (
          <>
            <Link to="/mes-annonces" className="btn2">Publier une annonce</Link>
            <Link to="/profil" aria-label="Mon profil" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: 22, background: '#E6F4F1', color: '#0B5F58', fontWeight: 600, fontSize: 15, textDecoration: 'none' }} title={displayName}>{initialsOf(displayName)}</Link>
            <button type="button" onClick={logout} className="btn2" style={{ cursor: 'pointer', font: 'inherit', fontSize: 15 }}>Déconnexion</button>
          </>
        )}
      </div>
    </header>
  )
}
