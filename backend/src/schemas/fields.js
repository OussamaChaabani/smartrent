// Éléments de contrôle communs aux schémas
import { z } from 'zod'

export const integer = (min, max) => z.number().int().min(min).max(max)
export const text = (min, max) => z.string().trim().min(min).max(max)

// Texte facultatif : une chaîne vide est enregistrée comme « non renseigné »
export const optionalText = (max) =>
  z.preprocess(
    (value) => (typeof value === 'string' && !value.trim() ? null : value),
    z.string().trim().max(max).nullable(),
  )

export const uuid = z.uuid()

// Latitude et longitude vont ensemble : toutes deux remplies ou toutes deux vides
export const pairedCoordinates = (latKey, lngKey) => [
  (body) =>
    (body[latKey] === undefined) === (body[lngKey] === undefined) &&
    (body[latKey] === null) === (body[lngKey] === null),
  { message: 'La latitude et la longitude doivent être fournies ensemble.', path: [latKey] },
]
