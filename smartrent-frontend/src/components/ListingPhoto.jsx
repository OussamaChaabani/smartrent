import './ListingPhoto.css'

// Emplacement d'une photo, en attendant l'envoi de photos (phase 6)
export default function ListingPhoto({ tone = 0, icon = 0, label, className = '', children }) {
  return (
    <div className={`listing-photo listing-photo--${tone % 3} ${className}`.trim()}>
      {icon > 0 && (
        <svg width={icon} height={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z" />
        </svg>
      )}
      {label}
      {children}
    </div>
  )
}
