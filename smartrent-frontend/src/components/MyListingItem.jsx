import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LISTING_STATUSES, PRICE_FLAGS, findOption } from '../constants/options'
import { t } from '../i18n'
import { formatPrice } from '../lib/format'
import { displayFlag } from '../lib/priceLevel'
import { areaOf, joinFacts } from '../lib/listingText'
import ListingPhoto from './ListingPhoto'
import './MyListingItem.css'

const viewsText = ({ status, views }) => {
  if (status === 'draft' || views == null) return ''
  return t('myListing.views', { count: views })
}

// Phrase courte sur la position du prix, seulement si l'estimation existe
const priceNote = (listing) => {
  if (listing.estimated_price == null || !findOption(PRICE_FLAGS, listing.price_flag)) return null
  const flag = displayFlag(listing.price_flag, listing.price_gap_pct)
  const tone = flag === 'good' ? 'success' : flag === 'ok' ? 'normal' : 'warning'
  const label = flag === 'slight' ? t('options.flag.slight') : findOption(PRICE_FLAGS, flag).label
  return { tone, text: t('myListing.estimated', { label, price: formatPrice(listing.estimated_price) }) }
}

// onDelete rejette en cas d'échec ; la suppression est toujours confirmée
export default function MyListingItem({ listing, onDelete }) {
  const status = findOption(LISTING_STATUSES, listing.status)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const note = priceNote(listing)
  const draft = listing.status === 'draft'
  const edit = `/publier/${listing.id}`

  const remove = async () => {
    setDeleting(true)
    setError('')
    try {
      await onDelete()
    } catch (failure) {
      setError(failure.message)
      setDeleting(false)
    }
  }

  return (
    <article className={draft ? 'my-listing my-listing--draft' : 'my-listing'}>
      <ListingPhoto photo={listing.photos?.[0]} icon={32} className="my-listing__photo" />
      <div className="my-listing__main">
        <div className="my-listing__badges">
          <span className={`ui-badge ui-badge--${status.tone}`}>{status.label}</span>
          {viewsText(listing) && <span className="my-listing__facts">{viewsText(listing)}</span>}
        </div>
        <Link to={`/logement/${listing.id}`} state={{ from: '/mes-annonces' }} className="my-listing__title">{listing.title}</Link>
        <div className="my-listing__facts">{joinFacts(listing.district || listing.region, areaOf(listing))}</div>
      </div>
      <div className="my-listing__price">
        <p className="my-listing__rent"><strong>{formatPrice(listing.price)}</strong> <span>{t('detail.perMonth')}</span></p>
        {note && <p className={`my-listing__note my-listing__note--${note.tone}`}>{note.text}</p>}
      </div>
      <div className="my-listing__actions">
        {confirming ? (
          <>
            <span className="my-listing__question">{t('myListing.confirm')}</span>
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm my-listing__danger" onClick={remove} disabled={deleting}>{t('myListing.confirmYes')}</button>
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={() => setConfirming(false)} disabled={deleting}>{t('myListing.cancel')}</button>
          </>
        ) : (
          <>
            <Link to={edit} className={draft ? 'ui-btn ui-btn--primary ui-btn--sm' : 'ui-btn ui-btn--secondary ui-btn--sm'}>{t(draft ? 'myListing.complete' : 'myListing.edit')}</Link>
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={() => setConfirming(true)}>{t('myListing.delete')}</button>
          </>
        )}
      </div>
      {error && <p className="ui-alert ui-alert--error my-listing__error" role="alert">{error}</p>}
    </article>
  )
}
