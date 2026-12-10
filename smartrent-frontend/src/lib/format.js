// Affichage des valeurs. Aucun calcul métier ici : le score et le coût global viennent du backend.
import { currentLocale, ltr, t } from '../i18n'

const EMPTY = '—'
const MINUS = '−'

// Accepte un nombre ou un texte numérique (Supabase renvoie les « numeric » en texte ou nombre)
function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function withUnit(value, unit, options) {
  const n = toNumber(value)
  if (n === null) return EMPTY
  return `${n.toLocaleString(currentLocale(), options)} ${unit}`
}

export const formatPrice = (value) => withUnit(value, t('format.unit.price'), { maximumFractionDigits: 0 })
export const formatDistance = (value) => withUnit(value, t('format.unit.km'), { maximumFractionDigits: 1 })
export const formatArea = (value) => withUnit(value, t('format.unit.area'), { maximumFractionDigits: 0 })
export const formatPercent = (value) => {
  const text = withUnit(value, '%', { maximumFractionDigits: 0 })
  return text === EMPTY ? text : ltr(text)
}

export function formatBedrooms(value) {
  const n = toNumber(value)
  if (n === null) return EMPTY
  return t('format.bedrooms', { count: n })
}

export function formatFloor(value) {
  const n = toNumber(value)
  if (n === null) return EMPTY
  if (n === 0) return t('format.floor.ground')
  return n === 1 ? t('format.floor.first') : t('format.floor.nth', { n })
}

// Date courte d'un événement : « 29 nov. »
export function formatDay(value) {
  const date = new Date(value ?? '')
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(currentLocale(), { day: 'numeric', month: 'short' })
}

export const formatFurnished = (furnished) => t(furnished ? 'format.furnished' : 'format.unfurnished')

// Écart avec l'estimation : « +38 % », « −6 % », « 0 % »
export function formatGap(value) {
  const n = toNumber(value)
  if (n === null) return EMPTY
  const rounded = Math.round(Math.abs(n))
  if (rounded === 0) return ltr('0 %')
  return ltr(`${n > 0 ? '+' : MINUS}${rounded.toLocaleString(currentLocale())} %`)
}
