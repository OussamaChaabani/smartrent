import { formatPercent } from '../lib/format'
import './ScoreBadge.css'

export default function ScoreBadge({ score, suffix = '', className = '' }) {
  return <span className={`score-badge ${className}`.trim()}>{formatPercent(score)}{suffix && ` ${suffix}`}</span>
}
