// Annonces de la personne connectée
import { HttpError } from '../lib/errors.js'
import { listingNotFound } from './listing.service.js'

const present = ({ owner_id: ownerId, ...listing }) => listing

// Une annonce en ligne doit pouvoir être classée : sa surface est obligatoire
function checkPublishable(listing) {
  if (listing.status === 'active' && listing.surface == null) {
    throw new HttpError(400, 'invalid_request', 'Certaines valeurs sont invalides.', [
      { field: 'surface', message: 'La surface est obligatoire pour publier une annonce.' },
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
      // L'annonce est liée au profil : il est créé s'il manque
      await profiles.get(auth)
      return { listing: present(await withEstimate(await listings.insert(auth, withBedrooms(values)))) }
    },

    async update(auth, id, changes) {
      const current = await owned(auth, id)
      checkPublishable({ ...current, ...changes })
      const updated = await listings.update(auth, id, withBedrooms(changes))
      if (!updated) throw listingNotFound()
      return { listing: present(await withEstimate(updated, changes)) }
    },

    async remove(auth, id) {
      await owned(auth, id)
      await listings.remove(auth, id)
    },
  }
}
