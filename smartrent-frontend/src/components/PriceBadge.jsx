import { PRICE_FLAGS, findOption } from '../constants/options'
import { formatGap } from '../lib/format'

// Position du prix par rapport à l'estimation : une aide à la décision
export default function PriceBadge({ flag, gap }) {
  const option = findOption(PRICE_FLAGS, flag)
  if (!option) return null
  return (
    <span className={`ui-badge ui-badge--${option.tone}`}>
      {option.label}
      {flag !== 'ok' && gap != null && ` · ${formatGap(gap)}`}
    </span>
  )
}
