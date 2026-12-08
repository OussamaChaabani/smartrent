// Chiffres du tableau de bord
import { DASHBOARD } from '../config/dashboard.js'

const average = (values) => Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)

// Loyer moyen par quartier, du moins cher au plus cher. Un même nom de quartier dans deux gouvernorats
// donne deux lignes (le gouvernorat est ajouté au nom) ; une colocation, au prix par chambre, n'est pas
// comparable à un logement entier et n'entre pas dans la moyenne.
export function rentsByDistrict(listings) {
  const places = new Map()
  for (const { district, region, price, property_type: type } of listings) {
    if (!district || type === 'colocation') continue
    const key = `${region ?? ''}|${district}`
    const place = places.get(key) ?? { district, region, prices: [] }
    place.prices.push(price)
    places.set(key, place)
  }
  const regionsOf = new Map()
  for (const { district, region } of places.values()) regionsOf.set(district, (regionsOf.get(district) ?? 0) + (region ? 1 : 0))
  return [...places.values()]
    .map(({ district, region, prices }) => ({
      district: regionsOf.get(district) > 1 ? `${district} (${region})` : district,
      average: average(prices),
      count: prices.length,
    }))
    .sort((a, b) => b.count - a.count || a.district.localeCompare(b.district, 'fr'))
    .slice(0, DASHBOARD.districtsShown)
    .sort((a, b) => a.average - b.average)
}

// Budget face aux favoris ; valeurs nulles sans favori
export function budgetSummary(budgetMax, favorites) {
  if (!favorites.length) {
    return { favorites_average_rent: null, favorites_average_total: null, margin: null }
  }
  const total = average(favorites.map((l) => l.total_cost))
  return {
    favorites_average_rent: average(favorites.map((l) => l.price)),
    favorites_average_total: total,
    margin: budgetMax - total,
  }
}

const nameOf = (listing) => (listing ? [listing.title, listing.district].filter(Boolean).join(' · ') : null)

// Des consultations qui se suivent pour la même annonce ne font qu'un événement,
// daté de la plus récente
function groupViews(events) {
  const grouped = []
  for (const event of events) {
    const previous = grouped.at(-1)
    if (event.type === 'view' && previous?.type === 'view' && previous.listing_id === event.listing_id) {
      previous.count += 1
    } else {
      grouped.push(event.type === 'view' ? { ...event, count: 1 } : event)
    }
  }
  return grouped.map((e) => (e.count > 1 ? { ...e, label: `${e.label} (${e.count} fois)` } : e))
}

// Derniers événements, du plus récent au plus ancien
export function recentActivity({ favorites, comparisons, views, profile, listingsById }) {
  const about = (type, date, listingId, label) => {
    const name = nameOf(listingsById.get(listingId))
    // Une annonce retirée depuis n'est plus mentionnée
    return name ? [{ type, date, listing_id: listingId, label: label(name) }] : []
  }
  const events = [
    ...favorites.flatMap((f) =>
      about('favorite', f.created_at, f.listing_id, (name) => `Vous avez ajouté « ${name} » aux favoris`),
    ),
    ...views.flatMap((v) => about('view', v.viewed_at, v.listing_id, (name) => `Vous avez consulté « ${name} »`)),
    ...comparisons.map((c) => ({
      type: 'comparison',
      date: c.created_at,
      label: `Comparaison de ${c.listing_ids.length} logements enregistrée`,
    })),
  ]
  // Le profil n'apparaît que s'il a été modifié après sa création
  if (profile.updated_at && profile.updated_at !== profile.created_at) {
    events.push({ type: 'profile', date: profile.updated_at, label: 'Profil de recherche mis à jour' })
  }
  const sorted = events.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  return groupViews(sorted).slice(0, DASHBOARD.activityShown)
}
