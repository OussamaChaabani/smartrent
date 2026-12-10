// Contrôle des annonces et des paramètres de recherche. Toute valeur inconnue est refusée.
import { z } from 'zod'
import { EQUIPMENT_COLUMNS, LISTING_STATUSES, PROPERTY_TYPES } from '../constants/listing.js'
import { FURNISHED_PREFERENCES } from '../constants/profile.js'
import { GOVERNORATES, SEARCH_REGIONS } from '../constants/regions.js'
import { SORT_KEYS } from '../domain/listing.js'
import { integer, optionalText, pairedCoordinates, text, uuid } from './fields.js'
import { MAX_PHOTOS, PHOTO_PATH } from '../constants/photos.js'

// Paramètres d'adresse : un paramètre vide est refusé au lieu d'être lu comme zéro
const numeric = (schema) => z.preprocess((v) => (typeof v === 'string' && v.trim() ? Number(v) : v), schema)
const queryInteger = (min, max) => numeric(integer(min, max))
const flag = z.enum(['true', 'false']).transform((v) => v === 'true')

export const searchSchema = z.strictObject({
  region: z.enum(SEARCH_REGIONS).optional(),
  price_max: queryInteger(1, 100000).optional(),
  // « show » : afficher aussi les annonces au-dessus du budget du profil (masquées par défaut)
  over_budget: z.enum(['show']).optional(),
  distance_max_km: numeric(z.number().min(0.1).max(1000)).optional(),
  surface_min: queryInteger(0, 10000).optional(),
  bedrooms: queryInteger(1, 3).optional(),
  furnished: z.enum(FURNISHED_PREFERENCES).optional(),
  ...Object.fromEntries(EQUIPMENT_COLUMNS.map((column) => [column, flag.optional()])),
  sort: z.enum(SORT_KEYS).default('score'),
  page: queryInteger(1, 1000).default(1),
  limit: queryInteger(1, 50).default(20),
})

// « ids » : 2 à 4 identifiants différents, séparés par des virgules
const comparedIds = z
  .array(uuid)
  .min(2)
  .max(4)
  .refine((ids) => new Set(ids).size === ids.length, { message: 'ids_distinct' })

export const compareQuerySchema = z.strictObject({
  ids: z.preprocess((v) => (typeof v === 'string' ? v.split(',') : v), comparedIds),
})
export const comparisonSchema = z.strictObject({ listing_ids: comparedIds })

// Colonnes qu'un propriétaire peut écrire (voir supabase/phase3.sql )
const listingFields = {
  title: text(3, 120),
  property_type: z.enum(PROPERTY_TYPES),
  region: z.enum(GOVERNORATES),
  district: optionalText(80),
  address: optionalText(200),
  price: integer(1, 100000),
  surface: integer(1, 10000).nullable(),
  rooms: integer(1, 20).nullable(),
  bedrooms: integer(0, 20).nullable(),
  floor: integer(-2, 100).nullable(),
  furnished: z.boolean(),
  ...Object.fromEntries(EQUIPMENT_COLUMNS.map((column) => [column, z.boolean()])),
  description: optionalText(3000),
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
  transport_cost_est: integer(0, 10000).nullable(),
  charges_est: integer(0, 10000).nullable(),
  // Chemins dans le bucket « listing-photos » : <id utilisateur>/<id>.jpg|png|webp (la première est la couverture)
  photos: z.array(z.string().regex(PHOTO_PATH)).max(MAX_PHOTOS).refine((list) => new Set(list).size === list.length, { message: 'photos_distinct' }),
}

const optional = z.strictObject(listingFields).partial().shape
const REQUIRED = ['title', 'region', 'price']

export const listingCreateSchema = z
  .strictObject({
    ...optional,
    ...Object.fromEntries(REQUIRED.map((key) => [key, listingFields[key]])),
    // Brouillon tant que la publication n'est pas demandée
    status: z.enum(['draft', 'active']).default('draft'),
  })
  .refine(...pairedCoordinates('lat', 'lng'))

export const listingUpdateSchema = z
  .strictObject({ ...optional, status: z.enum(LISTING_STATUSES).optional() })
  .refine((body) => Object.keys(body).length > 0, { message: 'no_change' })
  .refine(...pairedCoordinates('lat', 'lng'))
