export function createComparisonController(service) {
  return {
    async history(req, res) {
      res.json(await service.history(req.auth))
    },

    async save(req, res) {
      res.status(201).json(await service.save(req.auth, req.validatedBody.listing_ids))
    },
  }
}
