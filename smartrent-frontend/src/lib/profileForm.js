// Passage entre le profil de l'API et les champs du formulaire
import { ALL_TUNISIA, EQUIPMENTS, PROFILE_DEFAULTS, REGIONS, SCORE_WEIGHTS, SEARCH_REGIONS } from '../constants/options'

const PREFERENCES = EQUIPMENTS.map((e) => e.preference)
const WEIGHTS = SCORE_WEIGHTS.map((w) => w.column)
const isSearchRegion = (region) => SEARCH_REGIONS.some((r) => r.value === region)

// Seuls les champs modifiables sont repris
export function toForm(profile) {
  const value = (column) => profile[column] ?? PROFILE_DEFAULTS[column]
  return {
    full_name: profile.full_name ?? '',
    status: value('status'),
    budget_max: Number(value('budget_max')),
    workplace_name: profile.workplace_name ?? null,
    workplace_lat: profile.workplace_lat ?? null,
    workplace_lng: profile.workplace_lng ?? null,
    region: isSearchRegion(profile.region) ? profile.region : ALL_TUNISIA,
    distance_max_km: Number(value('distance_max_km')),
    surface_min: String(value('surface_min')),
    rooms: value('rooms'),
    furnished: value('furnished'),
    ...Object.fromEntries(PREFERENCES.map((column) => [column, Boolean(profile[column])])),
    ...Object.fromEntries(
      SCORE_WEIGHTS.map(({ column, defaultValue }) => [column, profile[column] ?? defaultValue]),
    ),
  }
}

// { payload } si le formulaire est valide, sinon { error }
export function toPayload(form) {
  const fullName = form.full_name.trim()
  if (!fullName) return { error: 'Indiquez votre nom complet.' }
  const surface = Number(form.surface_min)
  if (String(form.surface_min).trim() === '' || !Number.isInteger(surface) || surface < 0 || surface > 10000) {
    return { error: 'La superficie minimale doit être un nombre entier de m².' }
  }
  const numbers = Object.fromEntries(WEIGHTS.map((column) => [column, Number(form[column])]))
  return { payload: { ...form, ...numbers, full_name: fullName, surface_min: surface } }
}

const rank = { universite: 0, gouvernorat: 1, quartier: 2 }
const optionLabel = (place) => (place.type === 'gouvernorat' ? `${place.name} (chef-lieu)` : place.name)

// Lieux groupés par gouvernorat : universités, chef-lieu, puis quartiers par ordre alphabétique
export function placeGroups(places) {
  return REGIONS.map(({ value: region }) => ({
    region,
    options: places
      .filter((place) => place.region === region)
      .sort((a, b) => rank[a.type] - rank[b.type] || a.name.localeCompare(b.name, 'fr'))
      .map((place) => ({ value: place.id, label: optionLabel(place) })),
  })).filter((group) => group.options.length)
}

// Lieu de la liste correspondant au profil ; undefined pour un lieu absent de la liste
export const findPlace = (places, form) =>
  places.find(
    (p) => p.name === form.workplace_name && p.lat === form.workplace_lat && p.lng === form.workplace_lng,
  )

// Champs du formulaire pour le lieu choisi ; aucun lieu si l'identifiant est vide ou inconnu
export function placeFields(places, id) {
  const place = places.find((p) => p.id === id)
  return {
    workplace_name: place?.name ?? null,
    workplace_lat: place?.lat ?? null,
    workplace_lng: place?.lng ?? null,
  }
}
