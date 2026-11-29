import { Link } from 'react-router-dom'
import ListingPhoto from './ListingPhoto'
import PriceBadge from './PriceBadge'
import ScoreBadge from './ScoreBadge'
import { formatArea, formatDistance, formatPrice } from '../lib/format'
import './FavoriteCard.css'

export default function FavoriteCard({ listing, tone }) {
  return (
    <article className="favorite-card">
      <ListingPhoto tone={tone} className="favorite-card__photo">
        <ScoreBadge score={listing.compatibility.score} className="listing-photo__badge" />
      </ListingPhoto>
      <div className="favorite-card__body">
        <div>
          <div className="favorite-card__title">{listing.title} · {listing.district}</div>
          <div className="favorite-card__facts">{formatArea(listing.surface)} · {formatDistance(listing.distance_km)} de l’université</div>
        </div>
        <div className="ui-row"><span className="favorite-card__label">Loyer</span><strong>{formatPrice(listing.price)}</strong></div>
        <div className="ui-row"><span className="favorite-card__label">Coût global estimé</span><strong>{formatPrice(listing.total_cost)}</strong></div>
        <div><PriceBadge flag={listing.price_flag} gap={listing.price_gap_pct} /></div>
        <div className="favorite-card__actions">
          <Link to={`/logement/${listing.id}`} className="ui-btn ui-btn--primary ui-btn--sm favorite-card__view">Voir la fiche</Link>
          {/* La suppression d'un favori arrive en phase 4 */}
          <Link to="/favoris" className="ui-btn ui-btn--secondary ui-btn--sm">Retirer</Link>
        </div>
      </div>
    </article>
  )
}
