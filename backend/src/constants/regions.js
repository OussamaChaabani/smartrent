// Les 24 gouvernorats (colonne « region » des annonces) et les choix groupés de la recherche.
// Mêmes valeurs que smartrent-frontend/src/constants/options.js (vérifié par un test).
export const GOVERNORATES = [
  'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan', 'Bizerte', 'Béja', 'Jendouba',
  'Le Kef', 'Siliana', 'Sousse', 'Monastir', 'Mahdia', 'Sfax', 'Kairouan', 'Kasserine',
  'Sidi Bouzid', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kébili',
]

export const GRAND_TUNIS = 'Grand Tunis'
export const ALL_TUNISIA = 'Toute la Tunisie'

export const SEARCH_REGIONS = [ALL_TUNISIA, GRAND_TUNIS, ...GOVERNORATES]

const GRAND_TUNIS_GOVERNORATES = ['Tunis', 'Ariana', 'Ben Arous', 'Manouba']

// Gouvernorats couverts par un choix de recherche ; null : aucune restriction
export function governoratesFor(region) {
  if (region === GRAND_TUNIS) return GRAND_TUNIS_GOVERNORATES
  return GOVERNORATES.includes(region) ? [region] : null
}
