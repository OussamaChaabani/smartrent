import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import ListingCard from '../components/ListingCard'
import LocationNotice from '../components/LocationNotice'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import { useCompareSelection } from '../hooks/useCompareSelection'
import { useFavorites } from '../hooks/useFavorites'
import { t } from '../i18n'
import { setFavoriteCount } from '../lib/favoriteCount'
import { MAX_COMPARED, MIN_COMPARED } from '../lib/compareSelection'
import { getFavorites } from '../services/listings'
import './Favoris.css'

const countLabel = (n) => t('favorites.count', { count: n })

export default function Favoris() {
  const state = useAsync(getFavorites)
  const favorites = useFavorites()
  const selection = useCompareSelection()
  // Les favoris retirés disparaissent de la liste
  const listings = state.data?.listings.filter(favorites.isFavorite) ?? []
  useEffect(() => {
    if (state.data) setFavoriteCount(state.data.listings.length)
  }, [state.data])
  const context = state.data?.context

  return (
    <PageLayout active="fav" className="pg-favoris">
      <div className="favorites__header">
        <div>
          <h1 className="ui-title favorites__title">{t('favorites.title')}</h1>
          {state.data && <p className="ui-text">{countLabel(listings.length)}</p>}
        </div>
      </div>

      <div className="favorites__messages" aria-live="polite">
        {listings.length > 0 && !context.has_location && <LocationNotice />}
        {selection.message && <p className="ui-alert ui-alert--error">{selection.message}</p>}
        {favorites.error && <p className="ui-alert ui-alert--error">{favorites.error}</p>}
      </div>

      {listings.length >= MIN_COMPARED && (
        <section className="favorites__compare" aria-label={t('favorites.compareTitle')}>
          <p className="favorites__compare-text"><strong>{t('favorites.compareTitle')}</strong> {t('favorites.compareText')}</p>
          <Link
            to="/comparer"
            className="favorites__compare-button"
            onClick={() => selection.select(listings.map((l) => l.id))}
          >
            {listings.length > MAX_COMPARED
              ? t('favorites.compareFirst', { count: MAX_COMPARED })
              : t('favorites.compareAll', { count: listings.length })}
          </Link>
        </section>
      )}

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
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                context={context}
                from="/favoris"
                favorite
                favoriteBusy={favorites.isPending(listing.id)}
                onToggleFavorite={() => favorites.toggle(listing)}
                compared={selection.includes(listing.id)}
                onToggleCompare={() => selection.toggle(listing.id)}
              />
            ))}
          </div>
        )}
      </AsyncContent>
    </PageLayout>
  )
}
