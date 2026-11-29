// Passage entre une annonce de l'API et les champs du formulaire
import { EQUIPMENTS, REGIONS } from '../constants/options'

const FLAGS = ['furnished', ...EQUIPMENTS.map((e) => e.column)]
const TEXTS = ['title', 'district', 'address', 'description']
const NUMBERS = ['price', 'surface', 'rooms', 'floor', 'charges_est']

const isRegion = (region) => REGIONS.some((r) => r.value === region)

// Nouvelle annonce : la région du profil n'est proposée que si c'est un gouvernorat
export const emptyForm = (region) => ({
  ...Object.fromEntries([...TEXTS, ...NUMBERS].map((column) => [column, ''])),
  ...Object.fromEntries(FLAGS.map((column) => [column, false])),
  property_type: 'appartement',
  region: isRegion(region) ? region : '',
})

export const formOf = (listing) => ({
  ...Object.fromEntries([...TEXTS, ...NUMBERS].map((column) => [column, String(listing[column] ?? '')])),
  ...Object.fromEntries(FLAGS.map((column) => [column, Boolean(listing[column])])),
  property_type: listing.property_type,
  region: listing.region,
})

const RULES = {
  price: { min: 1, max: 100000, message: 'Le loyer doit être un montant entier en dinars.' },
  surface: { min: 1, max: 10000, message: 'La superficie doit être un nombre entier de m².' },
  rooms: { min: 1, max: 20, message: 'Le nombre de pièces est invalide.' },
  floor: { min: -2, max: 100, message: 'L’étage doit être un nombre entier (0 pour le rez-de-chaussée).' },
  charges_est: { min: 0, max: 10000, message: 'Les charges doivent être un montant entier en dinars.' },
}

// Valeurs prêtes pour l'API, ou { error }
function read(form) {
  const values = { property_type: form.property_type, region: form.region }
  for (const column of FLAGS) values[column] = form[column]
  for (const column of TEXTS) values[column] = form[column].trim() || null

  if (!values.title || values.title.length < 3) return { error: 'Le titre doit contenir au moins 3 caractères.' }
  if (!isRegion(values.region)) return { error: 'Choisissez le gouvernorat du logement.' }

  for (const column of NUMBERS) {
    const text = String(form[column]).trim()
    const { min, max, message } = RULES[column]
    const number = Number(text)
    if (text && (!Number.isInteger(number) || number < min || number > max)) return { error: message }
    values[column] = text ? number : null
  }
  if (values.price === null) return { error: 'Indiquez le loyer mensuel.' }
  return { values }
}

// original : annonce modifiée (seuls les changements sont envoyés), absente pour une création.
// status : statut demandé ; absent, une annonce modifiée garde le sien.
export function toListingPayload(form, { status, original } = {}) {
  const { values, error } = read(form)
  if (error) return { error }

  if ((status ?? original?.status) === 'active' && values.surface === null) {
    return { error: 'La superficie est obligatoire pour publier une annonce.' }
  }

  if (!original) {
    // Les champs vides ne sont pas envoyés
    const filled = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== null))
    return { payload: { ...filled, status: status ?? 'draft' } }
  }

  const before = read(formOf(original)).values ?? original
  const payload = Object.fromEntries(Object.entries(values).filter(([column, value]) => value !== before[column]))
  // Des coordonnées précises ne valent plus si le logement change de quartier ou de région
  if (('district' in payload || 'region' in payload) && original.lat != null) {
    payload.lat = null
    payload.lng = null
  }
  if (status && status !== original.status) payload.status = status
  return { payload }
}
