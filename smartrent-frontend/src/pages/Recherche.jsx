import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import CompareActions from '../components/CompareActions'
import FilterSidebar from '../components/FilterSidebar'
import ListingCard from '../components/ListingCard'
import LocationNotice from '../components/LocationNotice'
import MapView from '../components/MapView'
import PageLayout from '../components/PageLayout'
import { SelectOptions } from '../components/form'
import { AsyncContent, EmptyState } from '../components/states'
import { BEDROOM_FILTERS, EQUIPMENTS, SEARCH_REGIONS } from '../constants/options'
import { useAuth } from '../context/AuthContext'
import { useAsync } from '../hooks/useAsync'
import { t } from '../i18n'
import { useCompareSelection } from '../hooks/useCompareSelection'
import { useFavorites } from '../hooks/useFavorites'
import { formatPrice } from '../lib/format'
import { originOf } from '../lib/mapPoints'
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
      <div className="search__grid">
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
      </div>
      {more.error && <p className="ui-alert ui-alert--error" role="alert">{more.error}</p>}
      {hasMore && (
        <button type="button" className="ui-btn ui-btn--secondary" onClick={loadMore} disabled={more.loading}>
          {more.loading ? t('search.loading') : t('search.more')}
        </button>
      )}
    </>
  )
}

// Barre de recherche du bandeau : lieu, budget maximum, chambres
function SearchBar({ filters, onApply }) {
  const [draft, setDraft] = useState({ region: filters.region, price: filters.price_max ?? '', bedrooms: filters.bedrooms })
  const set = (key) => (e) => setDraft((current) => ({ ...current, [key]: e.target.value }))
  const submit = (e) => {
    e.preventDefault()
    const price = Number(draft.price)
    onApply({ ...filters, region: draft.region, bedrooms: draft.bedrooms, price_max: draft.price !== '' && price > 0 ? Math.round(price) : null, over_budget: false })
  }
  return (
    <form className="search__bar" onSubmit={submit}>
      <label className="search__field">
        <span>{t('search.where')}</span>
        <select value={draft.region} onChange={set('region')}>
          <SelectOptions options={[{ value: '', label: t('filters.regionProfile') }, ...SEARCH_REGIONS]} />
        </select>
      </label>
      <label className="search__field">
        <span>{t('search.budgetMax')}</span>
        <input type="number" min="1" max="100000" step="10" inputMode="numeric" value={draft.price} onChange={set('price')} placeholder={t('filters.unlimited')} />
      </label>
      <label className="search__field">
        <span>{t('search.rooms')}</span>
        <select value={draft.bedrooms} onChange={set('bedrooms')}><SelectOptions options={BEDROOM_FILTERS} /></select>
      </label>
      <button type="submit" className="search__submit">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        {t('search.submit')}
      </button>
    </form>
  )
}

const QUICK_EQUIPMENTS = ['parking', 'air_conditioning', 'near_transport']

export default function Recherche() {
  const [params, setParams] = useSearchParams()
  const { profile } = useAuth()
  const { filters, sort } = parseSearch(params)
  const mapView = params.get('carte') === '1'
  const query = toSearchParams(filters, sort).toString()
  const load = useCallback(() => searchListings(query), [query])
  const state = useAsync(load)
  const [mapped, setMapped] = useState([])
  const [moreOpen, setMoreOpen] = useState(false)
  const selection = useCompareSelection()
  const favorites = useFavorites()
  // Change à chaque navigation, même vers des filtres identiques
  const { key: visit } = useLocation()
  const { data } = state
  const context = data?.context
  const filtered = hasFilters(filters)
  const firstName = profile?.full_name?.trim().split(/\s+/)[0]

  // « carte=1 » (affichage sur la carte) est gardé quand les filtres ou le tri changent
  const go = (nextFilters, nextSort = sort, options) => {
    const next = toSearchParams(nextFilters, nextSort)
    if (mapView) next.set('carte', '1')
    setParams(next, options)
  }
  const apply = (next) => { setMoreOpen(false); go(next) }
  const setView = (wantMap) => {
    const next = new URLSearchParams(params)
    if (wantMap) next.set('carte', '1')
    else next.delete('carte')
    setParams(next, { replace: true })
  }
  const toggleEquipment = (column) =>
    apply({
      ...filters,
      equipments: filters.equipments.includes(column) ? filters.equipments.filter((c) => c !== column) : [...filters.equipments, column],
    })
  const toggleFurnished = () => apply({ ...filters, furnished: filters.furnished === 'oui' ? NO_FILTERS.furnished : 'oui' })
  const chips = [
    { key: 'furnished', label: t('search.chipFurnished'), on: filters.furnished === 'oui', toggle: toggleFurnished },
    ...QUICK_EQUIPMENTS.map((column) => ({
      key: column,
      label: EQUIPMENTS.find((e) => e.column === column).label,
      on: filters.equipments.includes(column),
      toggle: () => toggleEquipment(column),
    })),
  ]
  const from = query ? `/recherche?${query}` : '/recherche'

  return (
    <PageLayout active="search" width="full" className="pg-recherche" mainClassName="search">
      <section className="search__hero">
        <div className="search__hero-inner">
          {firstName && <p className="search__hello">{t('search.hello', { name: firstName })}</p>}
          <h1 className="search__heading">{t('search.heroTitle')}</h1>
          <SearchBar key={visit} filters={filters} onApply={apply} />
          <div className="search__quick">
            {chips.map((chip) => (
              <button key={chip.key} type="button" className="search__quick-chip" aria-pressed={chip.on} onClick={chip.toggle}>
                {chip.on && '✓ '}{chip.label}
              </button>
            ))}
            <button type="button" className="search__quick-more" aria-expanded={moreOpen} onClick={() => setMoreOpen(!moreOpen)}>
              {moreOpen ? t('search.fewerFilters') : t('search.moreFilters')}
            </button>
          </div>
        </div>
      </section>

      <div className="search__content">
        <div className="search__messages" aria-live="polite">
          {context && !context.has_location && <LocationNotice />}
          {selection.message && <p className="ui-alert ui-alert--error">{selection.message}</p>}
          {favorites.error && <p className="ui-alert ui-alert--error">{favorites.error}</p>}
        </div>

        <div className="search__columns">
          {moreOpen && (
            <div className="search__filters">
              <FilterSidebar key={visit} filters={filters} onApply={apply} budget={context?.budget_max ?? null} />
            </div>
          )}

          <section className="search__results">
            <div className="search__toolbar">
              <h2 className="search__count">
                {data ? t('search.countFor', { count: data.total }) : t('search.loading')}
                {data && context?.region && <span className="search__region"> · {context.region}</span>}
              </h2>
              <div className="search__tools">
                <CompareActions selection={selection} />
                <select
                  className="search__sort"
                  aria-label={t('search.sortLabel')}
                  value={sort}
                  onChange={(e) => go(filters, e.target.value, { replace: true })}
                >
                  {SORTS.map(({ key, label }) => <option key={key} value={key}>{t('search.sortOption', { label })}</option>)}
                </select>
                <div className="search__views" role="group">
                  <button type="button" aria-pressed={!mapView} onClick={() => setView(false)}>{t('search.viewList')}</button>
                  <button type="button" aria-pressed={mapView} onClick={() => setView(true)}>{t('search.viewMap')}</button>
                </div>
              </div>
            </div>
            {data?.hidden_over_budget > 0 && (
              <p className="search__hidden" role="status">
                {t('search.hiddenOverBudget', { count: data.hidden_over_budget, price: formatPrice(context.budget_max) })}{' '}
                <button type="button" className="ui-link-button" onClick={() => apply({ ...filters, over_budget: true })}>{t('search.showHidden')}</button>
              </p>
            )}
            <div className={mapView ? 'search__body search__body--map' : 'search__body'}>
              <div className="search__list">
                <AsyncContent
                  state={state}
                  isEmpty={(result) => result.listings.length === 0}
                  empty={
                    <EmptyState
                      title={t('search.emptyTitle')}
                      text={filtered ? t('search.emptyFiltered') : t('search.emptyPlain')}
                    >
                      {filtered ? (
                        <button type="button" className="ui-btn ui-btn--primary" onClick={() => apply(NO_FILTERS)}>{t('search.resetFilters')}</button>
                      ) : (
                        <Link to="/profil" className="ui-btn ui-btn--primary">{t('search.editProfile')}</Link>
                      )}
                    </EmptyState>
                  }
                >
                  {(result) => <Results key={query} first={result} query={query} selection={selection} favorites={favorites} onListings={setMapped} />}
                </AsyncContent>
              </div>
              {mapView && (
                <section className="search__map" aria-label={t('search.map')}>
                  <MapView listings={data ? mapped : []} origin={originOf(context)} from={from} className="search__map-canvas" />
                </section>
              )}
            </div>
          </section>
        </div>
      </div>
    </PageLayout>
  )
}
