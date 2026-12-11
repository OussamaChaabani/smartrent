import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import ListingPhoto from '../components/ListingPhoto'
import LocationNotice from '../components/LocationNotice'
import PageLayout from '../components/PageLayout'
import PriceBadge from '../components/PriceBadge'
import { AsyncContent, EmptyState, ErrorMessage } from '../components/states'
import { isolate, t } from '../i18n'
import { estimateLabelBase } from '../lib/estimate'
import { useAsync } from '../hooks/useAsync'
import { useCompareSelection } from '../hooks/useCompareSelection'
import { summaryText } from '../lib/activity'
import { MAX_COMPARED, MIN_COMPARED } from '../lib/compareSelection'
import {
  formatArea, formatDistance, formatFloor, formatFurnished, formatGap, formatPercent, formatPrice,
} from '../lib/format'
import { amenitiesOf, bestIndexes } from '../lib/listing'
import { compareListings, saveComparison } from '../services/comparison'
import './Comparer.css'

const knownTotal = (l) => (l.transport_source === 'unknown' ? null : l.total_cost)

// best : 'min' ou 'max' met en avant la meilleure valeur de la ligne
const rowsFor = (context) => [
  { key: 'rent', label: t('comparer.rows.rent'), value: (l) => l.price, format: formatPrice, best: 'min' },
  { key: 'flag', label: t('comparer.rows.flag'), value: (l) => l.price_flag, format: (flag, l) => <PriceBadge flag={flag} gap={l.price_gap_pct} /> },
  // Un total sans transport n'est pas comparable aux autres
  { key: 'total', label: t('comparer.rows.total'), value: knownTotal, format: (n, l) => (n === null ? t('comparer.rows.excludingTransport', { price: formatPrice(l.total_cost) }) : formatPrice(n)), best: 'min', total: true },
  context.has_location && {
    key: 'distance', label: t('comparer.rows.distance', { place: isolate(context.place) || t('comparer.rows.yourPlace') }), value: (l) => l.distance_km, format: formatDistance, best: 'min',
  },
  { key: 'surface', label: t('comparer.rows.surface'), value: (l) => l.surface, format: formatArea, best: 'max' },
  { key: 'equipment', label: t('comparer.rows.equipment'), value: (l) => amenitiesOf(l).join(', '), format: (text) => text || '—' },
  { key: 'compat', label: t('comparer.rows.compat'), value: (l) => l.compatibility.score, format: formatPercent, best: 'max' },
  { key: 'estimate', label: estimateLabelBase(), value: (l) => l.estimated_price, format: formatPrice },
  { key: 'gap', label: t('comparer.rows.gap'), value: (l) => l.price_gap_pct, format: formatGap },
  { key: 'bedrooms', label: t('comparer.rows.bedrooms'), value: (l) => l.bedrooms, format: (n) => (n == null ? '—' : String(n)), best: 'max' },
  { key: 'floor', label: t('comparer.rows.floor'), value: (l) => l.floor, format: formatFloor },
  { key: 'furnished', label: t('comparer.rows.furnished'), value: (l) => l.furnished, format: formatFurnished },
  { key: 'transport', label: t('comparer.rows.transport'), value: (l) => (l.transport_source === 'unknown' ? null : l.transport_cost_est), format: (n) => (n === null ? t('comparer.rows.unknown') : formatPrice(n)), best: 'min' },
  { key: 'charges', label: t('comparer.rows.charges'), value: (l) => l.charges_est, format: formatPrice },
].filter(Boolean)

function ComparisonRow({ row, listings }) {
  const values = listings.map(row.value)
  const best = row.best ? bestIndexes(values, row.best) : []
  return (
    <tr className={row.total ? 'compare__total' : undefined}>
      <th scope="row">{row.label}</th>
      {values.map((value, i) => {
        const isBest = best.includes(i)
        return (
          <td key={listings[i].id} className={isBest ? 'compare__best' : undefined}>
            {row.format(value, listings[i])}
            {isBest && <span className="compare__tag">{t('comparer.best')}</span>}
          </td>
        )
      })}
    </tr>
  )
}

function SaveComparison({ ids }) {
  const [state, setState] = useState({ status: 'idle', error: '' })

  const save = async () => {
    setState({ status: 'saving', error: '' })
    try {
      await saveComparison(ids)
      setState({ status: 'saved', error: '' })
    } catch (error) {
      setState({ status: 'idle', error: error.message })
    }
  }

  return (
    <div className="compare__save" aria-live="polite">
      <button type="button" className="ui-btn ui-btn--primary ui-btn--sm" onClick={save} disabled={state.status !== 'idle'}>
        {state.status === 'saved' ? t('comparer.saved') : t('comparer.save')}
      </button>
      {state.error && <p className="ui-alert ui-alert--error">{state.error}</p>}
    </div>
  )
}

function Comparison({ listings, summary, context, onRemove }) {
  return (
    <>
      {!context.has_location && <div className="compare__notice"><LocationNotice /></div>}
      <section className="compare__advice">
        <span className="compare__advice-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" /></svg>
        </span>
        <div>
          <h2 className="compare__advice-title">{t('comparer.reading')}</h2>
          <p>{summaryText(summary, { formatPrice, formatPercent, formatDistance, formatArea }) || t('comparer.noStandout')}</p>
        </div>
      </section>
      <div className="compare__table">
        <table style={{ '--columns': listings.length }}>
          <thead>
            <tr>
              <td />
              {listings.map((listing, i) => (
                <th key={listing.id} scope="col">
                  <ListingPhoto photo={listing.photos?.[0]} tone={i} className="compare__photo" />
                  <Link to={`/logement/${listing.id}`} state={{ from: '/comparer' }} className="compare__name">{listing.title}</Link>
                  <div className="compare__place">{listing.district || listing.region}</div>
                  <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm compare__remove" onClick={() => onRemove(listing.id)} aria-label={t('comparer.removeLabel', { title: listing.title })}>
                    {t('comparer.remove')}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowsFor(context).map((row) => <ComparisonRow key={row.key} row={row} listings={listings} />)}
          </tbody>
        </table>
      </div>

      <div className="compare__footer">
        <p className="ui-note">{t('comparer.aid')}</p>
        <SaveComparison key={listings.map((l) => l.id).join()} ids={listings.map((l) => l.id)} />
      </div>
    </>
  )
}

function Selected({ ids, selection }) {
  const key = ids.join()
  const load = useCallback(() => compareListings(key.split(',')), [key])
  const state = useAsync(load)

  // Une annonce retirée depuis empêche la comparaison
  if (['listing_not_found', 'invalid_request'].includes(state.error?.code)) {
    return (
      <ErrorMessage message={t('comparer.unavailable')}>
        <button type="button" className="ui-btn ui-btn--primary" onClick={selection.clear}>{t('comparer.clear')}</button>
      </ErrorMessage>
    )
  }

  return (
    <AsyncContent state={state}>
      {(data) => <Comparison {...data} onRemove={selection.toggle} />}
    </AsyncContent>
  )
}

export default function Comparer() {
  const selection = useCompareSelection()
  const { ids } = selection
  const enough = ids.length >= MIN_COMPARED

  return (
    <PageLayout active="compare" className="pg-comparer">
      <div className="compare__header">
        <div>
          <h1 className="ui-title compare__title">{enough ? t('comparer.titleMany', { count: ids.length }) : t('comparer.title')}</h1>
          {enough && <p className="ui-text">{t('comparer.highlight')}</p>}
        </div>
        {ids.length < MAX_COMPARED && <Link to="/recherche" className="ui-btn ui-btn--secondary ui-btn--sm">{t('comparer.add')}</Link>}
      </div>

      {enough ? (
        <Selected ids={ids} selection={selection} />
      ) : (
        <EmptyState
          title={ids.length ? t('comparer.emptyOne') : t('comparer.emptyNone')}
          text={t('comparer.emptyText', { min: MIN_COMPARED, max: MAX_COMPARED })}
        >
          <Link to="/recherche" className="ui-btn ui-btn--primary">{t('comparer.find')}</Link>
          {ids.length > 0 && <button type="button" className="ui-link-button" onClick={selection.clear}>{t('comparer.clear')}</button>}
        </EmptyState>
      )}
    </PageLayout>
  )
}
