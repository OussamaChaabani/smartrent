import { t } from '../i18n'
import { formatPercent } from '../lib/format'
import { ignoredText } from '../lib/listingText'
import { capText, scoreLine } from '../lib/scoreText'
import './ScoreExplanation.css'

// Détail du score tel que fourni par le backend (aucun calcul ici)
export default function ScoreExplanation({ details, ignored, cap, score, context }) {
  return (
    <section className="ui-card">
      <h2 className="ui-card__title">{t('score.title')}{score != null && <> · <span className="score-explanation__total">{formatPercent(score)}</span></>}</h2>
      <div className="score-explanation">
        {details.map((criterion) => (
          <div key={criterion.key}>
            <div className="ui-row"><span>{scoreLine(criterion)}</span><strong>{formatPercent(criterion.score)}</strong></div>
            <div className="score-explanation__bar"><span style={{ width: `${criterion.score}%` }} /></div>
          </div>
        ))}
      </div>
      {cap && <p className="ui-alert score-explanation__cap">{capText(cap)}</p>}
      {ignored.length > 0 && (
        <div className="score-explanation__ignored">
          <p className="ui-note">{t('score.ignoredIntro')}</p>
          <ul>
            {ignored.map((criterion) => <li key={criterion.key}>{ignoredText(criterion, context)}</li>)}
          </ul>
        </div>
      )}
      <p className="ui-note">{t('score.footnote')}</p>
    </section>
  )
}
