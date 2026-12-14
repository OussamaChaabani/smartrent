import { useCallback } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import AmenityPills from '../components/AmenityPills'
import CompareActions from '../components/CompareActions'
import CostBreakdown from '../components/CostBreakdown'
import LocationNotice from '../components/LocationNotice'
import MapView from '../components/MapView'
import PageLayout from '../components/PageLayout'
import PhotoGallery from '../components/PhotoGallery'
import PriceAnalysis from '../components/PriceAnalysis'
import ScoreExplanation from '../components/ScoreExplanation'
import { AsyncContent, EmptyState } from '../components/states'
import { useAsync } from '../hooks/useAsync'
import { t } from '../i18n'
import { useCompareSelection } from '../hooks/useCompareSelection'
import { useFavorites } from '../hooks/useFavorites'
import { matchLevel } from '../lib/matchLevel'
import { formatBedrooms, formatFloor, formatFurnished, formatPercent, formatPrice } from '../lib/format'
import { amenitiesOf } from '../lib/listing'
import { originOf } from '../lib/mapPoints'
import { areaOf, distanceText, joinFacts, publishedText } from '../lib/listingText'
import { getListing } from '../services/listings'
import './Detail.css'

function ListingDetail({ listing, context }) {
  const favorites = useFavorites()
  const selection = useCompareSelection()
  const favorite = favorites.isFavorite(listing)
  const compared = selection.includes(listing.id)
  const amenities = amenitiesOf(listing)
  const pills = [
    areaOf(listing),
    listing.bedrooms == null ? '' : formatBedrooms(listing.bedrooms),
    listing.floor == null ? '' : formatFloor(listing.floor),
    formatFurnished(listing.furnished),
    listing.air_conditioning ? t('options.equipment.air_conditioning') : '',
  ].filter(Boolean)
  const approximate = listing.distance_km != null && listing.position_precision === 'district'

  return (
    <div className="detail__columns">
      <div className="detail__content">
        <section className="detail__head">
          <h1 className="ui-title detail__title">{joinFacts(listing.title, listing.district)}</h1>
          <p className="ui-text detail__subtitle">
            {joinFacts([listing.district, listing.region].filter(Boolean).join(', '), publishedText(listing.published_days_ago))}
          </p>
          <AmenityPills items={pills} />
        </section>

        <div className="detail__photos">
          <PhotoGallery photos={listing.photos} />
          {listing.source === 'seed' && listing.photos?.length > 0 && (
            <p className="detail__credit"><a href="https://pixabay.com/" target="_blank" rel="noreferrer">{t('detail.photoCredit')}</a></p>
          )}
        </div>

        {!context.has_location && <LocationNotice />}

        <PriceAnalysis listing={listing} />

        <ScoreExplanation details={listing.compatibility.details} ignored={listing.compatibility.ignored} cap={listing.compatibility.cap} score={listing.compatibility.score} context={context} />

        <section className="ui-card">
          <h2 className="ui-card__title">{t('detail.description')}</h2>
          <p className="detail__description">{listing.description || t('detail.noDescription')}</p>
          {amenities.length > 0 && (
            <div className="detail__amenities">
              {amenities.map((amenity) => <span key={amenity}>✓ {amenity}</span>)}
            </div>
          )}
        </section>

        <section className="ui-card detail__location">
          <div className="detail__location-text">
            <h2 className="ui-card__title">{t('detail.location')}</h2>
            <p>
              {joinFacts(
                [listing.address, listing.district, listing.region].filter(Boolean).join(', '),
                distanceText(listing, context),
                approximate && t('detail.approx'),
              )}
            </p>
          </div>
          <MapView listings={[listing]} origin={originOf(context)} popups={false} className="detail__map" />
        </section>
      </div>

      <aside className="detail__aside">
        <div className="ui-card detail__summary">
          <div><span className="detail__match">{t(`match.${matchLevel(listing.compatibility.score)}`)} · {formatPercent(listing.compatibility.score)}</span></div>
          <div className="detail__price"><strong>{formatPrice(listing.price)}</strong><span>{t('detail.perMonth')}</span></div>
          <button
            type="button"
            className="ui-btn ui-btn--primary"
            aria-pressed={favorite}
            disabled={favorites.isPending(listing.id)}
            onClick={() => favorites.toggle(listing)}
          >
            {favorite ? t('detail.removeFavorite') : t('detail.addFavorite')}
          </button>
          <button type="button" className="ui-btn ui-btn--secondary" aria-pressed={compared} onClick={() => selection.toggle(listing.id)}>
            {compared ? t('detail.removeCompare') : t('detail.addCompare')}
          </button>
          {selection.ids.length > 0 && <CompareActions selection={selection} />}
          {listing.is_owner && <Link to="/mes-annonces">{t('detail.owner')}</Link>}
          <div aria-live="polite">
            {selection.message && <p className="ui-alert ui-alert--error">{selection.message}</p>}
            {favorites.error && <p className="ui-alert ui-alert--error">{favorites.error}</p>}
          </div>
        </div>
        <CostBreakdown listing={listing} />
      </aside>
    </div>
  )
}

export default function Detail() {
  const { id } = useParams()
  const from = useLocation().state?.from ?? '/recherche'
  const load = useCallback(() => getListing(id), [id])
  const state = useAsync(load)

  return (
    <PageLayout active="search" className="pg-detail" mainClassName="detail">
      <Link to={from} className="detail__back">{from === '/favoris' ? t('detail.backFavorites') : t('detail.backResults')}</Link>
      <AsyncContent
        state={state}
        isEmpty={(data) => !data}
        empty={
          <EmptyState title={t('detail.notFoundTitle')} text={t('detail.notFoundText')}>
            <Link to="/recherche" className="ui-btn ui-btn--primary">{t('detail.seeHomes')}</Link>
          </EmptyState>
        }
      >
        {/* La clé efface les favoris et messages d'une fiche précédente */}
        {(data) => <ListingDetail key={data.listing.id} {...data} />}
      </AsyncContent>
    </PageLayout>
  )
}
