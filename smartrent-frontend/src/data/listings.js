// DONNÉES FICTIVES, lues uniquement par src/services. À remplacer par l'API Express (phase 4).
// Les champs reprennent les colonnes de la table « listings » ; compatibility, distance_km,
// total_cost et les durées imitent ce que le backend calculera.

const criteria = (budget, distance, surface, equipment, price) => [
  { key: 'budget', ...budget },
  { key: 'distance', ...distance },
  { key: 'surface', ...surface },
  { key: 'equipment', ...equipment },
  { key: 'price', ...price },
]
const c = (label, score) => ({ label, score })

export const LISTINGS = [
  {
    id: 'a', title: 'S+1 meublé', district: 'Le Bardo', region: 'Tunis',
    price: 480, surface: 52, rooms: 1, bedrooms: 1, floor: 3,
    furnished: true, parking: false, air_conditioning: true, heating: false, elevator: true, garden: false, near_transport: true,
    description: 'Appartement lumineux au troisième étage, entièrement meublé, avec cuisine équipée et climatisation. Arrêt de métro léger et de bus à quelques minutes à pied.',
    estimated_price: 500, price_gap_pct: -4, price_flag: 'ok', transport_cost_est: 25, charges_est: 40,
    published_days_ago: 2, distance_km: 1.8, drive_minutes: 8, transit_minutes: 25, total_cost: 545,
    compatibility: {
      score: 94,
      details: criteria(
        c('Budget · 480 DT sur 600 DT', 100), c('Distance · 1,8 km sur 5 km max', 92), c('Superficie · 52 m² pour 40 m² min', 85),
        c('Équipements · meublé, climatisation, transport', 90), c('Prix cohérent avec l’estimation', 95),
      ),
    },
  },
  {
    id: 'b', title: 'S+2 meublé', district: 'Ariana Ville', region: 'Ariana',
    price: 590, surface: 78, rooms: 2, bedrooms: 2, floor: 2,
    furnished: true, parking: true, air_conditioning: false, heating: false, elevator: true, garden: false, near_transport: false,
    description: 'S+2 meublé avec parking et ascenseur, proche du centre d’Ariana.',
    estimated_price: 630, price_gap_pct: -6.3, price_flag: 'good', transport_cost_est: 60, charges_est: 55,
    published_days_ago: 5, distance_km: 4.2, drive_minutes: 14, transit_minutes: 38, total_cost: 705,
    compatibility: {
      score: 88,
      details: criteria(
        c('Budget · 590 DT sur 600 DT', 92), c('Distance · 4,2 km sur 5 km max', 74), c('Superficie · 78 m² pour 40 m² min', 100),
        c('Équipements · meublé, parking', 82), c('Prix inférieur à l’estimation', 100),
      ),
    },
  },
  {
    id: 'c', title: 'S+1 non meublé', district: 'Manouba', region: 'Manouba',
    price: 420, surface: 45, rooms: 1, bedrooms: 1, floor: 1,
    furnished: false, parking: false, air_conditioning: false, heating: false, elevator: false, garden: false, near_transport: true,
    description: 'S+1 calme à deux minutes du transport, proche de l’université.',
    estimated_price: 410, price_gap_pct: 2.4, price_flag: 'ok', transport_cost_est: 10, charges_est: 35,
    published_days_ago: 1, distance_km: 0.9, drive_minutes: 4, transit_minutes: 12, total_cost: 465,
    compatibility: {
      score: 84,
      details: criteria(
        c('Budget · 420 DT sur 600 DT', 100), c('Distance · 0,9 km sur 5 km max', 100), c('Superficie · 45 m² pour 40 m² min', 76),
        c('Équipements · transport, non meublé', 45), c('Prix cohérent avec l’estimation', 92),
      ),
    },
  },
  {
    id: 'e', title: 'Studio', district: 'Ennasr 2', region: 'Ariana',
    price: 560, surface: 38, rooms: 1, bedrooms: 1, floor: 4,
    furnished: true, parking: false, air_conditioning: true, heating: false, elevator: true, garden: false, near_transport: false,
    description: 'Studio meublé et climatisé à Ennasr 2.',
    estimated_price: 585, price_gap_pct: -4.3, price_flag: 'ok', transport_cost_est: 50, charges_est: 30,
    published_days_ago: 8, distance_km: 7.1, drive_minutes: 20, transit_minutes: 50, total_cost: 640,
    compatibility: {
      score: 72,
      details: criteria(
        c('Budget · 560 DT sur 600 DT', 90), c('Distance · 7,1 km pour 5 km max', 45), c('Superficie · 38 m² pour 40 m² min', 70),
        c('Équipements · meublé, climatisation', 75), c('Prix cohérent avec l’estimation', 94),
      ),
    },
  },
  {
    id: 'd', title: 'S+2', district: 'La Soukra', region: 'Ariana',
    price: 900, surface: 90, rooms: 2, bedrooms: 2, floor: 0,
    furnished: false, parking: true, air_conditioning: false, heating: false, elevator: false, garden: true, near_transport: false,
    description: 'S+2 en rez-de-chaussée avec jardin et parking.',
    estimated_price: 650, price_gap_pct: 38.5, price_flag: 'high', transport_cost_est: 70, charges_est: 40,
    published_days_ago: 12, distance_km: 9.5, drive_minutes: 26, transit_minutes: 65, total_cost: 1010,
    compatibility: {
      score: 61,
      details: criteria(
        c('Budget · 900 DT pour 600 DT max', 35), c('Distance · 9,5 km pour 5 km max', 30), c('Superficie · 90 m² pour 40 m² min', 100),
        c('Équipements · parking, non meublé', 60), c('Prix au-dessus de l’estimation', 40),
      ),
    },
  },
]

export const FAVORITE_IDS = ['a', 'b', 'c']

export const COMPARISON = {
  ids: ['a', 'b', 'c'],
  summary: 'Le logement de Manouba a le coût global le plus bas et se trouve à 900 m de l’université, mais il n’est pas meublé. Le S+1 du Bardo obtient la meilleure compatibilité avec votre profil. Le S+2 d’Ariana offre plus d’espace, au prix d’un transport plus élevé.',
}

export const SEARCH_CONTEXT = { place: 'Université de la Manouba', budget_max: 600, distance_max_km: 5, surface_min: 40 }

// Positions sur la carte schématique (la vraie carte arrive en phase 6)
export const MAP_PINS = {
  a: { x: 150, y: 190, color: '#0F766E' },
  c: { x: 235, y: 275, color: '#0F766E' },
  b: { x: 95, y: 360, color: '#115E59' },
  e: { x: 320, y: 440, color: '#64748B' },
  d: { x: 330, y: 70, color: '#B45309' },
}
