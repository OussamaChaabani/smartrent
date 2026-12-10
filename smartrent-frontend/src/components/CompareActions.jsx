import { Link } from 'react-router-dom'
import { t } from '../i18n'
import { MAX_COMPARED, MIN_COMPARED } from '../lib/compareSelection'
import './CompareActions.css'

// Résumé de la sélection, en tête de page
export default function CompareActions({ selection }) {
  const count = selection.ids.length
  return (
    <div className="compare-actions">
      {count >= MIN_COMPARED ? (
        <Link to="/comparer" className="ui-btn ui-btn--primary ui-btn--sm">{t('compare.go', { count })}</Link>
      ) : (
        <span className="ui-hint">
          {count === 1 ? t('compare.one') : t('compare.pick', { min: MIN_COMPARED, max: MAX_COMPARED })}
        </span>
      )}
      {count > 0 && <button type="button" className="ui-link-button" onClick={selection.clear}>{t('compare.clear')}</button>}
    </div>
  )
}
