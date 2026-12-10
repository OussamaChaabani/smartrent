// Annonces de la personne connectée
import { HttpError } from '../lib/errors.js'
import { listingNotFound } from './listing.service.js'

// Une photo doit être dans le dossier de la personne connectée
function checkPhotos(auth, photos) {
  if (photos?.some((path) => !path.startsWith(`${auth.userId}/`))) {
    throw new HttpError(400, 'invalid_request', 'Certaines valeurs sont invalides.', [
      { field: 'photos', code: 'photo_not_own', params: {} },
    ])
  }
}

const present = ({ owner_id: ownerId, ...listing }) => listing

// Une annonce en ligne doit pouvoir être classée : sa surface est obligatoire
function checkPublishable(listing) {
  if (listing.status === 'active' && listing.surface == null) {
    throw new HttpError(400, 'invalid_request', 'Certaines valeurs sont invalides.', [
      { field: 'surface', code: 'surface_required', params: {} },
    ])
  }
}

// « Pièces » sert aussi de nombre de chambres quand celui-ci n'est pas précisé
const withBedrooms = (values) =>
  values.bedrooms === undefined && values.rooms !== undefined ? { ...values, bedrooms: values.rooms } : values

export function createOwnListingService({ listings, profiles, estimator = null }) {
  // 404 si l'annonce n'est pas visible, 403 si elle appartient à quelqu'un d'autre
  async function owned(auth, id) {
    const listing = await listings.findById(auth, id)
    if (!listing) throw listingNotFound()
    if (listing.owner_id !== auth.userId) {
      throw new HttpError(403, 'not_owner', 'Cette annonce ne vous appartient pas.')
    }
    return listing
  }

  // L'estimation ne bloque jamais l'enregistrement : en cas d'échec l'annonce reste sans estimation
  async function withEstimate(listing, changes) {
    if (!estimator || !estimator.needsRefresh(listing, changes)) return listing
    try {
      return { ...listing, ...(await estimator.refresh(listing)) }
    } catch (error) {
      console.warn(`Estimation impossible (annonce ${listing.id}) : ${error.message}`)
      return listing
    }
  }

  // Les fichiers retirés d'une annonce sont supprimés ; un échec ne bloque jamais la réponse
  async function dropFiles(auth, paths) {
    if (!paths?.length) return
    try {
      await listings.removePhotos(auth, paths)
    } catch (error) {
      console.warn(`Photos non supprimées : ${error.message}`)
    }
  }

  return {
    async list(auth) {
      const [rows, counts] = await Promise.all([
        listings.findByOwner(auth),
        // Sans phase3c.sql, la liste reste disponible sans les consultations
        listings.viewCounts(auth).catch(() => null),
      ])
      const views = counts && new Map(counts.map((c) => [c.listing_id, Number(c.views)]))
      return {
        listings: rows.map((row) => ({ ...present(row), views: views ? (views.get(row.id) ?? 0) : null })),
      }
    },

    async create(auth, values) {
      checkPublishable(values)
      checkPhotos(auth, values.photos)
      // L'annonce est liée au profil : il est créé s'il manque
      await profiles.get(auth)
      return { listing: present(await withEstimate(await listings.insert(auth, withBedrooms(values)))) }
    },

    async update(auth, id, changes) {
      const current = await owned(auth, id)
      checkPublishable({ ...current, ...changes })
      checkPhotos(auth, changes.photos)
      const updated = await listings.update(auth, id, withBedrooms(changes))
      if (!updated) throw listingNotFound()
      if (changes.photos) await dropFiles(auth, (current.photos ?? []).filter((path) => !changes.photos.includes(path)))
      return { listing: present(await withEstimate(updated, changes)) }
    },

    async remove(auth, id) {
      const current = await owned(auth, id)
      await listings.remove(auth, id)
      await dropFiles(auth, current.photos)
    },
  }
}
