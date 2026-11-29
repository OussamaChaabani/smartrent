// Coût mensuel global : loyer + transport + charges
import { DEFAULT_CHARGES, TRANSPORT } from '../config/costs.js'

export function transportCost(distance) {
  if (distance < TRANSPORT.freeUnderKm) return 0
  return Math.min(TRANSPORT.maxCost, Math.round(TRANSPORT.baseCost + TRANSPORT.costPerKm * distance))
}

// distance : null si elle est inconnue. Les « _source » disent d'où vient chaque montant.
export function monthlyCost(listing, distance) {
  let transport = listing.transport_cost_est ?? null
  let transportSource = transport === null ? 'unknown' : 'listing'
  if (distance !== null) {
    transport = transportCost(distance)
    transportSource = 'distance'
  }
  const charges = listing.charges_est ?? DEFAULT_CHARGES

  return {
    transport_cost_est: transport,
    transport_source: transportSource,
    charges_est: charges,
    charges_source: listing.charges_est == null ? 'default' : 'listing',
    // Un transport inconnu n'est pas compté ; transport_source le signale
    total_cost: listing.price + (transport ?? 0) + charges,
  }
}
