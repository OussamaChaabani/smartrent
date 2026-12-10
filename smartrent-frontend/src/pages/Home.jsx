import { Link } from 'react-router-dom'
import HomeSearch from '../components/HomeSearch'
import ListingPhoto from '../components/ListingPhoto'
import PageLayout from '../components/PageLayout'
import ScoreBadge from '../components/ScoreBadge'
import { t } from '../i18n'
import { estimateLabelBase } from '../lib/estimate'
import './Home.css'

// Les montants et le logement présentés ici sont des exemples illustratifs

const features = () => [
  {
    title: t('home.features.score.title'),
    text: t('home.features.score.text'),
    icon: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
  },
  {
    title: estimateLabelBase(),
    text: t('home.features.estimate.text'),
    icon: <><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="8.5" r="1.3" /></>,
  },
  {
    title: t('home.features.atypical.title'),
    text: t('home.features.atypical.text'),
    icon: <><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4M12 17v.5" /></>,
  },
  {
    title: t('home.features.cost.title'),
    text: t('home.features.cost.text'),
    icon: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M16 14.5h2" /></>,
  },
]

const steps = () => [
  { title: t('home.steps.profile.title'), text: t('home.steps.profile.text') },
  { title: t('home.steps.recommend.title'), text: t('home.steps.recommend.text') },
  { title: t('home.steps.compare.title'), text: t('home.steps.compare.text') },
]

const costs = () => [
  { name: t('home.costs.a.name'), detail: t('home.costs.a.detail'), total: '540 DT' },
  { name: t('home.costs.b.name'), detail: t('home.costs.b.detail'), total: '515 DT', best: true },
]

function Hero() {
  return (
    <section className="home__section home__hero">
      <div className="home__pitch">
        <span className="home__tag">{t('home.hero.tag')}</span>
        <h1>{t('home.hero.title')}</h1>
        <p className="home__lead">{t('home.hero.lead')}</p>
        <HomeSearch />
        <div className="home__promises">
          <span>{t('home.hero.promise1')}</span>
          <span>{estimateLabelBase()}</span>
          <span>{t('home.hero.promise3')}</span>
        </div>
      </div>

      <div className="home__preview">
        <div className="home__example">
          <ListingPhoto icon={64} className="home__example-photo">
            <ScoreBadge score={94} suffix={t('home.example.suffix')} className="listing-photo__badge" />
          </ListingPhoto>
          <div className="home__example-body">
            <div className="home__example-head"><span>{t('home.example.title')}</span><strong>480 DT</strong></div>
            <div className="home__example-reasons">
              <span>{t('home.example.r1')}</span>
              <span>{t('home.example.r2')}</span>
              <span>{t('home.example.r3')}</span>
            </div>
            <div className="ui-badge ui-badge--success home__example-price">{t('home.example.price')}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <PageLayout active="search" width="full" footer className="pg-home">
      <Hero />

      <section className="home__section">
        <h2>{t('home.problem.title')}</h2>
        <p className="home__intro">{t('home.problem.text')}</p>
        <div className="home__features">
          {features().map(({ title, text, icon }) => (
            <div key={title} className="home__feature">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0F766E" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home__section">
        <div className="home__cost">
          <div className="home__cost-text">
            <h2>{t('home.cost.title')}</h2>
            <p>{t('home.cost.text')}</p>
            <span className="ui-note">{t('home.cost.note')}</span>
          </div>
          <div className="home__cost-cards">
            {costs().map(({ name, detail, total, best }) => (
              <div key={name} className={best ? 'home__cost-card home__cost-card--best' : 'home__cost-card'}>
                <span className="home__cost-name">{name}</span>
                <span>{detail}</span>
                <strong>{total}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="home__section home__how">
        <h2>{t('home.how.title')}</h2>
        <ol className="home__steps">
          {steps().map(({ title, text }, i) => (
            <li key={title}>
              <span className="home__step-number" aria-hidden="true">{i + 1}</span>
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="home__section home__last">
        <div className="home__banner">
          <div>
            <h2>{t('home.cta.title')}</h2>
            <p>{t('home.cta.text')}</p>
          </div>
          <Link to="/profil" className="ui-btn home__banner-button">{t('home.cta.button')}</Link>
        </div>
      </section>
    </PageLayout>
  )
}
