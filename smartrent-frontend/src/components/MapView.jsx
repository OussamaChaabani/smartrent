import { lazy, Suspense } from 'react'
import { t } from '../i18n'
import { groupByPosition } from '../lib/mapPoints'
import './MapView.css'

// Leaflet n'est chargé qu'au premier affichage d'une carte
const ListingMap = lazy(() => import('./ListingMap'))

// Carte des logements ; un message remplace la carte tant qu'aucune position n'est connue
export default function MapView({ listings, origin, from, popups, className }) {
  if (groupByPosition(listings).length === 0 && !origin) {
    return <div className="map-view__message">{t('map.empty')}</div>
  }
  return (
    <Suspense fallback={<div className="map-view__message" role="status">{t('map.loading')}</div>}>
      <ListingMap listings={listings} origin={origin} from={from} popups={popups} className={className} />
    </Suspense>
  )
}
