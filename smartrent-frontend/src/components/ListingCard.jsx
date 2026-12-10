import { Link } from 'react-router-dom'
import { t } from '../i18n'
import CompareToggle from './CompareToggle'
import ListingPhoto from './ListingPhoto'
import PriceBadge from './PriceBadge'
import ScoreBadge from './ScoreBadge'
import { formatBedrooms, formatFurnished, formatPrice } from '../lib/format'
import { amenitiesOf } from '../lib/listing'
import { areaOf, distanceText, joinFacts, totalText } from '../lib/listingText'
import './ListingCard.css'

export default function ListingCard({
  listing, context, from, favorite, favoriteBusy, onToggleFavorite, compared, onToggleCompare,
}) {
  const url = `/logement/${listing.id}`
  // « from » permet à la fiche de revenir aux mêmes résultats
  const state = { from }
  const details = [distanceText(listing, context), formatFurnished(listing.furnished), amenitiesOf(listing).join(' · ')]

  return (
    <article className="listing-card">
      <Link to={url} state={state} className="listing-card__media" aria-label={t('listing.view', { name: joinFacts(listing.title, listing.district) })}>
        <ListingPhoto photo={listing.photos?.[0]} icon={44} className="listing-card__photo">
          <ScoreBadge score={listing.compatibility.score} className="listing-photo__badge" />
        </ListingPhoto>
      </Link>
      <div className="listing-card__body">
        <div className="listing-card__header">
          <div className="listing-card__heading">
            <Link to={url} state={state} className="listing-card__title">{listing.title}</Link>
            <div className="listing-card__facts">
              {joinFacts(
                listing.district, listing.region, areaOf(listing),
                listing.bedrooms == null ? '' : formatBedrooms(listing.bedrooms),
              )}
            </div>
          </div>
          <button
            type="button"
            className="listing-card__heart"
            onClick={onToggleFavorite}
            disabled={favoriteBusy}
            aria-label={t(favorite ? 'listing.removeFavorite' : 'listing.addFavorite')}
            aria-pressed={favorite}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill={favorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20.5S3 15 3 9a4.8 4.8 0 0 1 9-2.3A4.8 4.8 0 0 1 21 9c0 6-9 11.5-9 11.5Z" />
            </svg>
          </button>
        </div>
        <div className="listing-card__details">
          {details.filter(Boolean).map((detail) => <span key={detail}>{detail}</span>)}
        </div>
        <div className="listing-card__footer">
          <div className="listing-card__prices">
            <span className="listing-card__price">{formatPrice(listing.price)}</span>
            <span className="listing-card__total">{totalText(listing)}</span>
          </div>
          <PriceBadge flag={listing.price_flag} gap={listing.price_gap_pct} />
          <CompareToggle checked={compared} onChange={onToggleCompare} />
        </div>
      </div>
    </article>
  )
}
