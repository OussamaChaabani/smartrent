import { Link } from 'react-router-dom'
import { MAX_COMPARED, MIN_COMPARED } from '../lib/compareSelection'
import './CompareActions.css'

// Résumé de la sélection, en tête de page
export default function CompareActions({ selection }) {
  const count = selection.ids.length
  return (
    <div className="compare-actions">
      {count >= MIN_COMPARED ? (
        <Link to="/comparer" className="ui-btn ui-btn--primary ui-btn--sm">Comparer la sélection ({count})</Link>
      ) : (
        <span className="ui-hint">
          {count === 1 ? '1 logement choisi : ajoutez-en un autre' : `Cochez ${MIN_COMPARED} à ${MAX_COMPARED} logements à comparer`}
        </span>
      )}
      {count > 0 && <button type="button" className="ui-link-button" onClick={selection.clear}>Vider la sélection</button>}
    </div>
  )
}
