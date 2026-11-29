// Points forts d'une comparaison. Rien n'est mis en avant quand les valeurs sont égales.
const HIGHLIGHTS = [
  {
    key: 'lowest_total',
    // Un total sans transport n'est pas comparable aux autres
    value: (l) => (l.transport_source === 'unknown' ? null : l.total_cost),
    direction: Math.min,
    sentence: (name, l) => `« ${name} » a le coût mensuel global le plus bas (${l.total_cost} DT).`,
  },
  {
    key: 'best_score',
    value: (l) => l.compatibility.score,
    direction: Math.max,
    sentence: (name, l) => `« ${name} » correspond le mieux à votre profil (${l.compatibility.score} %).`,
  },
  {
    key: 'nearest',
    value: (l) => l.distance_km,
    direction: Math.min,
    sentence: (name, l) =>
      `« ${name} » est le plus proche de votre lieu (${String(l.distance_km).replace('.', ',')} km).`,
  },
  {
    key: 'largest',
    value: (l) => l.surface,
    direction: Math.max,
    sentence: (name, l) => `« ${name} » offre la plus grande surface (${l.surface} m²).`,
  },
]

const nameOf = (l) => [l.title, l.district].filter(Boolean).join(' · ')

export function compareListings(listings) {
  const highlights = {}
  const sentences = []

  for (const { key, value, direction, sentence } of HIGHLIGHTS) {
    const known = listings.filter((l) => value(l) !== null && value(l) !== undefined)
    if (known.length < 2) continue
    const best = direction(...known.map(value))
    const winners = known.filter((l) => value(l) === best)
    // Un seul gagnant, sinon pas de mise en avant
    if (winners.length !== 1) continue
    highlights[key] = winners[0].id
    sentences.push(sentence(nameOf(winners[0]), winners[0]))
  }

  return { highlights, summary: sentences.join(' ') }
}
