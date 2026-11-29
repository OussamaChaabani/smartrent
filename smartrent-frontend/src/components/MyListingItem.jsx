import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LISTING_STATUSES, findOption } from '../constants/options'
import { formatPrice } from '../lib/format'
import { areaOf, joinFacts } from '../lib/listingText'
import './MyListingItem.css'

const viewsText = ({ status, views }) => {
  if (status === 'draft' || views == null) return ''
  return `${views} ${views > 1 ? 'consultations' : 'consultation'}`
}

// onDelete rejette en cas d'échec ; la suppression est toujours confirmée
export default function MyListingItem({ listing, editing, onEdit, onDelete }) {
  const status = findOption(LISTING_STATUSES, listing.status)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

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
    <article className={editing ? 'my-listing my-listing--editing' : 'my-listing'}>
      <div>
        <div className="my-listing__title">{joinFacts(listing.title, listing.district || listing.region)}</div>
        <div className="my-listing__facts">{joinFacts(formatPrice(listing.price), areaOf(listing), viewsText(listing))}</div>
        <Link to={`/logement/${listing.id}`} state={{ from: '/mes-annonces' }} className="my-listing__view">Voir la fiche</Link>
      </div>
      <div className="my-listing__actions">
        <span className={`ui-badge ui-badge--${status.tone} my-listing__status`}>{status.label}</span>
        {confirming ? (
          <>
            <span className="my-listing__question">Supprimer définitivement ?</span>
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm my-listing__danger" onClick={remove} disabled={deleting}>Oui, supprimer</button>
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={() => setConfirming(false)} disabled={deleting}>Annuler</button>
          </>
        ) : (
          <>
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={onEdit} aria-pressed={editing}>Modifier</button>
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={() => setConfirming(true)}>Supprimer</button>
          </>
        )}
      </div>
      {error && <p className="ui-alert ui-alert--error my-listing__error" role="alert">{error}</p>}
    </article>
  )
}
