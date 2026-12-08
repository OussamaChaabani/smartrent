// Estimation du loyer : préparation de la demande au service IA et des colonnes à enregistrer

// Champs dont dépend l'estimation : si l'un change, elle est à refaire
export const ESTIMATE_FIELDS = [
  'price', 'property_type', 'region', 'district', 'surface', 'rooms', 'bedrooms', 'floor',
  'furnished', 'parking', 'air_conditioning', 'heating', 'elevator', 'garden', 'near_transport', 'lat', 'lng',
]

// Équipements qui entrent dans le modèle (le même signal que côté service IA)
export const MODEL_EQUIPMENTS = ['furnished', 'parking', 'air_conditioning', 'heating', 'elevator']

// Aucun équipement coché : le modèle les compte comme « non indiqués », l'estimation est alors basse
export const hasEquipment = (listing) => MODEL_EQUIPMENTS.some((column) => Boolean(listing[column]))

const INPUT_FIELDS = ['property_type', 'region', 'district', 'surface', 'rooms', 'floor', ...MODEL_EQUIPMENTS, 'price']

export function toAiInput(listing) {
  return Object.fromEntries(INPUT_FIELDS.filter((f) => listing[f] !== null && listing[f] !== undefined).map((f) => [f, listing[f]]))
}

// Statut d'une estimation calculée ; le second signale un quartier saisi mais peu représenté (rangé dans « Autre »)
export const OK_STATUS = 'ok'
export const RARE_DISTRICT_STATUS = 'ok_quartier_peu_represente'
export const isComputed = (status) => status === OK_STATUS || status === RARE_DISTRICT_STATUS

export const ESTIMATE_COLUMNS = ['estimated_price', 'estimate_low', 'estimate_high', 'price_gap_pct', 'price_flag', 'estimate_status', 'estimated_at']

// Colonnes à enregistrer pour une réponse du service IA
export function toColumns(result, now = new Date()) {
  const empty = Object.fromEntries(ESTIMATE_COLUMNS.map((c) => [c, null]))
  const estimatedAt = now.toISOString()
  if (!result.available) {
    return { ...empty, estimate_status: result.reason ?? 'indisponible', estimated_at: estimatedAt }
  }
  return {
    estimated_price: Math.round(result.estimated_price),
    estimate_low: Math.round(result.range_low),
    estimate_high: Math.round(result.range_high),
    price_gap_pct: result.price_gap_pct ?? null,
    price_flag: result.price_flag ?? null,
    estimate_status: result.district_known === false ? RARE_DISTRICT_STATUS : OK_STATUS,
    estimated_at: estimatedAt,
  }
}
