import { listingId } from './listingId.js'

export function createListingController(search, own, comparison) {
  return {
    async search(req, res) {
      res.json(await search.search(req.auth, req.validatedQuery))
    },

    async compare(req, res) {
      res.json(await comparison.compare(req.auth, req.validatedQuery.ids))
    },

    async detail(req, res) {
      res.json(await search.detail(req.auth, listingId(req)))
    },

    async create(req, res) {
      res.status(201).json(await own.create(req.auth, req.validatedBody))
    },

    async update(req, res) {
      res.json(await own.update(req.auth, listingId(req), req.validatedBody))
    },

    async remove(req, res) {
      await own.remove(req.auth, listingId(req))
      res.status(204).end()
    },

    async mine(req, res) {
      res.json(await own.list(req.auth))
    },
  }
}
