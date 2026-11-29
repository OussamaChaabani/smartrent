// Contrôle des modifications du profil. Toute colonne non listée est refusée.
import { z } from 'zod'
import {
  FURNISHED_PREFERENCES,
  PREFERENCE_COLUMNS,
  USER_STATUSES,
  WEIGHT_COLUMNS,
  WEIGHT_RANGE,
} from '../constants/profile.js'
import { SEARCH_REGIONS } from '../constants/regions.js'
import { integer, pairedCoordinates, text } from './fields.js'

const fromList = (keys, schema) => Object.fromEntries(keys.map((key) => [key, schema]))

export const profileUpdateSchema = z
  .strictObject({
    full_name: text(1, 100),
    status: z.enum(USER_STATUSES),
    budget_max: integer(1, 100000),
    workplace_name: text(1, 200).nullable(),
    workplace_lat: z.number().min(-90).max(90).nullable(),
    workplace_lng: z.number().min(-180).max(180).nullable(),
    region: z.enum(SEARCH_REGIONS),
    distance_max_km: z.number().min(0.1).max(1000),
    surface_min: integer(0, 10000),
    rooms: z.string().regex(/^(S\+[1-9]|peu_importe)$/),
    furnished: z.enum(FURNISHED_PREFERENCES),
    ...fromList(PREFERENCE_COLUMNS, z.boolean()),
    ...fromList(WEIGHT_COLUMNS, integer(WEIGHT_RANGE.min, WEIGHT_RANGE.max)),
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, { message: 'Aucune modification fournie.' })
  .refine(...pairedCoordinates('workplace_lat', 'workplace_lng'))
