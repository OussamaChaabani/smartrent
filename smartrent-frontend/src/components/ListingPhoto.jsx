import { photoUrl } from '../lib/photos'
import './ListingPhoto.css'

// Photo d'une annonce (chemin dans le bucket) ; sans photo, un emplacement coloré avec une icône.
// L'image est décorative : le lien ou le titre voisin porte déjà le nom du logement.
export default function ListingPhoto({ photo = null, tone = 0, icon = 0, label, className = '', children }) {
  const url = photoUrl(photo)
  return (
    <div className={`listing-photo listing-photo--${tone % 3} ${className}`.trim()}>
      {url ? (
        <img className="listing-photo__img" src={url} alt="" loading="lazy" decoding="async" />
      ) : (
        icon > 0 && (
          <svg width={icon} height={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z" />
          </svg>
        )
      )}
      {label}
      {children}
    </div>
  )
}
