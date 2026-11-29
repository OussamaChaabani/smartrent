import { Link } from 'react-router-dom'
import ListingPhoto from '../components/ListingPhoto'
import PageLayout from '../components/PageLayout'
import { AsyncContent, EmptyState } from '../components/states'
import { ESTIMATE_LABEL } from '../constants/options'
import { useAsync } from '../hooks/useAsync'
import {
  formatArea, formatDistance, formatFurnished, formatGap, formatPercent, formatPrice,
} from '../lib/format'
import { amenitiesOf, bestIndexes } from '../lib/listing'
import { getComparison } from '../services/comparison'
import './Comparer.css'

// best : 'min' ou 'max' met en avant la meilleure valeur de la ligne
const ROWS = [
  { label: 'Compatibilité', value: (l) => l.compatibility.score, format: formatPercent, best: 'max' },
  { label: 'Loyer', value: (l) => l.price, format: formatPrice, best: 'min' },
  { label: ESTIMATE_LABEL, value: (l) => l.estimated_price, format: formatPrice },
  { label: 'Écart avec l’estimation', value: (l) => l.price_gap_pct, format: formatGap, best: 'min' },
  { label: 'Superficie', value: (l) => l.surface, format: formatArea, best: 'max' },
  { label: 'Chambres', value: (l) => l.bedrooms, format: String, best: 'max' },
  { label: 'Distance de votre lieu', value: (l) => l.distance_km, format: formatDistance, best: 'min' },
  { label: 'Ameublement', value: (l) => l.furnished, format: formatFurnished, warn: (furnished) => !furnished },
  { label: 'Équipements', value: (l) => amenitiesOf(l).join(', '), format: (text) => text || '—' },
  { label: 'Transport estimé', value: (l) => l.transport_cost_est, format: formatPrice, best: 'min' },
  { label: 'Charges estimées', value: (l) => l.charges_est, format: formatPrice },
  { label: 'Coût mensuel global', value: (l) => l.total_cost, format: formatPrice, best: 'min', total: true },
]

function ComparisonRow({ row, listings }) {
  const values = listings.map(row.value)
  const best = row.best ? bestIndexes(values, row.best) : []
  return (
    <tr className={row.total ? 'compare__total' : undefined}>
      <th scope="row">{row.label}</th>
      {values.map((value, i) => {
        const isBest = best.includes(i)
        const className = isBest ? 'compare__best' : row.warn?.(value) ? 'compare__warn' : undefined
        return (
          <td key={listings[i].id} className={className}>
            {row.format(value)}
            {isBest && <span className="compare__tag">Meilleur</span>}
          </td>
        )
      })}
    </tr>
  )
}

function Comparison({ listings, summary }) {
  return (
    <>
      <div className="compare__table">
        <table>
          <thead>
            <tr>
              <td />
              {listings.map((listing, i) => (
                <th key={listing.id} scope="col">
                  <ListingPhoto tone={i} className="compare__photo" />
                  <Link to={`/logement/${listing.id}`} className="compare__name">{listing.title}</Link>
                  <div className="compare__place">{listing.district}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => <ComparisonRow key={row.label} row={row} listings={listings} />)}
            <tr>
              <th scope="row" />
              {listings.map((listing) => (
                <td key={listing.id}>
                  <Link to={`/logement/${listing.id}`} className="ui-btn ui-btn--secondary ui-btn--sm compare__view">Voir la fiche</Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <section className="ui-card compare__summary">
        <h2 className="ui-card__title">Notre lecture</h2>
        <p>{summary}</p>
        <p className="ui-note">Aide à la décision basée sur vos critères, les estimations restent indicatives.</p>
      </section>
    </>
  )
}

export default function Comparer() {
  const state = useAsync(getComparison)
  const count = state.data?.listings.length

  return (
    <PageLayout active="compare" className="pg-comparer">
      <div className="compare__header">
        <div>
          <h1 className="ui-title compare__title">{count ? `Comparer ${count} logements` : 'Comparer des logements'}</h1>
          <p className="ui-text">Les meilleures valeurs de chaque ligne sont surlignées en vert.</p>
        </div>
        <Link to="/recherche" className="ui-btn ui-btn--secondary ui-btn--sm">+ Ajouter un logement</Link>
      </div>

      <AsyncContent
        state={state}
        isEmpty={(data) => data.listings.length === 0}
        empty={
          <EmptyState title="Aucun logement à comparer" text="Choisissez des logements dans les résultats de recherche.">
            <Link to="/recherche" className="ui-btn ui-btn--primary">Trouver des logements</Link>
          </EmptyState>
        }
      >
        {(data) => <Comparison {...data} />}
      </AsyncContent>
    </PageLayout>
  )
}
