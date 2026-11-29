export function createDashboardController(service) {
  return {
    async get(req, res) {
      res.json(await service.get(req.auth))
    },
  }
}
