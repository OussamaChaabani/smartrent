import { useAuth } from '../context/AuthContext'
import Navbar from './Navbar'
import Footer from './Footer'
import TabBar from './TabBar'

// Page d'après la route : la barre d'onglets du téléphone ne montre que ces quatre
const TAB_OF = { search: 'search', fav: 'fav', profile: 'profile' }

// Structure commune des pages : barre de navigation, contenu, pied de page facultatif, barre d'onglets du téléphone.
// width : 'default' | 'narrow' | 'full'
export default function PageLayout({ children, active, width = 'default', footer = false, className = '', mainClassName = '' }) {
  const { user } = useAuth() ?? {}
  const mainClasses = ['ui-main', width !== 'default' && `ui-main--${width}`, mainClassName].filter(Boolean).join(' ')
  return (
    <div className={`ui-page ${user ? 'ui-page--tabs' : ''} ${className}`.trim()}>
      <Navbar active={active} />
      <main className={mainClasses}>{children}</main>
      {footer && <Footer />}
      {user && <TabBar active={TAB_OF[active] ?? ''} />}
    </div>
  )
}
