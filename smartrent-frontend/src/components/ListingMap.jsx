import L from 'leaflet'
import { useCallback, useEffect, useMemo } from 'react'
import { MapContainer, Marker, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { t } from '../i18n'
import { formatPrice } from '../lib/format'
import { groupByPosition } from '../lib/mapPoints'
import { photoUrl } from '../lib/photos'
import 'leaflet/dist/leaflet.css'
import './ListingMap.css'

// Fond de carte OpenStreetMap : l'attribution est obligatoire et affichée en bas de la carte
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
// Tunisie entière, tant qu'aucun repère n'est connu
const TUNISIA = { center: [34, 9.5], zoom: 6 }

// Les repères sont des éléments HTML (pas d'image à charger) ; seuls des nombres y sont écrits
const pinIcon = (listings, approximate) => {
  const count = listings.length
  const label = count > 1 ? String(count) : String(Math.round(Number(listings[0].price)))
  const kind = count > 1 ? 'group' : 'single'
  return L.divIcon({
    className: 'map-pin-wrap',
    html: `<span class="map-pin map-pin--${kind}${approximate ? ' map-pin--approx' : ''}">${label}</span>`,
    iconSize: kind === 'group' ? [36, 36] : [56, 28],
    iconAnchor: kind === 'group' ? [18, 18] : [28, 14],
  })
}
const originIcon = L.divIcon({
  className: 'map-pin-wrap', html: '<span class="map-origin" aria-hidden="true"></span>', iconSize: [20, 20], iconAnchor: [10, 10],
})

// Cadre la carte sur les repères, et la redessine quand son conteneur change de taille (panneau replié)
function Framing({ points }) {
  const map = useMap()
  // Cadrer à nouveau seulement quand les positions changent, pas à chaque affichage
  const signature = JSON.stringify(points)
  const frame = useCallback(() => {
    const known = JSON.parse(signature)
    if (known.length === 0) map.setView(TUNISIA.center, TUNISIA.zoom)
    else if (known.length === 1) map.setView(known[0], 14)
    else map.fitBounds(L.latLngBounds(known), { padding: [40, 40], maxZoom: 15 })
  }, [map, signature])

  useEffect(frame, [frame])
  useEffect(() => {
    // Un panneau replié donne une carte de taille nulle : on la cadre quand elle apparaît
    let hidden = map.getContainer().clientWidth === 0
    const observer = new ResizeObserver(() => {
      map.invalidateSize()
      const nowHidden = map.getContainer().clientWidth === 0
      if (hidden && !nowHidden) frame()
      hidden = nowHidden
    })
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [map, frame])
  return null
}

function GroupPopup({ group, from }) {
  return (
    <div className="map-popup">
      {group.listings.map((listing) => (
        <Link key={listing.id} to={`/logement/${listing.id}`} state={{ from }} className="map-popup__item">
          {listing.photos?.[0] && <img className="map-popup__photo" src={photoUrl(listing.photos[0])} alt="" loading="lazy" />}
          <span className="map-popup__text">
            <strong>{listing.title}</strong>
            <span>{formatPrice(listing.price)}{listing.compatibility ? ` · ${t('map.compatible', { score: listing.compatibility.score })}` : ''}</span>
          </span>
        </Link>
      ))}
      {group.approximate && <p className="map-popup__note">{t('map.approximate')}</p>}
    </div>
  )
}

// listings : annonces avec lat/lng ; origin : lieu de la personne ; popups : fenêtres cliquables vers les fiches
export default function ListingMap({ listings, origin, from = '/recherche', popups = true, className = '' }) {
  const groups = useMemo(
    () => groupByPosition(listings).map((group) => ({ ...group, icon: pinIcon(group.listings, group.approximate) })),
    [listings],
  )
  const points = [...groups.map((g) => [g.lat, g.lng]), ...(origin ? [[origin.lat, origin.lng]] : [])]
  return (
    <div className={`listing-map ${className}`.trim()} role="region" aria-label={t('map.label')}>
      <MapContainer center={TUNISIA.center} zoom={TUNISIA.zoom} scrollWheelZoom={false} className="listing-map__canvas">
        <TileLayer url={TILES} attribution={ATTRIBUTION} maxZoom={19} />
        <Framing points={points} />
        {groups.map((group) => (
          <Marker
            key={group.key}
            position={[group.lat, group.lng]}
            icon={group.icon}
            title={group.listings.length > 1 ? t('map.group', { count: group.listings.length }) : group.listings[0].title}
          >
            {popups ? <Popup><GroupPopup group={group} from={from} /></Popup> : null}
          </Marker>
        ))}
        {origin && (
          <Marker position={[origin.lat, origin.lng]} icon={originIcon} title={origin.name ?? t('map.yourPlace')} zIndexOffset={-100}>
            <Tooltip direction="top" offset={[0, -8]}>{origin.name ?? t('map.yourPlace')}</Tooltip>
          </Marker>
        )}
      </MapContainer>
    </div>
  )
}
