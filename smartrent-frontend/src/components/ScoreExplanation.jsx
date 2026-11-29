import { formatPercent } from '../lib/format'
import './ScoreExplanation.css'

// Détail du score tel que fourni par le backend (aucun calcul ici)
export default function ScoreExplanation({ details }) {
  return (
    <section className="ui-card">
      <h2 className="ui-card__title">Pourquoi ce logement vous est recommandé</h2>
      <div className="score-explanation">
        {details.map((criterion) => (
          <div key={criterion.key}>
            <div className="ui-row"><span>{criterion.label}</span><strong>{formatPercent(criterion.score)}</strong></div>
            <div className="score-explanation__bar"><span style={{ width: `${criterion.score}%` }} /></div>
          </div>
        ))}
      </div>
      <p className="ui-note">Le score pondère ces critères selon les priorités de votre profil.</p>
    </section>
  )
}
