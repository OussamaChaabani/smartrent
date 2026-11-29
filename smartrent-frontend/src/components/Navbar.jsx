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
  // Transmis aux liens visiteurs pour ne pas perdre la page demandée
  const { state } = useLocation()
  const guest = !user
  const logout = async () => {
    await signOut()
    navigate('/login', { replace: true })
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
        <Link to="/" state={state} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: '#0F172A', minHeight: 44 }}>
          <Logo />
        </Link>
        {!guest && (
          <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }} aria-label="Navigation principale">
            {LINKS.map((l) => (
              <Link key={l.key} to={l.to} className={l.key === active ? 'nl on' : 'nl'}>{l.label}</Link>
            ))}
          </nav>
        )}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        {guest ? (
          <>
            <Link to="/login" state={state} className="btn2">Se connecter</Link>
            <Link to="/login?mode=signup" state={state} className="btn1">Créer un compte</Link>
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
