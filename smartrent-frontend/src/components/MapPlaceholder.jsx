import './MapPlaceholder.css'

// Cartes schématiques, remplacées par Leaflet + OpenStreetMap en phase 6

export function SearchMap({ listings, pins }) {
  return (
    <svg viewBox="0 0 400 600" width="100%" className="map" role="img" aria-label="Carte schématique des logements autour de l’université">
      <rect x="250" y="40" width="130" height="90" rx="10" fill="#CFE6D4" />
      <g stroke="#fff" strokeWidth="12" fill="none">
        <path d="M-10 160 L410 120" /><path d="M-10 380 L410 330" /><path d="M120 -10 L160 610" /><path d="M300 -10 L270 610" />
      </g>
      <g stroke="#fff" strokeWidth="5" fill="none">
        <path d="M-10 260 L410 250" /><path d="M-10 500 L410 470" /><path d="M40 -10 L60 610" /><path d="M380 -10 L360 610" />
      </g>
      <circle cx="200" cy="230" r="70" fill="#0F766E" fillOpacity="0.10" stroke="#0F766E" strokeOpacity="0.5" strokeDasharray="5 5" />
      <g className="map__labels" textAnchor="middle">
        <g transform="translate(200 230)">
          <circle r="13" fill="#0F172A" />
          <path d="M-6 1 0-5l6 6v6h-4v-4h-4v4h-4Z" fill="#fff" transform="translate(0 -1) scale(.9)" />
          <text y="32" fill="#0F172A">Université</text>
        </g>
        {listings.filter((l) => pins[l.id]).map((l) => (
          <g key={l.id} transform={`translate(${pins[l.id].x} ${pins[l.id].y})`}>
            <rect x="-26" y="-14" width="52" height="26" rx="13" fill={pins[l.id].color} />
            <text y="4" fill="#fff">{l.price}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}

export function ListingMap() {
  return (
    <svg viewBox="0 0 800 240" width="100%" className="map" role="img" aria-label="Carte schématique : logement et université">
      <rect x="560" y="20" width="180" height="80" rx="10" fill="#CFE6D4" />
      <g stroke="#fff" strokeWidth="12" fill="none">
        <path d="M-10 70 L810 100" /><path d="M-10 190 L810 150" /><path d="M220 -10 L250 250" /><path d="M520 -10 L500 250" />
      </g>
      <path d="M260 120 C 380 100, 460 150, 600 120" stroke="#0F766E" strokeWidth="4" strokeDasharray="8 6" fill="none" />
      <g className="map__labels" textAnchor="middle">
        <g transform="translate(260 120)">
          <circle r="14" fill="#0F766E" /><circle r="5" fill="#fff" />
          <text y="34" fill="#0F172A">Logement</text>
        </g>
        <g transform="translate(600 120)">
          <circle r="14" fill="#0F172A" /><circle r="5" fill="#fff" />
          <text y="34" fill="#0F172A">Université</text>
        </g>
      </g>
    </svg>
  )
}
