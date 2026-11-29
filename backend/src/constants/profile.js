// Valeurs autorisées de la table « profiles », alignées sur supabase/schema.sql
// (un test vérifie la cohérence).
export const USER_STATUSES = ['etudiant', 'travailleur', 'particulier']
export const FURNISHED_PREFERENCES = ['oui', 'non', 'peu_importe']
export const WEIGHT_COLUMNS = ['w_budget', 'w_distance', 'w_surface', 'w_equipment', 'w_price']
export const WEIGHT_RANGE = { min: 0, max: 10 }
export const PREFERENCE_COLUMNS = [
  'want_parking',
  'want_transport',
  'want_ac',
  'want_heating',
  'want_elevator',
  'want_garden',
]
