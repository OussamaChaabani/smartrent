import { Link } from 'react-router-dom'
import { LISTING_STATUSES, findOption } from '../constants/options'
import { formatArea, formatPrice } from '../lib/format'
import './MyListingItem.css'

export default function MyListingItem({ listing }) {
  const status = findOption(LISTING_STATUSES, listing.status)
  const views = listing.status === 'draft' ? 'brouillon' : `${listing.views} ${listing.views > 1 ? 'vues' : 'vue'}`

  return (
    <article className="my-listing">
      <div>
        <div className="my-listing__title">{listing.title} · {listing.district}</div>
        <div className="my-listing__facts">{formatPrice(listing.price)} · {formatArea(listing.surface)} · {views}</div>
      </div>
      <div className="my-listing__actions">
        <span className={`ui-badge ui-badge--${status.tone} my-listing__status`}>{status.label}</span>
        {/* Modification et suppression seront actives en phase 4 */}
        <Link to="/mes-annonces" className="ui-btn ui-btn--secondary ui-btn--sm">Modifier</Link>
        <Link to="/mes-annonces" className="ui-btn ui-btn--secondary ui-btn--sm">Supprimer</Link>
      </div>
    </article>
  )
}
