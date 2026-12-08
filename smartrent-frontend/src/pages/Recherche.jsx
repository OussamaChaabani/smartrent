import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import Collapsible from '../components/Collapsible'
import CompareActions from '../components/CompareActions'
import FilterSidebar from '../components/FilterSidebar'
import ListingCard from '../components/ListingCard'
import LocationNotice from '../components/LocationNotice'
import MapView from '../components/MapView'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import { useCompareSelection } from '../hooks/useCompareSelection'
import { useFavorites } from '../hooks/useFavorites'
import { formatPrice } from '../lib/format'
import { originOf } from '../lib/mapPoints'
import { joinFacts } from '../lib/listingText'
import { NO_FILTERS, SORTS, hasFilters, parseSearch, toSearchParams } from '../lib/searchFilters'
import { searchListings } from '../services/listings'
import './Recherche.css'

function Results({ first, query, selection, favorites, onListings }) {
  // Pages suivantes, ajoutées à la demande
  const [more, setMore] = useState({ listings: [], page: 1, loading: false, error: '' })
  const known = new Set(first.listings.map((l) => l.id))
  const listings = [...first.listings, ...more.listings.filter((l) => !known.has(l.id))]
  const hasMore = more.page * first.limit < first.total
  // La carte montre les mêmes logements que la liste, « Voir plus » compris
  useEffect(() => onListings(listings), [onListings, listings.length]) // eslint-disable-line react-hooks/exhaustive-deps
  const from = query ? `/recherche?${query}` : '/recherche'

  const loadMore = async () => {
    setMore((current) => ({ ...current, loading: true, error: '' }))
    try {
      const next = await searchListings(query, more.page + 1)
      setMore((current) => ({
        listings: [...current.listings, ...next.listings], page: current.page + 1, loading: false, error: '',
      }))
    } catch (error) {
      setMore((current) => ({ ...current, loading: false, error: error.message }))
    }
  }

  return (
    <>
      {listings.map((listing) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          context={first.context}
          from={from}
          favorite={favorites.isFavorite(listing)}
          favoriteBusy={favorites.isPending(listing.id)}
          onToggleFavorite={() => favorites.toggle(listing)}
          compared={selection.includes(listing.id)}
          onToggleCompare={() => selection.toggle(listing.id)}
        />
      ))}
      {more.error && <p className="ui-alert ui-alert--error" role="alert">{more.error}</p>}
      {hasMore && (
        <button type="button" className="ui-btn ui-btn--secondary" onClick={loadMore} disabled={more.loading}>
          {more.loading ? 'Chargement…' : 'Voir plus de logements'}
        </button>
      )}
    </>
  )
}

export default function Recherche() {
  const [params, setParams] = useSearchParams()
  const { filters, sort } = parseSearch(params)
  const query = toSearchParams(filters, sort).toString()
  const load = useCallback(() => searchListings(query), [query])
  const state = useAsync(load)
  const [mapped, setMapped] = useState([])
  const selection = useCompareSelection()
  const favorites = useFavorites()
  // Change à chaque navigation, même vers des filtres identiques
  const { key: visit } = useLocation()
  const { data } = state
  const context = data?.context
  const filtered = hasFilters(filters)
  const apply = (next) => setParams(toSearchParams(next, sort))

  return (
    <PageLayout active="search" className="pg-recherche" mainClassName="search">
      <div className="search__header">
        <div>
          <h1 className="ui-title search__title">Logements recommandés pour vous</h1>
          {context && (
            <p className="ui-text search__subtitle">
              {joinFacts(
                context.place && `Autour de ${context.place}`,
                context.region,
                `budget ${formatPrice(context.budget_max)} max`,
                'classés selon votre profil',
              )}
            </p>
          )}
        </div>
        <CompareActions selection={selection} />
      </div>

      <div className="search__messages" aria-live="polite">
        {context && !context.has_location && <LocationNotice />}
        {selection.message && <p className="ui-alert ui-alert--error">{selection.message}</p>}
        {favorites.error && <p className="ui-alert ui-alert--error">{favorites.error}</p>}
      </div>

      <div className="search__columns">
        {/* La clé remet les champs à jour et referme le panneau après chaque recherche */}
        <Collapsible key={visit} className="search__filters" showLabel="Filtres" hideLabel="Masquer les filtres">
          <FilterSidebar filters={filters} onApply={apply} />
        </Collapsible>

        <section className="search__results">
          <div className="search__sort">
            <span className="search__count">
              {data && <><strong>{data.total} {data.total > 1 ? 'logements' : 'logement'}</strong> · </>}trier par
            </span>
            {SORTS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className="search__chip"
                aria-pressed={sort === key}
                onClick={() => setParams(toSearchParams(filters, key), { replace: true })}
              >
                {label}
              </button>
            ))}
          </div>
          <AsyncContent
            state={state}
            isEmpty={(result) => result.listings.length === 0}
            empty={
              <EmptyState
                title="Aucun logement trouvé"
                text={filtered ? 'Élargissez vos filtres pour voir davantage d’annonces.' : 'Aucune annonce dans la région de votre profil pour le moment.'}
              >
                {filtered ? (
                  <button type="button" className="ui-btn ui-btn--primary" onClick={() => apply(NO_FILTERS)}>Réinitialiser les filtres</button>
                ) : (
                  <Link to="/profil" className="ui-btn ui-btn--primary">Modifier mon profil</Link>
                )}
              </EmptyState>
            }
          >
            {(result) => <Results key={query} first={result} query={query} selection={selection} favorites={favorites} onListings={setMapped} />}
          </AsyncContent>
        </section>

        <Collapsible className="search__map-slot" showLabel="Afficher la carte" hideLabel="Masquer la carte">
          <section className="search__map">
            <div className="search__map-title">Carte</div>
            <MapView listings={data ? mapped : []} origin={originOf(context)} from={query ? `/recherche?${query}` : '/recherche'} className="search__map-canvas" />
          </section>
        </Collapsible>
      </div>
    </PageLayout>
  )
}
