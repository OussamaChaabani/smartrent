import { Link } from 'react-router-dom'
import CompareActions from '../components/CompareActions'
import FavoriteCard from '../components/FavoriteCard'
import LocationNotice from '../components/LocationNotice'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import { useCompareSelection } from '../hooks/useCompareSelection'
import { useFavorites } from '../hooks/useFavorites'
import { t } from '../i18n'
import { getFavorites } from '../services/listings'
import './Favoris.css'

const countLabel = (n) => t('favorites.count', { count: n })

export default function Favoris() {
  const state = useAsync(getFavorites)
  const favorites = useFavorites()
  const selection = useCompareSelection()
  // Les favoris retirés disparaissent de la liste
  const listings = state.data?.listings.filter(favorites.isFavorite) ?? []
  const context = state.data?.context

  return (
    <PageLayout active="fav" className="pg-favoris">
      <div className="favorites__header">
        <div>
          <h1 className="ui-title favorites__title">{t('favorites.title')}</h1>
          {state.data && <p className="ui-text">{countLabel(listings.length)}</p>}
        </div>
        {listings.length > 0 && <CompareActions selection={selection} />}
      </div>

      <div className="favorites__messages" aria-live="polite">
        {listings.length > 0 && !context.has_location && <LocationNotice />}
        {selection.message && <p className="ui-alert ui-alert--error">{selection.message}</p>}
        {favorites.error && <p className="ui-alert ui-alert--error">{favorites.error}</p>}
      </div>

      <AsyncContent
        state={state}
        isEmpty={() => listings.length === 0}
        empty={
          <EmptyState title={t('favorites.emptyTitle')} text={t('favorites.emptyText')}>
            <Link to="/recherche" className="ui-btn ui-btn--primary">{t('favorites.find')}</Link>
          </EmptyState>
        }
      >
        {() => (
          <div className="favorites__grid">
            {listings.map((listing, i) => (
              <FavoriteCard
                key={listing.id}
                listing={listing}
                context={context}
                tone={i}
                busy={favorites.isPending(listing.id)}
                onRemove={() => favorites.toggle(listing)}
                compared={selection.includes(listing.id)}
                onToggleCompare={() => selection.toggle(listing.id)}
              />
            ))}
            <Link to="/recherche" className="favorites__more">
              <span aria-hidden="true">+</span>
              {t('favorites.findMore')}
            </Link>
          </div>
        )}
      </AsyncContent>
    </PageLayout>
  )
}
