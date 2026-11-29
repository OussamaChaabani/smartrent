import { formatPrice } from '../lib/format'
import './CostBreakdown.css'

// Le total est fourni par le backend (aucun calcul ici)
export default function CostBreakdown({ price, transport, charges, total }) {
  return (
    <div className="ui-card cost">
      <h2 className="cost__title">Coût mensuel global</h2>
      <div className="ui-row"><span className="cost__label">Loyer</span><strong>{formatPrice(price)}</strong></div>
      <div className="ui-row"><span className="cost__label">Transport estimé</span><strong>{formatPrice(transport)}</strong></div>
      <div className="ui-row"><span className="cost__label">Charges estimées</span><strong>{formatPrice(charges)}</strong></div>
      <div className="ui-row cost__total"><span>Total estimé</span><strong>{formatPrice(total)}</strong></div>
      <p className="ui-note">Transport et charges sont des estimations, calculées lorsque les informations sont disponibles.</p>
    </div>
  )
}
