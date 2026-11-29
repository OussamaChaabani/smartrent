// Paramètres de la recherche (adresse). Tout paramètre inconnu est refusé.
import { z } from 'zod'
import { EQUIPMENT_COLUMNS } from '../constants/listing.js'
import { FURNISHED_PREFERENCES } from '../constants/profile.js'
import { SEARCH_REGIONS } from '../constants/regions.js'
import { SORT_KEYS } from '../domain/listing.js'

// Un paramètre vide est refusé au lieu d'être lu comme zéro
const numeric = (schema) => z.preprocess((v) => (typeof v === 'string' && v.trim() ? Number(v) : v), schema)
const integer = (min, max) => numeric(z.number().int().min(min).max(max))
const flag = z.enum(['true', 'false']).transform((v) => v === 'true')

export const searchSchema = z.strictObject({
  region: z.enum(SEARCH_REGIONS).optional(),
  price_max: integer(1, 100000).optional(),
  distance_max_km: numeric(z.number().min(0.1).max(1000)).optional(),
  surface_min: integer(0, 10000).optional(),
  bedrooms: integer(1, 3).optional(),
  furnished: z.enum(FURNISHED_PREFERENCES).optional(),
  ...Object.fromEntries(EQUIPMENT_COLUMNS.map((column) => [column, flag.optional()])),
  sort: z.enum(SORT_KEYS).default('score'),
  page: integer(1, 1000).default(1),
  limit: integer(1, 50).default(20),
})

export const idSchema = z.uuid()
