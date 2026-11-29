import { listingId } from './listingId.js'

export function createFavoriteController(service) {
  return {
    async list(req, res) {
      res.json(await service.list(req.auth))
    },

    async add(req, res) {
      await service.add(req.auth, listingId(req))
      res.status(204).end()
    },

    async remove(req, res) {
      await service.remove(req.auth, listingId(req))
      res.status(204).end()
    },
  }
}
