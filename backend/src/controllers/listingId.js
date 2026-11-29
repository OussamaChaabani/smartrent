// Identifiant d'annonce pris dans l'adresse
import { uuid } from '../schemas/fields.js'
import { listingNotFound } from '../services/listing.service.js'

export function listingId(req) {
  const result = uuid.safeParse(req.params.id)
  if (!result.success) throw listingNotFound()
  return result.data
}
