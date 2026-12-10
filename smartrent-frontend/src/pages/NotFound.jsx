import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { t } from '../i18n'
import './NotFound.css'

export default function NotFound() {
  return (
    <PageLayout className="pg-notfound" mainClassName="notfound">
      <span className="notfound__code">404</span>
      <h1 className="ui-title">{t('notFound.title')}</h1>
      <p className="ui-text">{t('notFound.text')}</p>
      <Link to="/recherche" className="ui-btn ui-btn--primary">{t('notFound.back')}</Link>
    </PageLayout>
  )
}
