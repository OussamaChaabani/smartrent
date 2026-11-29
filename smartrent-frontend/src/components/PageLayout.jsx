import Navbar from './Navbar'
import Footer from './Footer'

// Structure commune des pages : barre de navigation, contenu, pied de page facultatif.
// width : 'default' | 'narrow' | 'full'
export default function PageLayout({ children, active, width = 'default', footer = false, className = '', mainClassName = '' }) {
  const mainClasses = ['ui-main', width !== 'default' && `ui-main--${width}`, mainClassName].filter(Boolean).join(' ')
  return (
    <div className={`ui-page ${className}`.trim()}>
      <Navbar active={active} />
      <main className={mainClasses}>{children}</main>
      {footer && <Footer />}
    </div>
  )
}
