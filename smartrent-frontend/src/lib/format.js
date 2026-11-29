// Affichage des valeurs. Aucun calcul métier ici : le score et le coût global viennent du backend.

const LOCALE = 'fr-FR'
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
  return `${n.toLocaleString(LOCALE, options)} ${unit}`
}

export const formatPrice = (value) => withUnit(value, 'DT', { maximumFractionDigits: 0 })
export const formatDistance = (value) => withUnit(value, 'km', { maximumFractionDigits: 1 })
export const formatArea = (value) => withUnit(value, 'm²', { maximumFractionDigits: 0 })
export const formatPercent = (value) => withUnit(value, '%', { maximumFractionDigits: 0 })

export function formatBedrooms(value) {
  const n = toNumber(value)
  if (n === null) return EMPTY
  return `${n} ${n > 1 ? 'chambres' : 'chambre'}`
}

export function formatFloor(value) {
  const n = toNumber(value)
  if (n === null) return EMPTY
  if (n === 0) return 'Rez-de-chaussée'
  return n === 1 ? '1er étage' : `${n}e étage`
}

// Date courte d'un événement : « 29 nov. »
export function formatDay(value) {
  const date = new Date(value ?? '')
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })
}

export const formatFurnished = (furnished) => (furnished ? 'Meublé' : 'Non meublé')

// Écart avec l'estimation : « +38 % », « −6 % », « 0 % »
export function formatGap(value) {
  const n = toNumber(value)
  if (n === null) return EMPTY
  const rounded = Math.round(Math.abs(n))
  if (rounded === 0) return '0 %'
  return `${n > 0 ? '+' : MINUS}${rounded.toLocaleString(LOCALE)} %`
}
