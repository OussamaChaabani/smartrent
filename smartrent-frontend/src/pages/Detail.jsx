import { useCallback } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import AmenityPills from '../components/AmenityPills'
import CostBreakdown from '../components/CostBreakdown'
import ListingPhoto from '../components/ListingPhoto'
import { ListingMap } from '../components/MapPlaceholder'
import PageLayout from '../components/PageLayout'
import PriceAnalysis from '../components/PriceAnalysis'
import ScoreBadge from '../components/ScoreBadge'
import ScoreExplanation from '../components/ScoreExplanation'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import {
  formatArea, formatBedrooms, formatDistance, formatFloor, formatFurnished, formatPrice,
} from '../lib/format'
import { amenitiesOf } from '../lib/listing'
import { getListing } from '../services/listings'
import './Detail.css'

const publishedLabel = (days) => (days > 1 ? `publié il y a ${days} jours` : 'publié il y a 1 jour')

function ListingDetail({ listing }) {
  const { pathname } = useLocation()
  const amenities = amenitiesOf(listing)
  const pills = [
    formatArea(listing.surface), formatBedrooms(listing.bedrooms), formatFloor(listing.floor),
    formatFurnished(listing.furnished), ...(listing.air_conditioning ? ['Climatisation'] : []),
  ]

  return (
    <>
      <div className="detail__photos">
        <ListingPhoto icon={40} label="Photo principale" className="detail__photo-main" />
        <div className="detail__photo-side">
          <ListingPhoto tone={1} label="Photo 2" className="detail__photo-small" />
          <ListingPhoto tone={2} label="Photo 3" className="detail__photo-small" />
        </div>
      </div>

      <div className="detail__columns">
        <div className="detail__content">
          <section>
            <h1 className="ui-title detail__title">{listing.title} · {listing.district}</h1>
            <p className="ui-text detail__subtitle">{listing.district}, {listing.region} · {publishedLabel(listing.published_days_ago)}</p>
            <AmenityPills items={pills} />
          </section>

          <ScoreExplanation details={listing.compatibility.details} />

          <PriceAnalysis price={listing.price} estimate={listing.estimated_price} gap={listing.price_gap_pct} flag={listing.price_flag} />

          <section className="ui-card">
            <h2 className="ui-card__title">Description</h2>
            <p className="detail__description">{listing.description}</p>
            <div className="detail__amenities">
              {amenities.map((amenity) => <span key={amenity}>✓ {amenity}</span>)}
            </div>
          </section>

          <section className="ui-card detail__location">
            <div className="detail__location-text">
              <h2 className="ui-card__title">Localisation</h2>
              <p>
                {formatDistance(listing.distance_km)} de l’{listing.context.place} · environ {listing.drive_minutes} min en voiture, {listing.transit_minutes} min en transport
              </p>
            </div>
            <ListingMap />
          </section>
        </div>

        <aside className="detail__aside">
          <div className="ui-card detail__summary">
            <div><ScoreBadge score={listing.compatibility.score} suffix="compatible" className="detail__score" /></div>
            <div className="detail__price"><strong>{formatPrice(listing.price)}</strong><span>/ mois</span></div>
            {/* Favoris, comparaison et contact seront actifs en phase 4 */}
            <Link to="/favoris" className="ui-btn ui-btn--primary">Ajouter aux favoris</Link>
            <Link to="/comparer" className="ui-btn ui-btn--secondary">Ajouter à la comparaison</Link>
            <Link to={pathname} className="ui-btn ui-btn--secondary">Contacter l’annonceur</Link>
          </div>
          <CostBreakdown price={listing.price} transport={listing.transport_cost_est} charges={listing.charges_est} total={listing.total_cost} />
        </aside>
      </div>
    </>
  )
}

export default function Detail() {
  const { id } = useParams()
  const load = useCallback(() => getListing(id), [id])
  const state = useAsync(load)

  return (
    <PageLayout active="search" className="pg-detail" mainClassName="detail">
      <Link to="/recherche" className="detail__back">← Retour aux résultats</Link>
      <AsyncContent
        state={state}
        isEmpty={(listing) => !listing}
        empty={
          <EmptyState title="Logement introuvable" text="Cette annonce n’existe pas ou n’est plus disponible.">
            <Link to="/recherche" className="ui-btn ui-btn--primary">Voir les logements</Link>
          </EmptyState>
        }
      >
        {(listing) => <ListingDetail listing={listing} />}
      </AsyncContent>
    </PageLayout>
  )
}
