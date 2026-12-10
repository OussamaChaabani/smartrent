import { t } from '../i18n'
import { formatPrice } from '../lib/format'
import './CostBreakdown.css'

// Les montants et le total sont fournis par le backend (aucun calcul ici)
export default function CostBreakdown({ listing }) {
  const unknown = listing.transport_source === 'unknown'
  return (
    <div className="ui-card cost">
      <h2 className="cost__title">{t('cost.title')}</h2>
      <div className="ui-row"><span className="cost__label">{t('cost.rent')}</span><strong>{formatPrice(listing.price)}</strong></div>
      <div className="ui-row">
        <span className="cost__label">{unknown ? t('cost.transport') : t(`cost.transportBy.${listing.transport_source}`)}</span>
        <strong>{unknown ? t('cost.unknown') : formatPrice(listing.transport_cost_est)}</strong>
      </div>
      <div className="ui-row">
        <span className="cost__label">{t(listing.charges_source === 'default' ? 'cost.chargesDefault' : 'cost.chargesListing')}</span>
        <strong>{formatPrice(listing.charges_est)}</strong>
      </div>
      <div className="ui-row cost__total">
        <span>{t(unknown ? 'cost.totalNoTransport' : 'cost.total')}</span>
        <strong>{formatPrice(listing.total_cost)}</strong>
      </div>
      <p className="ui-note">{t('cost.note')}</p>
    </div>
  )
}
