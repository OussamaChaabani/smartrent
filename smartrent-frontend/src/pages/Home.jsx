import { Link } from 'react-router-dom'
import ListingPhoto from '../components/ListingPhoto'
import PageLayout from '../components/PageLayout'
import ScoreBadge from '../components/ScoreBadge'
import './Home.css'

// Les montants et le logement présentés ici sont des exemples illustratifs

const FEATURES = [
  {
    title: 'Score de compatibilité',
    text: 'Chaque annonce est notée selon votre budget, la distance et vos préférences, avec l’explication du score.',
    icon: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
  },
  {
    title: 'Prix estimé par l’IA',
    text: 'Un modèle de Machine Learning estime le loyer attendu et le compare au prix de l’annonce.',
    icon: <><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="8.5" r="1.3" /></>,
  },
  {
    title: 'Prix atypiques signalés',
    text: 'Un écart important avec des logements similaires est signalé comme une aide à la décision, pas comme une accusation.',
    icon: <><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4M12 17v.5" /></>,
  },
  {
    title: 'Coût mensuel global',
    text: 'Loyer + transport + charges estimées : comparez le vrai budget, pas seulement le loyer.',
    icon: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M16 14.5h2" /></>,
  },
]

const STEPS = [
  { title: 'Créez votre profil', text: 'Budget, lieu d’étude ou de travail, distance maximale, surface, meublé, parking.' },
  { title: 'Consultez vos recommandations', text: 'Les annonces sont classées par compatibilité, filtrables, visibles sur la carte.' },
  { title: 'Comparez et décidez', text: 'Mettez plusieurs logements côte à côte : prix, prix estimé, distance et coût global.' },
]

const COSTS = [
  { name: 'Logement A · loin', detail: 'Loyer 450 + transport 90', total: '540 DT' },
  { name: 'Logement B · proche', detail: 'Loyer 500 + transport 15', total: '515 DT', best: true },
]

function Hero() {
  return (
    <section className="home__section home__hero">
      <div className="home__pitch">
        <span className="home__tag">Location immobilière · Tunisie</span>
        <h1>Trouvez le logement qui vous correspond, au juste prix.</h1>
        <p className="home__lead">SmartRent compare les annonces, estime le prix d’un logement et calcule son coût réel avec le transport, pour décider plus vite et mieux.</p>
        <form className="home__search" onSubmit={(e) => e.preventDefault()}>
          <div className="ui-field home__place">
            <label className="ui-label" htmlFor="lieu">Lieu d’étude ou de travail</label>
            <input id="lieu" className="ui-input" type="text" placeholder="Université, entreprise, quartier" />
          </div>
          <div className="ui-field home__budget">
            <label className="ui-label" htmlFor="budget">Budget max (DT)</label>
            <input id="budget" className="ui-input" type="number" min="0" placeholder="600" />
          </div>
          <Link to="/recherche" className="ui-btn ui-btn--primary home__submit">Rechercher</Link>
        </form>
        <div className="home__promises">
          <span>Recommandations personnalisées</span>
          <span>Prix estimé par IA</span>
          <span>Coût global transparent</span>
        </div>
      </div>

      <div className="home__preview">
        <div className="home__example">
          <ListingPhoto icon={64} className="home__example-photo">
            <ScoreBadge score={94} suffix="compatible" className="listing-photo__badge" />
          </ListingPhoto>
          <div className="home__example-body">
            <div className="home__example-head"><span>S+1 meublé · Le Bardo</span><strong>480 DT</strong></div>
            <div className="home__example-reasons">
              <span>✓ Budget respecté</span>
              <span>✓ 1,8 km de votre lieu</span>
              <span>✓ Meublé, transport à proximité</span>
            </div>
            <div className="ui-badge ui-badge--success home__example-price">Prix estimé 500 DT · cohérent avec le marché</div>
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
        <h2>Chercher un logement ne devrait pas être un casse-tête</h2>
        <p className="home__intro">Plusieurs plateformes, des critères à comparer à la main, des prix difficiles à juger. SmartRent rassemble tout au même endroit.</p>
        <div className="home__features">
          {FEATURES.map(({ title, text, icon }) => (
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
            <h2>Le moins cher n’est pas toujours le moins coûteux</h2>
            <p>Un loyer bas loin de votre université ou de votre travail fait grimper le transport et le temps perdu. SmartRent additionne tout pour vous.</p>
            <span className="ui-note">Exemple illustratif, montants en DT par mois.</span>
          </div>
          <div className="home__cost-cards">
            {COSTS.map(({ name, detail, total, best }) => (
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
        <h2>Comment ça marche</h2>
        <ol className="home__steps">
          {STEPS.map(({ title, text }, i) => (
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
            <h2>Prêt à trouver votre prochain chez-vous ?</h2>
            <p>Complétez votre profil en deux minutes.</p>
          </div>
          <Link to="/profil" className="ui-btn home__banner-button">Compléter mon profil</Link>
        </div>
      </section>
    </PageLayout>
  )
}
