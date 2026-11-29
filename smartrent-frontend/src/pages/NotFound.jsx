import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import './NotFound.css'

export default function NotFound() {
  return (
    <PageLayout className="pg-notfound" mainClassName="notfound">
      <span className="notfound__code">404</span>
      <h1 className="ui-title">Page introuvable</h1>
      <p className="ui-text">La page demandée n’existe pas ou a été déplacée.</p>
      <Link to="/recherche" className="ui-btn ui-btn--primary">Retour à la recherche</Link>
    </PageLayout>
  )
}
