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

export function fakeListings(rows = []) {
  const calls = []
  return {
    calls,
    views: [],
    async findActive(auth, filters) {
      calls.push(filters)
      return rows
    },
    async findById(auth, id) {
      return rows.find((row) => row.id === id) ?? null
    },
    async addView(auth, listingId) {
      this.views.push([auth.userId, listingId])
    },
  }
}

export function testApp({ verifyClaims = authenticated, profiles = fakeProfiles(), listings = fakeListings() } = {}) {
  return createApp({ verifyClaims, repositories: { profiles, listings }, corsOrigins: [ORIGIN] })
}
