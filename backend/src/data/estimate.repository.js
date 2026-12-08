// Écriture des estimations : réservée au serveur (clé secrète), les propriétaires n'y ont pas droit
import { unwrap } from './unwrap.js'

export function createEstimateRepository(gateway) {
  const table = () => gateway.admin().from('listings')
  return {
    async save(id, columns) {
      unwrap('listings', await table().update(columns).eq('id', id))
    },
    async listAll() {
      return unwrap('listings', await table().select('*').order('created_at', { ascending: true }))
    },
  }
}
