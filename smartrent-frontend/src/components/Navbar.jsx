import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, initialsOf } from '../context/AuthContext'
import { t } from '../i18n'
import { resetFavoriteCount, useFavoriteCount } from '../lib/favoriteCount'
import LanguageSwitcher from './LanguageSwitcher'
import Logo from './Logo'
import { ChartIcon, ChevronIcon, HeartIcon, HomeIcon, SearchIcon } from './NavIcons'
import './Navbar.css'

// Entrées du menu déroulant (ouvert par le bouton logo)
const ITEMS = [
  { key: 'search', to: '/recherche', label: 'nav.search', desc: 'nav.descSearch', Icon: SearchIcon, tone: 'blue' },
  { key: 'fav', to: '/favoris', label: 'nav.favorites', desc: 'nav.descFav', Icon: HeartIcon, tone: 'coral' },
  { key: 'mine', to: '/mes-annonces', label: 'nav.mine', desc: 'nav.descMine', Icon: HomeIcon, tone: 'amber' },
  { key: 'dash', to: '/dashboard', label: 'nav.dashboard', desc: 'nav.descDash', Icon: ChartIcon, tone: 'green' },
]
// Pages absentes du menu mais nommées à côté du logo
const CURRENT = { search: 'nav.search', compare: 'nav.compare', fav: 'nav.favorites', mine: 'nav.mine', dash: 'nav.dashboard', profile: 'nav.profile' }

export default function Navbar({ active = '' }) {
  const { user, displayName, signOut } = useAuth()
  const favoriteCount = useFavoriteCount(Boolean(user))
  const navigate = useNavigate()
  // « state » est transmis aux liens visiteurs pour ne pas perdre la page demandée
  const { pathname, state } = useLocation()
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const root = useRef(null)
  const guest = !user

  useEffect(() => setOpen(false), [pathname])

  // Échap ferme le menu et rend le focus au bouton ; un clic à l'extérieur le ferme aussi
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    const onClick = (e) => {
      if (root.current && !root.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  const logout = async () => {
    await signOut()
    resetFavoriteCount()
    navigate('/login', { replace: true })
  }
  const close = () => setOpen(false)

  if (guest) {
    return (
      <header className="navbar">
        <div className="navbar__inner">
          <Link to="/" state={state} className="navbar__brand"><Logo /></Link>
          <div className="navbar__spacer" />
          <LanguageSwitcher />
          <Link to="/login" state={state} className="btn2 navbar__guest-login">{t('nav.login')}</Link>
          <Link to="/login?mode=signup" state={state} className="btn1 navbar__guest-login">{t('nav.signup')}</Link>
        </div>
      </header>
    )
  }

  return (
    <header className="navbar" ref={root}>
      <div className="navbar__inner">
        <button
          ref={toggle}
          type="button"
          className={open ? 'navbar__logo-button navbar__logo-button--open' : 'navbar__logo-button'}
          aria-expanded={open}
          aria-controls="navbar-menu"
          aria-label={t('nav.menu')}
          onClick={() => setOpen(!open)}
        >
          <Logo />
          {CURRENT[active] && (
            <>
              <span className="navbar__divider" aria-hidden="true" />
              <span className="navbar__current">{t(CURRENT[active])}</span>
            </>
          )}
          <ChevronIcon width={16} height={16} className="navbar__chevron" />
        </button>
        <div className="navbar__spacer" />
        <span className="navbar__lang navbar__lang--bar"><LanguageSwitcher /></span>
        <Link to="/mes-annonces" className="navbar__publish">{t('nav.publishShort')}</Link>
        <Link to="/profil" className={active === 'profile' ? 'navbar__avatar navbar__avatar--on' : 'navbar__avatar'} aria-label={t('nav.profile')} title={displayName}>
          {initialsOf(displayName)}
        </Link>
      </div>

      {open && (
        <div className="navbar__drop">
          <nav id="navbar-menu" className="navbar__panel" aria-label={t('nav.main')}>
            <p className="navbar__panel-title">{t('nav.menuTitle')}</p>
            {ITEMS.map(({ key, to, label, desc, Icon, tone }) => (
              <Link key={key} to={to} onClick={close} className={key === active ? 'navbar__item navbar__item--on' : 'navbar__item'} aria-current={key === active ? 'page' : undefined}>
                <span className={`navbar__item-icon navbar__item-icon--${tone}`}><Icon /></span>
                <span className="navbar__item-text">
                  <span className="navbar__item-label">{t(label)}</span>
                  <span className="navbar__item-desc">{t(desc)}</span>
                </span>
                {key === 'fav' && favoriteCount > 0 && <span className="navbar__count" aria-label={t('nav.favoritesCount', { count: favoriteCount })}>{favoriteCount}</span>}
                {key === active && <span className="navbar__item-dot" aria-hidden="true" />}
              </Link>
            ))}
            <div className="navbar__rule" />
            <span className="navbar__lang navbar__lang--panel"><LanguageSwitcher /></span>
            <Link to="/mes-annonces" onClick={close} className="navbar__panel-publish">+ {t('nav.publish')}</Link>
            <button type="button" className="navbar__logout" onClick={logout}>{t('nav.logout')}</button>
          </nav>
        </div>
      )}
    </header>
  )
}
