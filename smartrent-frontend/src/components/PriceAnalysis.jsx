import { PRICE_FLAGS, findOption } from '../constants/options'
import { rareDistrictText, estimateLabel, estimateState, isRareDistrict, rangeText, unavailableText } from '../lib/estimate'
import { t } from '../i18n'
import { formatGap, formatPrice } from '../lib/format'
import './PriceAnalysis.css'

// Position visuelle sur la jauge : l'estimation est fixe, l'annonce se place selon l'écart
const ESTIMATE_POSITION = 44
const listingPosition = (gap) => Math.min(92, Math.max(8, ESTIMATE_POSITION + gap * 2))

export default function PriceAnalysis({ listing }) {
  const { price, estimated_price: estimate, price_gap_pct: gap, price_flag: flag } = listing
  const state = estimateState(listing)
  const range = rangeText(listing)
  const tone = findOption(PRICE_FLAGS, flag)?.tone
  const position = `${listingPosition(Number(gap) || 0)}%`
  return (
    <section className="ui-card price-analysis">
      <h2 className="ui-card__title">{t('priceAnalysis.title')}</h2>
      {state === 'unavailable' && <p className="ui-text">{unavailableText(listing)}</p>}
      {state === 'pending' && <p className="ui-text">{t('priceAnalysis.pending')}</p>}
      {(state === 'ok' || state === 'test') && (
        <>
          {['ok', 'good', 'high', 'low'].includes(flag) && <p className={`price-analysis__headline price-analysis__headline--${tone}`}>{t(`priceAnalysis.headline.${flag}`)}</p>}
          <div className="price-analysis__figures">
            <div><div className="price-analysis__label">{t('priceAnalysis.listingPrice')}</div><div className="price-analysis__value">{formatPrice(price)}</div></div>
            <div><div className="price-analysis__label">{estimateLabel(listing)}</div><div className="price-analysis__value">{formatPrice(estimate)}</div></div>
            <div><div className="price-analysis__label">{t('priceAnalysis.gap')}</div><div className={`price-analysis__value price-analysis__value--${tone}`}>{gap == null ? '—' : formatGap(gap)}</div></div>
          </div>
          {range && <p className="ui-text">{t('priceAnalysis.range', { range })}</p>}
          {/* La jauge est toujours lue de gauche (moins cher) à droite (plus cher) */}
          <div className="price-analysis__gauge" dir="ltr" aria-hidden="true">
            <div className="price-analysis__track" />
            <div className="price-analysis__marker" style={{ left: `${ESTIMATE_POSITION}%` }}>
              <span className="price-analysis__caption price-analysis__caption--top">{t('priceAnalysis.captionEstimate', { value: estimate })}</span>
            </div>
            <div className="price-analysis__marker price-analysis__marker--listing" style={{ left: position }}>
              <span className="price-analysis__caption price-analysis__caption--bottom">{t('priceAnalysis.captionListing', { value: price })}</span>
            </div>
          </div>
          {listing.equipment_declared === false && (
            <p className="ui-note">
              {t(listing.is_owner ? 'priceAnalysis.noAmenityOwner' : 'priceAnalysis.noAmenity')}
            </p>
          )}
          {isRareDistrict(listing) && <p className="ui-note">{rareDistrictText()}</p>}
          {!listing.district?.trim() && (
            <p className="ui-note">
              {t(listing.is_owner ? 'priceAnalysis.noDistrictOwner' : 'priceAnalysis.noDistrict')}
            </p>
          )}
          {['ok', 'good', 'high', 'low'].includes(flag) && (
            <p className={`price-analysis__message ui-badge--${tone}`}>{t(`priceAnalysis.message.${flag}`)}</p>
          )}
        </>
      )}
      <p className="ui-note">{t('priceAnalysis.disclaimer')}</p>
    </section>
  )
}
