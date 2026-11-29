import { formatPrice } from '../lib/format'
import './CostBreakdown.css'

const TRANSPORT_ORIGIN = { distance: 'selon la distance', listing: 'indiqué par l’annonce' }

// Les montants et le total sont fournis par le backend (aucun calcul ici)
export default function CostBreakdown({ listing }) {
  const unknown = listing.transport_source === 'unknown'
  return (
    <div className="ui-card cost">
      <h2 className="cost__title">Coût mensuel global</h2>
      <div className="ui-row"><span className="cost__label">Loyer</span><strong>{formatPrice(listing.price)}</strong></div>
      <div className="ui-row">
        <span className="cost__label">Transport{unknown ? '' : ` (${TRANSPORT_ORIGIN[listing.transport_source]})`}</span>
        <strong>{unknown ? 'Inconnu' : formatPrice(listing.transport_cost_est)}</strong>
      </div>
      <div className="ui-row">
        <span className="cost__label">Charges ({listing.charges_source === 'default' ? 'forfait par défaut' : 'indiquées par l’annonce'})</span>
        <strong>{formatPrice(listing.charges_est)}</strong>
      </div>
      <div className="ui-row cost__total">
        <span>{unknown ? 'Total hors transport' : 'Total estimé'}</span>
        <strong>{formatPrice(listing.total_cost)}</strong>
      </div>
      <p className="ui-note">Transport et charges sont des estimations.</p>
    </div>
  )
}
