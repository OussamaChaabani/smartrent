import { Link } from 'react-router-dom'
import ListingPhoto from './ListingPhoto'
import PriceBadge from './PriceBadge'
import ScoreBadge from './ScoreBadge'
import { formatArea, formatBedrooms, formatDistance, formatFurnished, formatPrice } from '../lib/format'
import { amenitiesOf } from '../lib/listing'
import './ListingCard.css'

export default function ListingCard({ listing, favorite, onToggleFavorite }) {
  const url = `/logement/${listing.id}`
  return (
    <article className="listing-card">
      <Link to={url} className="listing-card__media" aria-label={`Voir ${listing.title} à ${listing.district}`}>
        <ListingPhoto icon={44} className="listing-card__photo">
          <ScoreBadge score={listing.compatibility.score} className="listing-photo__badge" />
        </ListingPhoto>
      </Link>
      <div className="listing-card__body">
        <div className="listing-card__header">
          <div className="listing-card__heading">
            <Link to={url} className="listing-card__title">{listing.title}</Link>
            <div className="listing-card__facts">
              {listing.district} · {formatArea(listing.surface)} · {formatBedrooms(listing.bedrooms)}
            </div>
          </div>
          <button type="button" className="listing-card__heart" onClick={onToggleFavorite} aria-label="Ajouter aux favoris" aria-pressed={favorite}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill={favorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20.5S3 15 3 9a4.8 4.8 0 0 1 9-2.3A4.8 4.8 0 0 1 21 9c0 6-9 11.5-9 11.5Z" />
            </svg>
          </button>
        </div>
        <div className="listing-card__details">
          <span>{formatDistance(listing.distance_km)} de l’université</span>
          <span>{formatFurnished(listing.furnished)}</span>
          <span>{amenitiesOf(listing).join(' · ')}</span>
        </div>
        <div className="listing-card__footer">
          <div className="listing-card__prices">
            <span className="listing-card__price">{formatPrice(listing.price)}</span>
            <span className="listing-card__total">≈ {formatPrice(listing.total_cost)} / mois tout compris</span>
          </div>
          <PriceBadge flag={listing.price_flag} gap={listing.price_gap_pct} />
        </div>
      </div>
    </article>
  )
}
