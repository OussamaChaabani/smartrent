import { PRICE_FLAGS, findOption } from '../constants/options'
import { formatGap } from '../lib/format'
import { displayFlag } from '../lib/priceLevel'
import { t } from '../i18n'

// Position du prix par rapport à l'estimation : une aide à la décision
export default function PriceBadge({ flag, gap }) {
  const shown = displayFlag(flag, gap)
  const option = shown === 'slight' ? { tone: 'warning', label: t('options.flag.slight') } : findOption(PRICE_FLAGS, flag)
  if (!option) return null
  return (
    <span className={`ui-badge ui-badge--${option.tone}`}>
      {option.label}
      {shown !== 'ok' && gap != null && ` · ${formatGap(gap)}`}
    </span>
  )
}
