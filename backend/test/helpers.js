// Application de test : aucune connexion à Supabase
import { createApp } from '../src/app.js'

export const USER_ID = '11111111-1111-1111-1111-111111111111'
export const TOKEN = 'jeton-valide'
export const ORIGIN = 'http://localhost:5173'

const authenticated = async (token) =>
  token === TOKEN
    ? { data: { claims: { sub: USER_ID, role: 'authenticated' } }, error: null }
    : { data: null, error: { name: 'AuthInvalidJwtError' } }

export function fakeProfiles(initial) {
  let row = initial
  const calls = []
  return {
    calls,
    async findById(auth) {
      calls.push(['findById', auth])
      return row ?? null
    },
    async save(auth, changes) {
      calls.push(['save', auth, changes])
      row = { status: 'etudiant', budget_max: 600, ...row, ...changes, id: auth.userId }
      return row
    },
  }
}

// Imite les règles RLS : annonces actives et annonces de la personne
export function fakeListings(rows = [], { counts = [], userViews = [] } = {}) {
  let store = [...rows]
  const calls = []
  const writes = []
  const visible = (auth) => store.filter((row) => row.status === 'active' || row.owner_id === auth.userId)
  return {
    calls,
    writes,
    views: [],
    async findActive(auth, filters) {
      calls.push(filters)
      return store.filter((row) => row.status === 'active')
    },
    async findById(auth, id) {
      return visible(auth).find((row) => row.id === id) ?? null
    },
    async findByIds(auth, ids) {
      return visible(auth).filter((row) => ids.includes(row.id))
    },
    async findByOwner(auth) {
      return store.filter((row) => row.owner_id === auth.userId)
    },
    async insert(auth, values) {
      writes.push(['insert', values])
      const row = { ...values, id: '99999999-9999-4999-8999-999999999999', owner_id: auth.userId }
      store.push(row)
      return row
    },
    async update(auth, id, changes) {
      writes.push(['update', id, changes])
      store = store.map((row) => (row.id === id ? { ...row, ...changes } : row))
      return store.find((row) => row.id === id) ?? null
    },
    async remove(auth, id) {
      writes.push(['remove', id])
      store = store.filter((row) => row.id !== id)
    },
    removedPhotos: [],
    async removePhotos(auth, paths) {
      this.removedPhotos.push(...paths)
    },
    async viewCounts() {
      return counts
    },
    async viewsByUser() {
      return userViews
    },
    async addView(auth, listingId) {
      this.views.push([auth.userId, listingId])
    },
  }
}

export function fakeFavorites(initial = []) {
  let rows = [...initial]
  return {
    get ids() {
      return rows.map((row) => row.listing_id)
    },
    async list() {
      return rows
    },
    async add(auth, listingId) {
      if (!rows.some((row) => row.listing_id === listingId)) {
        rows = [{ listing_id: listingId, created_at: '2026-11-29T10:00:00Z' }, ...rows]
      }
    },
    async remove(auth, listingId) {
      rows = rows.filter((row) => row.listing_id !== listingId)
    },
  }
}

export function fakeComparisons(initial = []) {
  const rows = [...initial]
  return {
    rows,
    async list(auth, limit) {
      return { comparisons: rows.slice(0, limit), total: rows.length }
    },
    async add(auth, listingIds) {
      const row = { id: 'c1', listing_ids: listingIds, created_at: '2026-11-29T11:00:00Z' }
      rows.unshift(row)
      return row
    },
  }
}

export function testApp({
  verifyClaims = authenticated,
  profiles = fakeProfiles(),
  listings = fakeListings(),
  favorites = fakeFavorites(),
  comparisons = fakeComparisons(),
  estimator = null,
  checkAi = null,
} = {}) {
  return createApp({
    verifyClaims,
    repositories: { profiles, listings, favorites, comparisons },
    corsOrigins: [ORIGIN],
    estimator,
    checkAi,
  })
}
