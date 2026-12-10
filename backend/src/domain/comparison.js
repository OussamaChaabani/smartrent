// Points forts d'une comparaison. Rien n'est mis en avant quand les valeurs sont égales.
// Le résumé est une liste { key, name, value } : le frontend écrit les phrases.
const HIGHLIGHTS = [
  {
    key: 'lowest_total',
    // Un total sans transport n'est pas comparable aux autres
    value: (l) => (l.transport_source === 'unknown' ? null : l.total_cost),
    direction: Math.min,
    figure: (l) => l.total_cost,
  },
  {
    key: 'best_score',
    value: (l) => l.compatibility.score,
    direction: Math.max,
    figure: (l) => l.compatibility.score,
  },
  {
    key: 'nearest',
    value: (l) => l.distance_km,
    direction: Math.min,
    figure: (l) => l.distance_km,
  },
  {
    key: 'largest',
    value: (l) => l.surface,
    direction: Math.max,
    figure: (l) => l.surface,
  },
]

const nameOf = (l) => [l.title, l.district].filter(Boolean).join(' · ')

export function compareListings(listings) {
  const highlights = {}
  const summary = []

  for (const { key, value, direction, figure } of HIGHLIGHTS) {
    const known = listings.filter((l) => value(l) !== null && value(l) !== undefined)
    if (known.length < 2) continue
    const best = direction(...known.map(value))
    const winners = known.filter((l) => value(l) === best)
    // Un seul gagnant, sinon pas de mise en avant
    if (winners.length !== 1) continue
    highlights[key] = winners[0].id
    summary.push({ key, name: nameOf(winners[0]), value: figure(winners[0]) })
  }

  return { highlights, summary }
}
