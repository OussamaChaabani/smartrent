import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import RentChart from '../components/RentChart'
import ScoreBadge from '../components/ScoreBadge'
import { AsyncContent } from '../components/states'
import { useAuth } from '../context/AuthContext'
import { useAsync } from '../hooks/useAsync'
import { isolate, t } from '../i18n'
import { activityLink, activityText } from '../lib/activity'
import { barPercent } from '../lib/chart'
import { regionLabel } from '../constants/options'
import { formatDay, formatDistance, formatPrice } from '../lib/format'
import { joinFacts } from '../lib/listingText'
import { getDashboard } from '../services/dashboard'
import './Dashboard.css'

function Indicators({ stats, budget }) {
  const items = [
    { to: '/recherche', value: stats.views, label: t('dashboard.views') },
    { to: '/favoris', value: stats.favorites, label: t('dashboard.favorites') },
    { to: '/comparer', value: stats.comparisons, label: t('dashboard.comparisons') },
    { to: '/recherche', value: stats.recommendations, label: t('dashboard.recommendations') },
    { to: '/profil', value: formatPrice(budget), label: t('dashboard.budgetMax'), dark: true },
  ]
  return (
    <div className="dashboard__indicators">
      {items.map(({ to, value, label, dark }) => (
        <Link key={label} to={to} className={dark ? 'dashboard__indicator dashboard__indicator--dark' : 'dashboard__indicator'}>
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
        <h2 className="ui-card__title">{t('dashboard.myBudget')}</h2>
        <p className="ui-text">{t('dashboard.noFavorites')}</p>
      </section>
    )
  }
  const over = budget.margin < 0
  return (
    <section className="ui-card">
      <h2 className="ui-card__title">{t('dashboard.myBudget')}</h2>
      <div className="dashboard__figures">
        <div>
          <div className="dashboard__label">{t('dashboard.avgRent')}</div>
          <div className="dashboard__value dashboard__value--sm">{formatPrice(budget.favorites_average_rent)}</div>
        </div>
        <div>
          <div className="dashboard__label">{t('dashboard.avgTotal')}</div>
          <div className="dashboard__value dashboard__value--sm">{formatPrice(budget.favorites_average_total)}</div>
        </div>
        <div>
          <div className="dashboard__label">{t('dashboard.margin')}</div>
          <div className={`dashboard__value dashboard__value--sm ${over ? 'dashboard__value--over' : 'dashboard__value--under'}`}>
            {over ? '−' : '+'}{formatPrice(Math.abs(budget.margin))}
          </div>
        </div>
      </div>
      <div>
        <div className="dashboard__track"><span style={{ width: `${barPercent(budget.favorites_average_total, max)}%` }} /></div>
        <div className="ui-row dashboard__scale"><span>0</span><span>{t('dashboard.budgetScale', { price: formatPrice(max) })}</span></div>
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
              <h2 className="ui-card__title">{t('dashboard.chartTitle')}</h2>
              <p className="dashboard__hint">{t('dashboard.chartHint', { region: isolate(regionLabel(data.region)), budget: formatPrice(data.budget_max) })}</p>
            </div>
            {data.rents_by_district.length ? (
              <RentChart rows={data.rents_by_district} budget={data.budget_max} />
            ) : (
              <p className="ui-text">{t('dashboard.noDistricts')}</p>
            )}
          </section>
          <BudgetSummary budget={data.budget} max={data.budget_max} />
        </div>

        <aside className="dashboard__aside">
          <section className="ui-card">
            <h2 className="ui-card__title">{t('dashboard.recommended')}</h2>
            {data.recommended.length === 0 && (
              <p className="ui-text">{t('dashboard.noRecommended')}</p>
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
            <Link to="/recherche" className="dashboard__all">{t('dashboard.seeAll')}</Link>
          </section>
          <section className="ui-card">
            <h2 className="ui-card__title">{t('dashboard.activity')}</h2>
            {data.activity.length === 0 ? (
              <p className="ui-text">{t('dashboard.noActivity')}</p>
            ) : (
              <ul className="dashboard__activity">
                {/* Liste figée, sans identifiant propre : la position suffit */}
                {data.activity.map((entry, i) => (
                  <li key={i}>
                    <Link to={activityLink(entry)} state={{ from: '/dashboard' }} className="dashboard__activity-link">{activityText(entry)}</Link>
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
      <h1 className="ui-title dashboard__title">{t('dashboard.hello', { name: firstName })}</h1>
      <p className="ui-text dashboard__subtitle">{t('dashboard.subtitle')}</p>
      <AsyncContent state={state}>
        {(data) => <Overview data={data} />}
      </AsyncContent>
    </PageLayout>
  )
}
