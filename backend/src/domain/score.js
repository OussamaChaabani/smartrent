// Score de compatibilité entre un profil et un logement, avec la raison de chaque note.
// « code » et « params » serviront aux traductions ; « label » est le texte français.
import { SCORING } from '../config/scoring.js'
import { hasEquipment } from './estimate.js'

const clamp = (value) => Math.max(0, Math.min(100, value))
const number = (value) => String(value).replace('.', ',')
const ignore = (key, reason) => ({ key, ignored: reason })
const criterion = (key, score, code, label, params) => ({ key, score, code, label, params })

function budget({ price }, { budget_max: max }) {
  const score = price <= max ? 100 : 100 - ((price - max) / (max * SCORING.budgetOverrunForZero)) * 100
  const label = price <= max ? `Budget · ${price} DT sur ${max} DT` : `Budget · ${price} DT pour ${max} DT max`
  return criterion('budget', score, price <= max ? 'budget_ok' : 'budget_over', label, { price, max })
}

function distance(listing, profile, km) {
  if (km === null) return ignore('distance', 'location_missing')
  const max = Number(profile.distance_max_km)
  const atMax = SCORING.scoreAtMaxDistance
  const within = km <= max
  const score = within ? 100 - (100 - atMax) * (km / max) : atMax - atMax * ((km - max) / max)
  const label = `Distance · ${number(km)} km ${within ? 'sur' : 'pour'} ${number(max)} km max`
  return criterion('distance', score, within ? 'distance_ok' : 'distance_over', label, { distance: km, max })
}

function surface({ surface: value }, { surface_min: min }) {
  if (value == null) return ignore('surface', 'surface_missing')
  const enough = value >= min
  const zero = min * SCORING.surfaceRatioForZero
  const score = enough ? 100 : ((value - zero) / (min - zero)) * 100
  const label = `Superficie · ${value} m² pour ${min} m² min`
  return criterion('surface', score, enough ? 'surface_ok' : 'surface_small', label, { surface: value, min })
}

const EQUIPMENT_WISHES = [
  ['want_parking', 'parking', 'parking'],
  ['want_transport', 'near_transport', 'transport'],
  ['want_ac', 'air_conditioning', 'climatisation'],
  ['want_heating', 'heating', 'chauffage'],
  ['want_elevator', 'elevator', 'ascenseur'],
  ['want_garden', 'garden', 'jardin'],
]

// Souhaits du profil : équipements, ameublement et nombre de pièces
function wishesOf(listing, profile) {
  const wishes = EQUIPMENT_WISHES.filter(([preference]) => profile[preference]).map(([, column, name]) => ({
    name,
    met: Boolean(listing[column]),
  }))
  if (profile.furnished === 'oui') wishes.push({ name: 'meublé', met: listing.furnished === true })
  if (profile.furnished === 'non') wishes.push({ name: 'non meublé', met: listing.furnished === false })
  const rooms = /^S\+(\d)$/.exec(profile.rooms ?? '')?.[1]
  if (rooms && listing.rooms != null) wishes.push({ name: profile.rooms, met: listing.rooms === Number(rooms) })
  return wishes
}

function equipment(listing, profile) {
  const wishes = wishesOf(listing, profile)
  if (!wishes.length) return ignore('equipment', 'no_preference')
  const met = wishes.filter((w) => w.met).map((w) => w.name)
  const missing = wishes.filter((w) => !w.met).map((w) => w.name)
  const parts = [met.join(', '), missing.length && `manque : ${missing.join(', ')}`].filter(Boolean)
  const code = missing.length ? 'equipment_partial' : 'equipment_ok'
  return criterion('equipment', (met.length / wishes.length) * 100, code, `Équipements · ${parts.join(' ; ')}`, {
    met,
    missing,
  })
}

// Aide à la décision : un écart n'est jamais présenté comme une anomalie volontaire
function price(listing) {
  const { price: rent, estimated_price: estimate } = listing
  if (!estimate) return ignore('price', 'estimate_missing')
  // Sans équipement indiqué, le modèle estime bas : comparer le loyer à cette estimation serait trompeur
  if (!hasEquipment(listing)) return ignore('price', 'equipment_missing')
  const gap = (rent - estimate) / estimate
  const farBelow = gap < -SCORING.atypicalGap
  const score = farBelow ? SCORING.farBelowScore : 100 - Math.max(0, gap) * SCORING.pricePenalty
  let code = 'price_consistent'
  let label = 'Prix cohérent avec l’estimation'
  if (gap > SCORING.priceTolerance) [code, label] = ['price_above', 'Prix au-dessus de l’estimation']
  else if (farBelow) [code, label] = ['price_far_below', 'Prix très inférieur à l’estimation, à vérifier']
  else if (gap <= -SCORING.priceTolerance) [code, label] = ['price_below', 'Prix inférieur à l’estimation']
  return criterion('price', score, code, label, { price: rent, estimate })
}

const levelOf = (score) =>
  score >= SCORING.goodFrom ? 'good' : score >= SCORING.partialFrom ? 'partial' : 'weak'

// Moyenne pondérée par les poids du profil. Un critère sans donnée est ignoré ;
// si tous les poids utiles sont nuls, les critères comptent à égalité.
export function compatibility(listing, profile, km) {
  const results = [
    budget(listing, profile),
    distance(listing, profile, km),
    surface(listing, profile),
    equipment(listing, profile),
    price(listing),
  ]
  const rated = results
    .filter((r) => !r.ignored)
    .map((r) => ({ ...r, score: clamp(r.score), weight: profile[`w_${r.key}`] ?? 0 }))
  const useWeights = rated.some((r) => r.weight > 0)
  const weightOf = (r) => (useWeights ? r.weight : 1)
  const total = rated.reduce((sum, r) => sum + weightOf(r), 0)
  const score = Math.round(rated.reduce((sum, r) => sum + r.score * weightOf(r), 0) / total)

  return {
    score,
    details: rated.map((r) => ({ ...r, score: Math.round(r.score), level: levelOf(r.score) })),
    ignored: results.filter((r) => r.ignored).map(({ key, ignored }) => ({ key, reason: ignored })),
  }
}
