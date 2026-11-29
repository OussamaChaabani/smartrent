// Liste fixe des lieux de référence (aucun service de géocodage externe).
// Coordonnées approximatives, suffisantes pour estimer une distance : à corriger ici au besoin.
import { GOVERNORATES } from './regions.js'

export const slugify = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const place = (type, region) => ([name, lat, lng]) => ({
  id: `${type}-${slugify(name)}`,
  name,
  type,
  region: region ?? name,
  lat,
  lng,
})

// Chefs-lieux, dans l'ordre de GOVERNORATES
const CAPITAL_COORDINATES = [
  [36.8065, 10.1815], [36.8625, 10.1956], [36.7531, 10.2189], [36.8101, 10.0956], [36.4561, 10.7376],
  [36.4029, 10.1429], [37.2744, 9.8739], [36.7256, 9.1817], [36.5011, 8.7802], [36.1742, 8.7049],
  [36.0849, 9.3708], [35.8256, 10.636], [35.7643, 10.8113], [35.5047, 11.0622], [34.7406, 10.7603],
  [35.6781, 10.0963], [35.1676, 8.8365], [35.0382, 9.4849], [33.8815, 10.0982], [33.3549, 10.5055],
  [32.9297, 10.4518], [34.425, 8.7842], [33.9197, 8.1335], [33.7044, 8.969],
]
const CAPITALS = GOVERNORATES.map((name, i) => place('gouvernorat')([name, ...CAPITAL_COORDINATES[i]]))

const universities = (region, rows) => rows.map(place('universite', region))
const UNIVERSITIES = [
  // Point de référence du projet
  ...universities('Manouba', [['Université de la Manouba', 36.811, 10.061]]),
  ...universities('Tunis', [
    ['Université de Tunis', 36.796, 10.162],
    ['Université de Tunis El Manar', 36.834, 10.148],
    ['Université Ez-Zitouna', 36.791, 10.169],
    ['Université de Carthage', 36.856, 10.325],
  ]),
  ...universities('Ariana', [
    ['INSAT – Centre Urbain Nord', 36.843, 10.197],
    ['Pôle technologique El Ghazala', 36.892, 10.187],
  ]),
  ...universities('Sousse', [['Université de Sousse', 35.836, 10.59]]),
  ...universities('Monastir', [['Université de Monastir', 35.77, 10.825]]),
  ...universities('Sfax', [['Université de Sfax', 34.736, 10.745]]),
  ...universities('Gabès', [['Université de Gabès', 33.875, 10.087]]),
  ...universities('Gafsa', [['Université de Gafsa', 34.415, 8.8]]),
  ...universities('Jendouba', [['Université de Jendouba', 36.498, 8.775]]),
  ...universities('Kairouan', [['Université de Kairouan', 35.67, 10.1]]),
]

const districts = (region, rows) => rows.map(place('quartier', region))
const DISTRICTS = [
  ...districts('Tunis', [
    ['Centre-ville de Tunis', 36.7995, 10.181], ['Le Bardo', 36.809, 10.134], ['El Menzah', 36.84, 10.18],
    ['El Manar', 36.838, 10.155], ['Lac 1', 36.835, 10.238], ['Lac 2', 36.845, 10.275],
    ['La Marsa', 36.8782, 10.3247], ['Carthage', 36.8528, 10.3233], ['La Goulette', 36.8183, 10.305],
  ]),
  ...districts('Ariana', [
    ['Ariana Ville', 36.8625, 10.1956], ['Ennasr 1', 36.86, 10.165], ['Ennasr 2', 36.857, 10.162],
    ['El Menzah 6', 36.842, 10.172], ['La Soukra', 36.88, 10.245], ['Cité Ghazela', 36.8985, 10.189],
    ['Raoued', 36.92, 10.183], ['Mnihla', 36.854, 10.123], ['Ettadhamen', 36.84, 10.1],
    ['Sidi Thabet', 36.91, 10.04],
  ]),
  ...districts('Ben Arous', [
    ['Ben Arous', 36.753, 10.23], ['Mourouj', 36.733, 10.21], ['Ezzahra', 36.7439, 10.3083],
    ['Radès', 36.7681, 10.2753], ['Mégrine', 36.7686, 10.2339], ['Hammam Lif', 36.7292, 10.3364],
    ['Mornag', 36.68, 10.29], ['Fouchana', 36.7, 10.17],
  ]),
  ...districts('Manouba', [
    ['Manouba', 36.8101, 10.0863], ['Denden', 36.814, 10.109], ['Oued Ellil', 36.835, 10.04],
    ['Douar Hicher', 36.827, 10.088],
  ]),
]

export const PLACES = [...CAPITALS, ...UNIVERSITIES, ...DISTRICTS]

const districtIndex = new Map(DISTRICTS.map((d) => [slugify(d.name), d]))

// Quartier connu portant ce nom (accents et majuscules ignorés), sinon null
export const findDistrict = (name) => (name ? (districtIndex.get(slugify(name)) ?? null) : null)
