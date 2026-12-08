import { PRICE_FLAGS, findOption } from '../constants/options'
import { RARE_DISTRICT_TEXT, estimateLabel, estimateState, isRareDistrict, rangeText, unavailableText } from '../lib/estimate'
import { formatGap, formatPrice } from '../lib/format'
import './PriceAnalysis.css'

const MESSAGES = {
  ok: 'Le prix demandé est proche de l’estimation pour des logements similaires.',
  good: 'Le prix demandé est inférieur à l’estimation pour des logements similaires.',
  high: 'Le prix demandé est supérieur à l’estimation pour des logements similaires.',
  low: 'Le prix demandé est nettement inférieur à l’estimation. Vérifiez les caractéristiques du logement.',
}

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
      <h2 className="ui-card__title">Analyse du prix</h2>
      {state === 'unavailable' && <p className="ui-text">{unavailableText(listing)}</p>}
      {state === 'pending' && <p className="ui-text">L’estimation n’est pas encore disponible pour cette annonce.</p>}
      {(state === 'ok' || state === 'test') && (
        <>
          <div className="price-analysis__figures">
            <div><div className="price-analysis__label">Prix de l’annonce</div><div className="price-analysis__value">{formatPrice(price)}</div></div>
            <div><div className="price-analysis__label">{estimateLabel(listing)}</div><div className="price-analysis__value">{formatPrice(estimate)}</div></div>
            <div><div className="price-analysis__label">Écart</div><div className={`price-analysis__value price-analysis__value--${tone}`}>{gap == null ? '—' : formatGap(gap)}</div></div>
          </div>
          {range && <p className="ui-text">Fourchette conseillée : {range}.</p>}
          {/* La jauge est toujours lue de gauche (moins cher) à droite (plus cher) */}
          <div className="price-analysis__gauge" dir="ltr" aria-hidden="true">
            <div className="price-analysis__track" />
            <div className="price-analysis__marker" style={{ left: `${ESTIMATE_POSITION}%` }}>
              <span className="price-analysis__caption price-analysis__caption--top">Estimé {estimate}</span>
            </div>
            <div className="price-analysis__marker price-analysis__marker--listing" style={{ left: position }}>
              <span className="price-analysis__caption price-analysis__caption--bottom">Annonce {price}</span>
            </div>
          </div>
          {listing.equipment_declared === false && (
            <p className="ui-note">
              Aucun équipement n’est indiqué dans cette annonce : l’estimation est moins fiable{listing.is_owner ? ' ; cochez les équipements dans « Mes annonces » pour l’améliorer' : ''}.
            </p>
          )}
          {isRareDistrict(listing) && <p className="ui-note">{RARE_DISTRICT_TEXT}</p>}
          {!listing.district?.trim() && (
            <p className="ui-note">
              Aucun quartier n’est indiqué dans cette annonce : l’estimation est moins précise{listing.is_owner ? ' ; précisez le quartier dans « Mes annonces » pour l’améliorer' : ''}.
            </p>
          )}
          {MESSAGES[flag] && <p className={`price-analysis__message ui-badge--${tone}`}>{MESSAGES[flag]}</p>}
        </>
      )}
      <p className="ui-note">Estimation indicative fournie comme aide à la décision. Elle ne prouve ni la qualité ni la fiabilité d’une annonce.</p>
    </section>
  )
}
