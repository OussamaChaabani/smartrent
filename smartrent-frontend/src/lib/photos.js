// Photos d'annonce : adresse publique, réduction dans le navigateur, envoi dans le bucket Supabase
import { supabase } from './supabase'

export const BUCKET = 'listing-photos'
export const MAX_PHOTOS = 10
export const MAX_SIDE = 1600
export const MAX_BYTES = 2 * 1024 * 1024
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const photoUrl = (path) => (path ? supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : null)

// Taille après réduction : le plus grand côté vaut au plus `max`, jamais d'agrandissement
export function fitSize(width, height, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

// Vérifie le type avant de lire le fichier ; renvoie un code d'erreur ou null
export const fileProblem = (file) => (ACCEPTED_TYPES.includes(file.type) ? null : 'type')

// Réduit à MAX_SIDE et convertit en JPEG (environ 200 à 400 Ko) ; rejette si le résultat dépasse la limite
export async function shrinkImage(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw Object.assign(new Error('unreadable'), { code: 'unreadable' })
  }
  const { width, height } = fitSize(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  // Fond blanc : un PNG transparent ne devient pas noir en JPEG
  context.fillStyle = '#fff'
  context.fillRect(0, 0, width, height)
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close?.()
  for (const quality of [0.82, 0.65, 0.5]) {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (blob && blob.size <= MAX_BYTES) return blob
  }
  throw Object.assign(new Error('too_big'), { code: 'too_big' })
}

// Envoie une photo dans le dossier de la personne ; renvoie son chemin
export async function uploadPhoto(userId, file) {
  const blob = await shrinkImage(file)
  const path = `${userId}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })
  if (error) throw Object.assign(new Error(error.message), { code: 'upload' })
  return path
}
