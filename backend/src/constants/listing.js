// Valeurs de la table « listings », alignées sur supabase/schema.sql (vérifiées par un test)

// Colonnes d'équipement, filtrables dans la recherche
export const EQUIPMENT_COLUMNS = [
  'parking',
  'near_transport',
  'air_conditioning',
  'heating',
  'elevator',
  'garden',
]

export const PROPERTY_TYPES = ['appartement', 'studio', 'maison', 'colocation']
export const LISTING_STATUSES = ['active', 'draft', 'archived']
