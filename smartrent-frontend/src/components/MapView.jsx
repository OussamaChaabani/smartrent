import { lazy, Suspense } from 'react'
import { groupByPosition } from '../lib/mapPoints'
import './MapView.css'

// Leaflet n'est chargé qu'au premier affichage d'une carte
const ListingMap = lazy(() => import('./ListingMap'))

// Carte des logements ; un message remplace la carte tant qu'aucune position n'est connue
export default function MapView({ listings, origin, from, popups, className }) {
  if (groupByPosition(listings).length === 0 && !origin) {
    return <div className="map-view__message">Aucune position connue pour ces logements : la carte s’affichera dès qu’ils en auront une.</div>
  }
  return (
    <Suspense fallback={<div className="map-view__message" role="status">Chargement de la carte…</div>}>
      <ListingMap listings={listings} origin={origin} from={from} popups={popups} className={className} />
    </Suspense>
  )
}
