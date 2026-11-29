import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import './NotFound.css'

export default function NotFound() {
  return (
    <div className="pg-notfound" style={{ minHeight: '100%', background: '#F6F7F9', fontFamily: 'Inter,system-ui,sans-serif', color: '#0F172A' }}>
      <Navbar />
      <main style={{ maxWidth: 560, margin: '0 auto', padding: '72px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
        <span style={{ fontFamily: "'Space Grotesk',Inter,sans-serif", fontSize: 64, fontWeight: 700, color: '#0F766E' }}>404</span>
        <h1 style={{ margin: 0, fontFamily: "'Space Grotesk',Inter,sans-serif", fontSize: 30, letterSpacing: '-0.02em' }}>Page introuvable</h1>
        <p style={{ margin: 0, fontSize: 16, color: '#475569' }}>La page demandée n’existe pas ou a été déplacée.</p>
        <Link to="/recherche" className="cta">Retour à la recherche</Link>
      </main>
    </div>
  )
}
