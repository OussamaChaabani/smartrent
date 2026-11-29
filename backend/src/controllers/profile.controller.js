export function createProfileController(service) {
  return {
    async get(req, res) {
      res.json({ profile: await service.get(req.auth) })
    },

    async update(req, res) {
      res.json({ profile: await service.update(req.auth, req.validatedBody) })
    },
  }
}
