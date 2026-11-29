// Cohérence entre le backend et les fichiers SQL
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as frontend from '../../smartrent-frontend/src/constants/options.js'
import { EQUIPMENT_COLUMNS, LISTING_STATUSES, PROPERTY_TYPES } from '../src/constants/listing.js'
import { listingCreateSchema } from '../src/schemas/listing.schema.js'
import { findDistrict } from '../src/constants/places.js'
import * as profile from '../src/constants/profile.js'
import { ALL_TUNISIA, GOVERNORATES, GRAND_TUNIS, SEARCH_REGIONS, governoratesFor } from '../src/constants/regions.js'
import { profileUpdateSchema } from '../src/schemas/profile.schema.js'

const sql = (name) => readFileSync(new URL(`../../supabase/${name}`, import.meta.url), 'utf8')
const schema = sql('schema.sql')
const phase3 = sql('phase3.sql')
const table = (name) => schema.match(new RegExp(`create table if not exists public\\.${name} \\(([\\s\\S]*?)\\n\\);`))[1]
const columnsOf = (name) => [...table(name).matchAll(/^\s{2}([a-z_]+)\s+[a-z]/gm)].map((m) => m[1])
const list = (values) => values.map((v) => `'${v}'`).join(',')

describe('profil et schema.sql', () => {
  it('reprend les valeurs autorisées', () => {
    expect(schema).toContain(`status in (${list(profile.USER_STATUSES)})`)
    expect(schema).toContain(`furnished in (${list(profile.FURNISHED_PREFERENCES)})`)
    for (const column of profile.WEIGHT_COLUMNS) {
      expect(schema).toMatch(new RegExp(`check \\(${column}\\s+between 0 and 10\\)`))
    }
  })

  it('accepte toutes les colonnes modifiables, et elles seules', () => {
    const editable = columnsOf('profiles').filter((c) => !['id', 'created_at', 'updated_at'].includes(c))
    expect(Object.keys(profileUpdateSchema.shape).sort()).toEqual(editable.sort())
  })

  it('enregistre à l’inscription les mêmes statuts', () => {
    expect(phase3).toContain(`in (${profile.USER_STATUSES.map((v) => `'${v}'`).join(', ')})`)
  })
})

describe('régions et équipements partagés', () => {
  const values = (options) => options.map((o) => o.value)

  it('propose les mêmes régions que le frontend', () => {
    expect(values(frontend.REGIONS)).toEqual(GOVERNORATES)
    expect(values(frontend.SEARCH_REGIONS)).toEqual(SEARCH_REGIONS)
  })

  it('accepte les types et statuts d’annonce de la base', () => {
    expect(schema).toContain(`property_type in (${list(PROPERTY_TYPES)})`)
    expect(schema).toContain(`status in (${list(LISTING_STATUSES)})`)
  })

  it('ne laisse écrire que des colonnes autorisées par la base', () => {
    const granted = phase3
      .match(/grant insert \(([\s\S]*?)\) on public\.listings/)[1]
      .split(',')
      .map((c) => c.trim())
    for (const column of Object.keys(listingCreateSchema.shape)) expect(granted, column).toContain(column)
  })

  it('filtre sur les mêmes équipements', () => {
    expect(frontend.EQUIPMENTS.map((e) => e.column).sort()).toEqual([...EQUIPMENT_COLUMNS].sort())
  })

  it('connaît la position de tous les quartiers des annonces de test', () => {
    const districts = [...schema.matchAll(/^\s*\('[^\n]*?','(?:appartement|studio|maison|colocation)','[^']+','([^']+)'/gm)]
    expect(districts).toHaveLength(16)
    for (const [, district] of districts) expect(findDistrict(district), district).not.toBeNull()
  })
})

describe('couverture nationale', () => {
  const rows = [
    ...sql('seed_regions.sql').matchAll(
      /^\s*\('[^\n]*?','(?:appartement|studio|maison|colocation)','([^']+)','([^']+)',\d+,.*?,(\d+\.\d+),(\d+\.\d+),/gm,
    ),
  ]

  it('place chaque annonce de test dans un quartier connu de son gouvernorat', () => {
    expect(rows).toHaveLength(16)
    for (const [, region, district, lat, lng] of rows) {
      const place = findDistrict(district)
      expect(place?.region, district).toBe(region)
      expect(Math.abs(place.lat - Number(lat)), district).toBeLessThan(0.02)
      expect(Math.abs(place.lng - Number(lng)), district).toBeLessThan(0.02)
    }
  })

  it('utilise « Toute la Tunisie » comme région par défaut', () => {
    expect(table('profiles')).toContain(`default '${ALL_TUNISIA}'`)
    expect(sql('phase4.sql')).toContain(`set default '${ALL_TUNISIA}'`)
  })
})

describe('droits sur les annonces (phase3.sql)', () => {
  const granted = (action) =>
    phase3
      .match(new RegExp(`grant ${action} \\(([\\s\\S]*?)\\) on public\\.listings`))[1]
      .split(',')
      .map((c) => c.trim())
  const serverOnly = ['id', 'estimated_price', 'price_gap_pct', 'price_flag', 'source', 'source_url', 'created_at', 'updated_at']

  it('réserve au serveur l’estimation, la source et les dates', () => {
    const writable = columnsOf('listings').filter((c) => !serverOnly.includes(c))
    expect(granted('insert').sort()).toEqual(writable.sort())
  })

  it('interdit en plus de changer le propriétaire', () => {
    expect(granted('update').sort()).toEqual(granted('insert').filter((c) => c !== 'owner_id').sort())
  })
})

describe('Grand Tunis', () => {
  it('couvre les mêmes gouvernorats dans le frontend et le backend', () => {
    expect(frontend.GRAND_TUNIS_REGIONS).toEqual(governoratesFor(GRAND_TUNIS))
  })
})
