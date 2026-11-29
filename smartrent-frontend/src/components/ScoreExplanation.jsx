import { formatPercent } from '../lib/format'
import { ignoredText } from '../lib/listingText'
import './ScoreExplanation.css'

// Détail du score tel que fourni par le backend (aucun calcul ici)
export default function ScoreExplanation({ details, ignored, context }) {
  return (
    <section className="ui-card">
      <h2 className="ui-card__title">Comment ce score est obtenu</h2>
      <div className="score-explanation">
        {details.map((criterion) => (
          <div key={criterion.key}>
            <div className="ui-row"><span>{criterion.label}</span><strong>{formatPercent(criterion.score)}</strong></div>
            <div className="score-explanation__bar"><span style={{ width: `${criterion.score}%` }} /></div>
          </div>
        ))}
      </div>
      {ignored.length > 0 && (
        <div className="score-explanation__ignored">
          <p className="ui-note">Critères non notés, sans effet sur le score :</p>
          <ul>
            {ignored.map((criterion) => <li key={criterion.key}>{ignoredText(criterion, context)}</li>)}
          </ul>
        </div>
      )}
      <p className="ui-note">Le score pondère les critères notés selon les priorités de votre profil.</p>
    </section>
  )
}
