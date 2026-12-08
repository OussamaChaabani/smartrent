import { useCallback } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import AmenityPills from '../components/AmenityPills'
import CompareActions from '../components/CompareActions'
import CostBreakdown from '../components/CostBreakdown'
import LocationNotice from '../components/LocationNotice'
import MapView from '../components/MapView'
import PageLayout from '../components/PageLayout'
import PriceAnalysis from '../components/PriceAnalysis'
import ScoreBadge from '../components/ScoreBadge'
import ScoreExplanation from '../components/ScoreExplanation'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import { useCompareSelection } from '../hooks/useCompareSelection'
import { useFavorites } from '../hooks/useFavorites'
import { formatBedrooms, formatFloor, formatFurnished, formatPrice } from '../lib/format'
import { amenitiesOf } from '../lib/listing'
import { originOf } from '../lib/mapPoints'
import { areaOf, distanceText, joinFacts, publishedText } from '../lib/listingText'
import { getListing } from '../services/listings'
import './Detail.css'

function ListingDetail({ listing, context }) {
  const favorites = useFavorites()
  const selection = useCompareSelection()
  const favorite = favorites.isFavorite(listing)
  const compared = selection.includes(listing.id)
  const amenities = amenitiesOf(listing)
  const pills = [
    areaOf(listing),
    listing.bedrooms == null ? '' : formatBedrooms(listing.bedrooms),
    listing.floor == null ? '' : formatFloor(listing.floor),
    formatFurnished(listing.furnished),
    listing.air_conditioning ? 'Climatisation' : '',
  ].filter(Boolean)
  const approximate = listing.distance_km != null && listing.position_precision === 'district'

  return (
    <div className="detail__columns">
      <div className="detail__content">
        <section>
          <h1 className="ui-title detail__title">{joinFacts(listing.title, listing.district)}</h1>
          <p className="ui-text detail__subtitle">
            {joinFacts([listing.district, listing.region].filter(Boolean).join(', '), publishedText(listing.published_days_ago))}
          </p>
          <AmenityPills items={pills} />
        </section>

        {!context.has_location && <LocationNotice />}

        <ScoreExplanation details={listing.compatibility.details} ignored={listing.compatibility.ignored} context={context} />

        <PriceAnalysis listing={listing} />

        <section className="ui-card">
          <h2 className="ui-card__title">Description</h2>
          <p className="detail__description">{listing.description || 'L’annonce ne contient pas de description.'}</p>
          {amenities.length > 0 && (
            <div className="detail__amenities">
              {amenities.map((amenity) => <span key={amenity}>✓ {amenity}</span>)}
            </div>
          )}
        </section>

        <section className="ui-card detail__location">
          <div className="detail__location-text">
            <h2 className="ui-card__title">Localisation</h2>
            <p>
              {joinFacts(
                [listing.address, listing.district, listing.region].filter(Boolean).join(', '),
                distanceText(listing, context),
                approximate && 'position approximative (centre du quartier)',
              )}
            </p>
          </div>
          <MapView listings={[listing]} origin={originOf(context)} popups={false} className="detail__map" />
        </section>
      </div>

      <aside className="detail__aside">
        <div className="ui-card detail__summary">
          <div><ScoreBadge score={listing.compatibility.score} suffix="compatible" className="detail__score" /></div>
          <div className="detail__price"><strong>{formatPrice(listing.price)}</strong><span>/ mois</span></div>
          <button
            type="button"
            className="ui-btn ui-btn--primary"
            aria-pressed={favorite}
            disabled={favorites.isPending(listing.id)}
            onClick={() => favorites.toggle(listing)}
          >
            {favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          </button>
          <button type="button" className="ui-btn ui-btn--secondary" aria-pressed={compared} onClick={() => selection.toggle(listing.id)}>
            {compared ? 'Retirer de la comparaison' : 'Ajouter à la comparaison'}
          </button>
          {selection.ids.length > 0 && <CompareActions selection={selection} />}
          {listing.is_owner && <Link to="/mes-annonces">C’est votre annonce : gérer mes annonces</Link>}
          <div aria-live="polite">
            {selection.message && <p className="ui-alert ui-alert--error">{selection.message}</p>}
            {favorites.error && <p className="ui-alert ui-alert--error">{favorites.error}</p>}
          </div>
        </div>
        <CostBreakdown listing={listing} />
      </aside>
    </div>
  )
}

export default function Detail() {
  const { id } = useParams()
  const from = useLocation().state?.from ?? '/recherche'
  const load = useCallback(() => getListing(id), [id])
  const state = useAsync(load)

  return (
    <PageLayout active="search" className="pg-detail" mainClassName="detail">
      <Link to={from} className="detail__back">{from === '/favoris' ? '← Retour à mes favoris' : '← Retour aux résultats'}</Link>
      <AsyncContent
        state={state}
        isEmpty={(data) => !data}
        empty={
          <EmptyState title="Logement introuvable" text="Cette annonce n’existe pas ou n’est plus disponible.">
            <Link to="/recherche" className="ui-btn ui-btn--primary">Voir les logements</Link>
          </EmptyState>
        }
      >
        {/* La clé efface les favoris et messages d'une fiche précédente */}
        {(data) => <ListingDetail key={data.listing.id} {...data} />}
      </AsyncContent>
    </PageLayout>
  )
}
