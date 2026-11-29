import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import RentChart from '../components/RentChart'
import ScoreBadge from '../components/ScoreBadge'
import { AsyncContent } from '../components/states'
import { useAuth } from '../context/AuthContext'
import { useAsync } from '../hooks/useAsync'
import { barPercent } from '../lib/chart'
import { formatDay, formatDistance, formatPrice } from '../lib/format'
import { joinFacts } from '../lib/listingText'
import { getDashboard } from '../services/dashboard'
import './Dashboard.css'

function Indicators({ stats, budget }) {
  const items = [
    { to: '/recherche', value: stats.views, label: 'Annonces consultées' },
    { to: '/favoris', value: stats.favorites, label: 'Logements favoris' },
    { to: '/comparer', value: stats.comparisons, label: 'Comparaisons enregistrées' },
    { to: '/recherche', value: stats.recommendations, label: 'Recommandations actives' },
    { to: '/profil', value: formatPrice(budget), label: 'Budget maximum' },
  ]
  return (
    <div className="dashboard__indicators">
      {items.map(({ to, value, label }) => (
        <Link key={label} to={to} className="dashboard__indicator">
          <span className="dashboard__value">{value}</span>
          <span className="dashboard__label">{label}</span>
        </Link>
      ))}
    </div>
  )
}

// La marge est fournie par le backend : positive sous le budget, négative au-dessus
function BudgetSummary({ budget, max }) {
  if (budget.margin === null) {
    return (
      <section className="ui-card">
        <h2 className="ui-card__title">Mon budget</h2>
        <p className="ui-text">Ajoutez des logements à vos favoris pour comparer leur coût à votre budget.</p>
      </section>
    )
  }
  const over = budget.margin < 0
  return (
    <section className="ui-card">
      <h2 className="ui-card__title">Mon budget</h2>
      <div className="dashboard__figures">
        <div>
          <div className="dashboard__label">Loyer moyen de mes favoris</div>
          <div className="dashboard__value dashboard__value--sm">{formatPrice(budget.favorites_average_rent)}</div>
        </div>
        <div>
          <div className="dashboard__label">Coût global moyen</div>
          <div className="dashboard__value dashboard__value--sm">{formatPrice(budget.favorites_average_total)}</div>
        </div>
        <div>
          <div className="dashboard__label">Marge sur votre budget</div>
          <div className={`dashboard__value dashboard__value--sm ${over ? 'dashboard__value--over' : 'dashboard__value--under'}`}>
            {over ? '−' : '+'}{formatPrice(Math.abs(budget.margin))}
          </div>
        </div>
      </div>
      <div>
        <div className="dashboard__track"><span style={{ width: `${barPercent(budget.favorites_average_total, max)}%` }} /></div>
        <div className="ui-row dashboard__scale"><span>0</span><span>Budget {formatPrice(max)}</span></div>
      </div>
    </section>
  )
}

function Overview({ data }) {
  return (
    <>
      <Indicators stats={data.stats} budget={data.budget_max} />
      <div className="dashboard__columns">
        <div className="dashboard__main">
          <section className="ui-card">
            <div>
              <h2 className="ui-card__title">Loyers moyens par quartier</h2>
              <p className="dashboard__hint">Annonces en ligne ({data.region}), comparées à votre budget de {formatPrice(data.budget_max)}.</p>
            </div>
            {data.rents_by_district.length ? (
              <RentChart rows={data.rents_by_district} budget={data.budget_max} />
            ) : (
              <p className="ui-text">Aucune annonce avec un quartier dans cette région pour le moment.</p>
            )}
          </section>
          <BudgetSummary budget={data.budget} max={data.budget_max} />
        </div>

        <aside className="dashboard__aside">
          <section className="ui-card">
            <h2 className="ui-card__title">Recommandations</h2>
            {data.recommended.length === 0 && (
              <p className="ui-text">Aucune annonce ne correspond encore fortement à votre profil.</p>
            )}
            {data.recommended.map((listing) => (
              <Link key={listing.id} to={`/logement/${listing.id}`} className="dashboard__recommendation">
                <div>
                  <div className="dashboard__recommendation-title">{joinFacts(listing.title, listing.district)}</div>
                  <div className="dashboard__label">
                    {joinFacts(formatPrice(listing.price), listing.distance_km == null ? listing.region : formatDistance(listing.distance_km))}
                  </div>
                </div>
                <ScoreBadge score={listing.compatibility.score} />
              </Link>
            ))}
            <Link to="/recherche" className="dashboard__all">Voir tous les logements</Link>
          </section>
          <section className="ui-card">
            <h2 className="ui-card__title">Activité récente</h2>
            {data.activity.length === 0 ? (
              <p className="ui-text">Vos consultations, favoris et comparaisons apparaîtront ici.</p>
            ) : (
              <ul className="dashboard__activity">
                {/* Liste figée, sans identifiant propre : la position suffit */}
                {data.activity.map((entry, i) => (
                  <li key={i}>
                    {entry.label}
                    <span className="dashboard__date">{formatDay(entry.date)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </>
  )
}

export default function Dashboard() {
  const { displayName } = useAuth()
  const firstName = String(displayName).replace(/@.*/, '').split(' ')[0]
  const state = useAsync(getDashboard)

  return (
    <PageLayout active="dash" className="pg-dashboard">
      <h1 className="ui-title dashboard__title">Bonjour {firstName}</h1>
      <p className="ui-text dashboard__subtitle">Voici où en est votre recherche.</p>
      <AsyncContent state={state}>
        {(data) => <Overview data={data} />}
      </AsyncContent>
    </PageLayout>
  )
}
