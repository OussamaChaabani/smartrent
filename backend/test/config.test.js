import { describe, expect, it } from 'vitest'
import { readConfig } from '../src/config/env.js'

const base = { SUPABASE_URL: 'https://exemple.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_exemple' }

describe('configuration', () => {
  it('applique les valeurs par défaut', () => {
    const config = readConfig(base)
    expect(config.port).toBe(3001)
    expect(config.corsOrigins).toEqual(['http://localhost:5173'])
  })

  it('nomme les variables manquantes', () => {
    expect(() => readConfig({})).toThrow(/SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY/)
  })

  it('refuse la clé secrète sans la recopier', () => {
    const env = { ...base, SUPABASE_PUBLISHABLE_KEY: 'sb_secret_valeur' }
    expect(() => readConfig(env)).toThrow(/clé secrète/)
    expect(() => readConfig(env)).not.toThrow(/sb_secret_valeur/)
  })

  it('refuse un port invalide', () => {
    expect(() => readConfig({ ...base, PORT: 'abc' })).toThrow(/PORT/)
  })
})
