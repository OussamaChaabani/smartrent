import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import MyListingItem from '../components/MyListingItem'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import { t } from '../i18n'
import { deleteListing, getMyListings } from '../services/myListings'
import './MesAnnonces.css'

const TABS = ['all', 'active', 'draft', 'archived']

function Manager({ initial }) {
  const [listings, setListings] = useState(initial)
  const [tab, setTab] = useState('all')
  // Message laissé par le parcours de publication
  const [message, setMessage] = useState(useLocation().state?.message ?? '')
  const count = (name) => (name === 'all' ? listings.length : listings.filter((l) => l.status === name).length)
  // Un onglet vide n'est proposé que s'il sert à toutes les annonces ou à celui qu'on regarde
  const tabs = TABS.filter((name) => name === 'all' || name === tab || count(name) > 0)
  const shown = tab === 'all' ? listings : listings.filter((l) => l.status === tab)

  const remove = async (id) => {
    await deleteListing(id)
    setListings((all) => all.filter((l) => l.id !== id))
    setMessage(t('mine.deleted'))
  }

  return (
    <>
      <div className="my__message" aria-live="polite">
        {message && <p className="ui-alert ui-alert--success">{message}</p>}
      </div>
      {listings.length > 0 && (
        <div className="my__tabs" role="tablist">
          {tabs.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={name === tab}
              className={name === tab ? 'my__tab my__tab--on' : 'my__tab'}
              onClick={() => setTab(name)}
            >
              {t(`mine.tabs.${name}`, { count: count(name) })}
            </button>
          ))}
        </div>
      )}
      <div className="my__list">
        {listings.length === 0 ? (
          <EmptyState title={t('mine.emptyTitle')} text={t('mine.emptyText')}>
            <Link to="/publier" className="ui-btn ui-btn--primary">{t('mine.add')}</Link>
          </EmptyState>
        ) : (
          shown.map((listing) => <MyListingItem key={listing.id} listing={listing} onDelete={() => remove(listing.id)} />)
        )}
      </div>
    </>
  )
}

export default function MesAnnonces() {
  const state = useAsync(getMyListings)

  return (
    <PageLayout active="mine" className="pg-mesannonces">
      <div className="my__header">
        <div>
          <h1 className="ui-title my__title">{t('mine.title')}</h1>
          <p className="ui-text">{t('mine.subtitle')}</p>
        </div>
        <Link to="/publier" className="ui-btn ui-btn--primary">+ {t('mine.new')}</Link>
      </div>
      <AsyncContent state={state}>
        {(data) => <Manager initial={data.listings} />}
      </AsyncContent>
    </PageLayout>
  )
}
