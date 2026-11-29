import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  EQUIPMENTS, FURNISHED_PREFERENCES, LISTING_STATUSES, PRICE_FLAGS, PROFILE_DEFAULTS,
  PROPERTY_TYPES, REGIONS, SCORE_WEIGHTS, USER_STATUSES,
} from './options'

const schema = readFileSync(new URL('../../../supabase/schema.sql', import.meta.url), 'utf8')

function tableSql(name) {
  const match = schema.match(new RegExp(`create table if not exists public\\.${name} \\(([\\s\\S]*?)\\n\\);`))
  if (!match) throw new Error(`Table introuvable : ${name}`)
  return match[1]
}

// Valeurs autorisées par une contrainte « check (colonne in (...)) »
function allowed(table, column) {
  const match = tableSql(table).match(new RegExp(`check \\(${column} in \\(([^)]*)\\)\\)`))
  if (!match) throw new Error(`Contrainte introuvable : ${table}.${column}`)
  return [...match[1].matchAll(/'([^']*)'/g)].map((m) => m[1]).sort()
}

const values = (options) => options.map((o) => o.value).sort()
const hasColumn = (table, column) => new RegExp(`^\\s*${column}\\s`, 'm').test(tableSql(table))

describe('listes centralisées et schéma Supabase', () => {
  it.each([
    ['profiles', 'status', USER_STATUSES],
    ['profiles', 'furnished', FURNISHED_PREFERENCES],
    ['listings', 'property_type', PROPERTY_TYPES],
    ['listings', 'status', LISTING_STATUSES],
    ['listings', 'price_flag', PRICE_FLAGS],
  ])('%s.%s accepte exactement les mêmes valeurs', (table, column, options) => {
    expect(values(options)).toEqual(allowed(table, column))
  })

  it('les équipements correspondent à des colonnes existantes', () => {
    for (const { column, preference } of EQUIPMENTS) {
      expect(hasColumn('listings', column), column).toBe(true)
      expect(hasColumn('profiles', preference), preference).toBe(true)
    }
  })

  it('les poids du score ont les mêmes valeurs par défaut', () => {
    for (const { column, defaultValue } of SCORE_WEIGHTS) {
      expect(tableSql('profiles')).toMatch(new RegExp(`${column}\\s+smallint not null default ${defaultValue}\\b`))
    }
  })

  it('les valeurs par défaut du profil correspondent à la base', () => {
    for (const [column, value] of Object.entries(PROFILE_DEFAULTS)) {
      const literal = typeof value === 'number' ? value : `'${value}'`
      expect(tableSql('profiles'), column).toMatch(new RegExp(`^\\s*${column}\\s.*default ${literal}(?!\\w)`, 'm'))
    }
  })

  it('les régions couvrent les annonces de test', () => {
    const seeded = [...schema.matchAll(/^\s*\('[^\n]*?','(?:appartement|studio|maison|colocation)','([^']+)'/gm)].map((m) => m[1])
    expect(seeded).toHaveLength(16)
    expect(values(REGIONS)).toEqual(expect.arrayContaining([...new Set(seeded)]))
    expect(new Set(values(REGIONS)).size).toBe(24)
  })
})
