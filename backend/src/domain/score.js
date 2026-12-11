// Score de compatibilité entre un profil et un logement, avec la raison de chaque note.
// Aucun texte : « code » et « params » sont traduits par le frontend.
import { SCORING } from '../config/scoring.js'
import { hasEquipment } from './estimate.js'

const clamp = (value) => Math.max(0, Math.min(100, value))
const ignore = (key, reason) => ({ key, ignored: reason })
const criterion = (key, score, code, params) => ({ key, score, code, params })

function budget({ price }, { budget_max: max }) {
  const score = price <= max ? 100 : 100 - ((price - max) / (max * SCORING.budgetOverrunForZero)) * 100
  return criterion('budget', score, price <= max ? 'budget_ok' : 'budget_over', { price, max })
}

function distance(listing, profile, km) {
  if (km === null) return ignore('distance', 'location_missing')
  const max = Number(profile.distance_max_km)
  const atMax = SCORING.scoreAtMaxDistance
  const within = km <= max
  const score = within ? 100 - (100 - atMax) * (km / max) : atMax - atMax * ((km - max) / max)
  return criterion('distance', score, within ? 'distance_ok' : 'distance_over', { distance: km, max })
}

function surface({ surface: value }, { surface_min: min }) {
  if (value == null) return ignore('surface', 'surface_missing')
  const enough = value >= min
  const zero = min * SCORING.surfaceRatioForZero
  const score = enough ? 100 : ((value - zero) / (min - zero)) * 100
  return criterion('surface', score, enough ? 'surface_ok' : 'surface_small', { surface: value, min })
}

const EQUIPMENT_WISHES = [
  ['want_parking', 'parking', 'parking'],
  ['want_transport', 'near_transport', 'transport'],
  ['want_ac', 'air_conditioning', 'air_conditioning'],
  ['want_heating', 'heating', 'heating'],
  ['want_elevator', 'elevator', 'elevator'],
  ['want_garden', 'garden', 'garden'],
]

// Souhaits du profil : équipements, ameublement et nombre de pièces (codes traduits par le frontend ; « S+2 » reste tel quel)
function wishesOf(listing, profile) {
  const wishes = EQUIPMENT_WISHES.filter(([preference]) => profile[preference]).map(([, column, name]) => ({
    name,
    met: Boolean(listing[column]),
  }))
  if (profile.furnished === 'oui') wishes.push({ name: 'furnished', met: listing.furnished === true })
  if (profile.furnished === 'non') wishes.push({ name: 'unfurnished', met: listing.furnished === false })
  const rooms = /^S\+(\d)$/.exec(profile.rooms ?? '')?.[1]
  if (rooms && listing.rooms != null) wishes.push({ name: profile.rooms, met: listing.rooms === Number(rooms) })
  return wishes
}

function equipment(listing, profile) {
  const wishes = wishesOf(listing, profile)
  if (!wishes.length) return ignore('equipment', 'no_preference')
  const met = wishes.filter((w) => w.met).map((w) => w.name)
  const missing = wishes.filter((w) => !w.met).map((w) => w.name)
  const code = missing.length ? 'equipment_partial' : 'equipment_ok'
  return criterion('equipment', (met.length / wishes.length) * 100, code, { met, missing })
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
  if (gap > SCORING.priceTolerance) code = 'price_above'
  else if (farBelow) code = 'price_far_below'
  else if (gap <= -SCORING.priceTolerance) code = 'price_below'
  return criterion('price', score, code, { price: rent, estimate })
}

const HARD_CRITERIA = ['distance', 'surface']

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
  const average = Math.round(rated.reduce((sum, r) => sum + r.score * weightOf(r), 0) / total)

  // Distance ou surface à 0 : le logement ne convient pas, un bon prix ne rattrape pas (plafond)
  const failed = rated.filter((r) => weightOf(r) > 0 && HARD_CRITERIA.includes(r.key) && Math.round(r.score) === 0).map((r) => r.key)
  const capped = failed.length > 0 && average > SCORING.hardFailCap
  const score = capped ? SCORING.hardFailCap : average

  return {
    score,
    cap: capped ? { code: 'hard_fail', limit: SCORING.hardFailCap, params: { failed } } : null,
    details: rated.map((r) => ({ ...r, score: Math.round(r.score), level: levelOf(r.score) })),
    ignored: results.filter((r) => r.ignored).map(({ key, ignored }) => ({ key, reason: ignored })),
  }
}
