import { barPercent } from '../lib/chart'
import { formatPrice } from '../lib/format'
import './RentChart.css'

// Loyer moyen par quartier, avec le budget en ligne pointillée
export default function RentChart({ rows, budget }) {
  const scale = Math.max(1000, budget, ...rows.map((r) => r.average))
  return (
    <>
      <div className="rent-chart" style={{ '--budget-position': barPercent(budget, scale) / 100 }}>
        <div className="rent-chart__budget" aria-hidden="true" />
        {rows.map(({ district, average, count }) => (
          <div key={district} className="rent-chart__row">
            <span className="rent-chart__label" title={count ? `${count} ${count > 1 ? 'annonces' : 'annonce'}` : undefined}>{district}</span>
            <div className="rent-chart__track">
              <span className={average > budget ? 'rent-chart__bar rent-chart__bar--over' : 'rent-chart__bar'} style={{ width: `${barPercent(average, scale)}%` }} />
            </div>
            <span className="rent-chart__value">{average}</span>
          </div>
        ))}
      </div>
      <span className="rent-chart__legend">
        Ligne pointillée : votre budget ({formatPrice(budget)}). Moyenne des annonces en ligne, hors colocations ; une seule annonce par quartier est un exemple, pas une moyenne.
      </span>
    </>
  )
}
