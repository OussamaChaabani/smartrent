import { NavLink } from 'react-router-dom'
import { t } from '../i18n'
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
  return (
    <nav className="tab-bar" aria-label={t('nav.tabs')}>
      {TABS.map(({ key, to, label, Icon }) => (
        <NavLink key={key} to={to} className={key === active ? 'tab-bar__tab tab-bar__tab--on' : 'tab-bar__tab'} aria-current={key === active ? 'page' : undefined}>
          <Icon width={22} height={22} />
          {t(label)}
        </NavLink>
      ))}
    </nav>
  )
}
