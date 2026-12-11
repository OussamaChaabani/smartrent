import { NavLink } from 'react-router-dom'
import { t } from '../i18n'
import { useFavoriteCount } from '../lib/favoriteCount'
import { HeartIcon, MapIcon, SearchIcon, UserIcon } from './NavIcons'
import './TabBar.css'

// Barre d'onglets du téléphone (masquée dès 640 px) : les quatre pages les plus utilisées
const TABS = [
  { key: 'search', to: '/recherche', end: true, label: 'nav.search', Icon: SearchIcon },
  { key: 'map', to: '/recherche?carte=1', label: 'nav.map', Icon: MapIcon },
  { key: 'fav', to: '/favoris', label: 'nav.favorites', Icon: HeartIcon },
  { key: 'profile', to: '/profil', label: 'nav.tabProfile', Icon: UserIcon },
]

export default function TabBar({ active = '' }) {
  const favoriteCount = useFavoriteCount()
  return (
    <nav className="tab-bar" aria-label={t('nav.tabs')}>
      {TABS.map(({ key, to, label, Icon }) => (
        <NavLink key={key} to={to} className={key === active ? 'tab-bar__tab tab-bar__tab--on' : 'tab-bar__tab'} aria-current={key === active ? 'page' : undefined}>
          <span className="tab-bar__icon">
            <Icon width={22} height={22} />
            {key === 'fav' && favoriteCount > 0 && <span className="tab-bar__count" aria-label={t('nav.favoritesCount', { count: favoriteCount })}>{favoriteCount}</span>}
          </span>
          {t(label)}
        </NavLink>
      ))}
    </nav>
  )
}
