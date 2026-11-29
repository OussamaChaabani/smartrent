import { DASHBOARD } from '../data/dashboard'
import { LISTINGS } from '../data/listings'
import { respond } from './respond'

export function getDashboard() {
  const { recommended_ids, ...dashboard } = DASHBOARD
  const recommendations = recommended_ids.map((id) => LISTINGS.find((l) => l.id === id)).filter(Boolean)
  // null : aucune activité à résumer
  return respond({ ...dashboard, recommendations }, null)
}
