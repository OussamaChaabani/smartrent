// Texte d'une ligne du score : le backend renvoie un code et des paramètres, la phrase est écrite ici
import { t } from '../i18n'
import { formatArea, formatDistance, formatPrice } from './format'

// « S+2 » (nombre de pièces souhaité) n'a pas de traduction : il reste tel quel
const wishName = (name) => t(`score.wish.${name}`, { defaultValue: name })

function equipmentText({ met = [], missing = [] }) {
  const parts = [
    met.map(wishName).join(', '),
    missing.length && t('score.lines.equipmentMissing', { list: missing.map(wishName).join(', ') }),
  ].filter(Boolean)
  return t('score.lines.equipment', { parts: parts.join(' ; ') })
}

export function scoreLine({ key, code, params = {} }) {
  switch (key) {
    case 'budget':
      return t(`score.lines.${code}`, { price: formatPrice(params.price), max: formatPrice(params.max) })
    case 'distance':
      return t(`score.lines.${code}`, { distance: formatDistance(params.distance), max: formatDistance(params.max) })
    case 'surface':
      return t(`score.lines.${code}`, { surface: formatArea(params.surface), min: formatArea(params.min) })
    case 'equipment':
      return equipmentText(params)
    default:
      return t(`score.lines.${code}`)
  }
}

// Plafond du score : une phrase qui dit pourquoi (distance, surface ou les deux)
export function capText({ limit, params = {} }) {
  const failed = params.failed ?? []
  const key = failed.length > 1 ? 'capBoth' : failed[0] === 'surface' ? 'capSurface' : 'capDistance'
  return t(`score.${key}`, { limit })
}
