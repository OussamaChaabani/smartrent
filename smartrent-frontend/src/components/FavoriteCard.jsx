import { Link } from 'react-router-dom'
import { t } from '../i18n'
import CompareToggle from './CompareToggle'
import ListingPhoto from './ListingPhoto'
import PriceBadge from './PriceBadge'
import ScoreBadge from './ScoreBadge'
import { formatPrice } from '../lib/format'
import { areaOf, distanceText, joinFacts } from '../lib/listingText'
import './FavoriteCard.css'

export default function FavoriteCard({ listing, context, tone, busy, onRemove, compared, onToggleCompare }) {
  return (
    <article className="favorite-card">
      <ListingPhoto photo={listing.photos?.[0]} tone={tone} className="favorite-card__photo">
        <ScoreBadge score={listing.compatibility.score} className="listing-photo__badge" />
      </ListingPhoto>
      <div className="favorite-card__body">
        <div>
          <div className="favorite-card__title">{joinFacts(listing.title, listing.district)}</div>
          <div className="favorite-card__facts">{joinFacts(listing.region, areaOf(listing), distanceText(listing, context))}</div>
        </div>
        <div className="ui-row"><span className="favorite-card__label">{t('favoriteCard.rent')}</span><strong>{formatPrice(listing.price)}</strong></div>
        <div className="ui-row">
          <span className="favorite-card__label">
            {t(listing.transport_source === 'unknown' ? 'favoriteCard.costNoTransport' : 'favoriteCard.costTotal')}
          </span>
          <strong>{formatPrice(listing.total_cost)}</strong>
        </div>
        <div><PriceBadge flag={listing.price_flag} gap={listing.price_gap_pct} /></div>
        <CompareToggle checked={compared} onChange={onToggleCompare} />
        <div className="favorite-card__actions">
          <Link to={`/logement/${listing.id}`} state={{ from: '/favoris' }} className="ui-btn ui-btn--primary ui-btn--sm favorite-card__view">{t('listing.viewSheet')}</Link>
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={onRemove} disabled={busy}>{t('favoriteCard.remove')}</button>
        </div>
      </div>
    </article>
  )
}
