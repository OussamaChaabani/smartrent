import { HttpError } from '../lib/errors.js'
import { idSchema } from '../schemas/listing.schema.js'

export function createListingController(service) {
  return {
    async search(req, res) {
      res.json(await service.search(req.auth, req.validatedQuery))
    },

    async detail(req, res) {
      const id = idSchema.safeParse(req.params.id)
      if (!id.success) throw new HttpError(404, 'listing_not_found', 'Annonce introuvable.')
      res.json(await service.detail(req.auth, id.data))
    },
  }
}
