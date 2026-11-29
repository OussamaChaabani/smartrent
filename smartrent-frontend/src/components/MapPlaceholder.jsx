import './MapPlaceholder.css'

// Emplacement de la carte Leaflet + OpenStreetMap (phase 6)
export default function MapPlaceholder() {
  return (
    <div className="map-placeholder">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" />
      </svg>
      <span>Carte bientôt disponible</span>
    </div>
  )
}
