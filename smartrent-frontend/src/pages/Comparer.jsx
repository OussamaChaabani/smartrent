import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import ListingPhoto from '../components/ListingPhoto'
import LocationNotice from '../components/LocationNotice'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState, ErrorMessage } from '../components/states'
import { ESTIMATE_LABEL } from '../constants/options'
import { useAsync } from '../hooks/useAsync'
import { useCompareSelection } from '../hooks/useCompareSelection'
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
  { label: 'Compatibilité', value: (l) => l.compatibility.score, format: formatPercent, best: 'max' },
  { label: 'Loyer', value: (l) => l.price, format: formatPrice, best: 'min' },
  { label: ESTIMATE_LABEL, value: (l) => l.estimated_price, format: formatPrice },
  { label: 'Écart avec l’estimation', value: (l) => l.price_gap_pct, format: formatGap },
  { label: 'Superficie', value: (l) => l.surface, format: formatArea, best: 'max' },
  { label: 'Chambres', value: (l) => l.bedrooms, format: (n) => (n == null ? '—' : String(n)), best: 'max' },
  { label: 'Étage', value: (l) => l.floor, format: formatFloor },
  context.has_location && {
    label: `Distance de ${context.place || 'votre lieu'}`, value: (l) => l.distance_km, format: formatDistance, best: 'min',
  },
  { label: 'Ameublement', value: (l) => l.furnished, format: formatFurnished },
  { label: 'Équipements', value: (l) => amenitiesOf(l).join(', '), format: (text) => text || '—' },
  { label: 'Transport estimé', value: (l) => (l.transport_source === 'unknown' ? null : l.transport_cost_est), format: (n) => (n === null ? 'Inconnu' : formatPrice(n)), best: 'min' },
  { label: 'Charges estimées', value: (l) => l.charges_est, format: formatPrice },
  // Un total sans transport n'est pas comparable aux autres
  { label: 'Coût mensuel global', value: knownTotal, format: (n, l) => (n === null ? `${formatPrice(l.total_cost)} hors transport` : formatPrice(n)), best: 'min', total: true },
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
            {isBest && <span className="compare__tag">Meilleur</span>}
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
        {state.status === 'saved' ? 'Comparaison enregistrée' : 'Enregistrer cette comparaison'}
      </button>
      {state.error && <p className="ui-alert ui-alert--error">{state.error}</p>}
    </div>
  )
}

function Comparison({ listings, summary, context, onRemove }) {
  return (
    <>
      {!context.has_location && <div className="compare__notice"><LocationNotice /></div>}
      <div className="compare__table">
        <table style={{ '--columns': listings.length }}>
          <thead>
            <tr>
              <td />
              {listings.map((listing, i) => (
                <th key={listing.id} scope="col">
                  <ListingPhoto tone={i} className="compare__photo" />
                  <Link to={`/logement/${listing.id}`} state={{ from: '/comparer' }} className="compare__name">{listing.title}</Link>
                  <div className="compare__place">{listing.district || listing.region}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowsFor(context).map((row) => <ComparisonRow key={row.label} row={row} listings={listings} />)}
            <tr>
              <th scope="row" />
              {listings.map((listing) => (
                <td key={listing.id}>
                  <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm compare__remove" onClick={() => onRemove(listing.id)} aria-label={`Retirer ${listing.title} de la comparaison`}>
                    Retirer
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <section className="ui-card compare__summary">
        <h2 className="ui-card__title">Notre lecture</h2>
        <p>{summary || 'Aucun logement ne se détache nettement sur le coût, la compatibilité, la distance ou la surface.'}</p>
        <p className="ui-note">Aide à la décision basée sur vos critères, les estimations restent indicatives.</p>
        <SaveComparison key={listings.map((l) => l.id).join()} ids={listings.map((l) => l.id)} />
      </section>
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
      <ErrorMessage message="Un des logements choisis n’est plus disponible. Videz la sélection, puis choisissez-en d’autres.">
        <button type="button" className="ui-btn ui-btn--primary" onClick={selection.clear}>Vider la sélection</button>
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
          <h1 className="ui-title compare__title">{enough ? `Comparer ${ids.length} logements` : 'Comparer des logements'}</h1>
          {enough && <p className="ui-text">Les meilleures valeurs de chaque ligne sont surlignées en vert.</p>}
        </div>
        {ids.length < MAX_COMPARED && <Link to="/recherche" className="ui-btn ui-btn--secondary ui-btn--sm">+ Ajouter un logement</Link>}
      </div>

      {enough ? (
        <Selected ids={ids} selection={selection} />
      ) : (
        <EmptyState
          title={ids.length ? 'Ajoutez un deuxième logement' : 'Aucun logement à comparer'}
          text={`Cochez « Comparer » sur ${MIN_COMPARED} à ${MAX_COMPARED} logements dans la recherche ou vos favoris.`}
        >
          <Link to="/recherche" className="ui-btn ui-btn--primary">Trouver des logements</Link>
          {ids.length > 0 && <button type="button" className="ui-link-button" onClick={selection.clear}>Vider la sélection</button>}
        </EmptyState>
      )}
    </PageLayout>
  )
}
