import { Link } from 'react-router-dom'
import { t } from '../i18n'
import CompareToggle from './CompareToggle'
import ListingPhoto from './ListingPhoto'
import PriceBadge from './PriceBadge'
import { formatBedrooms, formatFurnished, formatPercent, formatPrice } from '../lib/format'
import { areaOf, distanceText, joinFacts, totalText } from '../lib/listingText'
import { matchLevel } from '../lib/matchLevel'
import './ListingCard.css'

export default function ListingCard({
  listing, context, from, favorite, favoriteBusy, onToggleFavorite, compared, onToggleCompare,
}) {
  const url = `/logement/${listing.id}`
  // « from » permet à la fiche de revenir aux mêmes résultats
  const state = { from }
  const { score } = listing.compatibility
  const meta = joinFacts(
    listing.district || listing.region,
    areaOf(listing),
    listing.bedrooms == null ? '' : formatBedrooms(listing.bedrooms),
    formatFurnished(listing.furnished),
    distanceText(listing, context),
  )

  return (
    <article className="listing-card">
      <div className="listing-card__media">
        <Link to={url} state={state} className="listing-card__link" aria-label={t('listing.view', { name: joinFacts(listing.title, listing.district) })}>
          <ListingPhoto photo={listing.photos?.[0]} icon={44} className="listing-card__photo" />
        </Link>
        <span className={`listing-card__match listing-card__match--${matchLevel(score)}`}>
          {t(`match.${matchLevel(score)}`)} · {formatPercent(score)}
        </span>
        <button
          type="button"
          className={favorite ? 'listing-card__heart listing-card__heart--on' : 'listing-card__heart'}
          onClick={onToggleFavorite}
          disabled={favoriteBusy}
          aria-label={t(favorite ? 'listing.removeFavorite' : 'listing.addFavorite')}
          aria-pressed={favorite}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill={favorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20.5S3 15 3 9a4.8 4.8 0 0 1 9-2.3A4.8 4.8 0 0 1 21 9c0 6-9 11.5-9 11.5Z" />
          </svg>
        </button>
      </div>
      <div className="listing-card__body">
        <div className="listing-card__prices">
          <span className="listing-card__price">{formatPrice(listing.price)}</span>
          <PriceBadge flag={listing.price_flag} gap={listing.price_gap_pct} />
        </div>
        <Link to={url} state={state} className="listing-card__title">{listing.title}</Link>
        <div className="listing-card__facts">{meta}</div>
        <div className="listing-card__footer">
          <span className="listing-card__total">{totalText(listing)}</span>
          <CompareToggle checked={compared} onChange={onToggleCompare} />
        </div>
      </div>
    </article>
  )
}
