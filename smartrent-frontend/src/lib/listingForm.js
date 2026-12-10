// Passage entre une annonce de l'API et les champs du formulaire
import { EQUIPMENTS, REGIONS } from '../constants/options'
import { t } from '../i18n'

const FLAGS = ['furnished', ...EQUIPMENTS.map((e) => e.column)]
const TEXTS = ['title', 'district', 'address', 'description']
const NUMBERS = ['price', 'surface', 'rooms', 'floor', 'charges_est']

// Les photos forment une liste : comparées valeur par valeur
const same = (a, b) => (Array.isArray(a) ? JSON.stringify(a) === JSON.stringify(b ?? []) : a === b)

const isRegion = (region) => REGIONS.some((r) => r.value === region)

// Nouvelle annonce : la région du profil n'est proposée que si c'est un gouvernorat
export const emptyForm = (region) => ({
  ...Object.fromEntries([...TEXTS, ...NUMBERS].map((column) => [column, ''])),
  ...Object.fromEntries(FLAGS.map((column) => [column, false])),
  property_type: 'appartement',
  region: isRegion(region) ? region : '',
  photos: [],
})

export const formOf = (listing) => ({
  ...Object.fromEntries([...TEXTS, ...NUMBERS].map((column) => [column, String(listing[column] ?? '')])),
  ...Object.fromEntries(FLAGS.map((column) => [column, Boolean(listing[column])])),
  property_type: listing.property_type,
  region: listing.region,
  photos: listing.photos ?? [],
})

const RULES = {
  price: { min: 1, max: 100000, message: 'listingForm.errors.price' },
  surface: { min: 1, max: 10000, message: 'listingForm.errors.surface' },
  rooms: { min: 1, max: 20, message: 'listingForm.errors.rooms' },
  floor: { min: -2, max: 100, message: 'listingForm.errors.floor' },
  charges_est: { min: 0, max: 10000, message: 'listingForm.errors.charges_est' },
}

// Valeurs prêtes pour l'API, ou { error }
function read(form) {
  const values = { property_type: form.property_type, region: form.region, photos: form.photos }
  for (const column of FLAGS) values[column] = form[column]
  for (const column of TEXTS) values[column] = form[column].trim() || null

  if (!values.title || values.title.length < 3) return { error: t('listingForm.errors.title') }
  if (!isRegion(values.region)) return { error: t('listingForm.errors.region') }

  for (const column of NUMBERS) {
    const text = String(form[column]).trim()
    const { min, max, message } = RULES[column]
    const number = Number(text)
    if (text && (!Number.isInteger(number) || number < min || number > max)) return { error: t(message) }
    values[column] = text ? number : null
  }
  if (values.price === null) return { error: t('listingForm.errors.priceMissing') }
  return { values }
}

// original : annonce modifiée (seuls les changements sont envoyés), absente pour une création.
// status : statut demandé ; absent, une annonce modifiée garde le sien.
export function toListingPayload(form, { status, original } = {}) {
  const { values, error } = read(form)
  if (error) return { error }

  if ((status ?? original?.status) === 'active' && values.surface === null) {
    return { error: t('validation.surface_required') }
  }

  if (!original) {
    // Les champs vides ne sont pas envoyés
    const filled = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== null && value?.length !== 0))
    return { payload: { ...filled, status: status ?? 'draft' } }
  }

  const before = read(formOf(original)).values ?? original
  const payload = Object.fromEntries(Object.entries(values).filter(([column, value]) => !same(value, before[column])))
  // Des coordonnées précises ne valent plus si le logement change de quartier ou de région
  if (('district' in payload || 'region' in payload) && original.lat != null) {
    payload.lat = null
    payload.lng = null
  }
  if (status && status !== original.status) payload.status = status
  return { payload }
}
