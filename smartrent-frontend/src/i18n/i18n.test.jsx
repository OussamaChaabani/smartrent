// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { formatDistance, formatGap, formatPrice } from '../lib/format'
import { LANGUAGES, currentLanguage, isRtl, setLanguage, t, useLanguage } from './index'
import ar from './locales/ar.json'
import en from './locales/en.json'
import fr from './locales/fr.json'

// Le localStorage de jsdom n'est pas disponible avec toutes les versions de Node : petit remplaçant en mémoire
const memory = new Map()
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key) => (memory.has(key) ? memory.get(key) : null),
    setItem: (key, value) => memory.set(key, String(value)),
    clear: () => memory.clear(),
  },
})

const LOCALES = { fr, en, ar }
const PLURAL = /_(zero|one|two|few|many|other)$/
const placeholders = (text) => [...String(text).matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort().join()

// « a.b.c » → texte, pluriels compris (« key_one », « key_other »…)
function flatten(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [[`${prefix}${key}`, value]],
  )
}
const entries = Object.fromEntries(LANGUAGES.map((lang) => [lang, Object.fromEntries(flatten(LOCALES[lang]))]))
const baseKeys = (lang) => new Set(Object.keys(entries[lang]).map((key) => key.replace(PLURAL, '')))

afterEach(async () => {
  cleanup()
  await setLanguage('fr')
  localStorage.clear()
})

describe('fichiers de traduction', () => {
  it.each(['en', 'ar'])('%s a exactement les mêmes clés que le français', (lang) => {
    const reference = baseKeys('fr')
    const keys = baseKeys(lang)
    expect([...reference].filter((key) => !keys.has(key))).toEqual([])
    expect([...keys].filter((key) => !reference.has(key))).toEqual([])
  })

  it.each(LANGUAGES)('%s : aucun texte vide', (lang) => {
    const empty = Object.entries(entries[lang]).filter(([, text]) => !String(text).trim())
    expect(empty).toEqual([])
  })

  it.each(['en', 'ar'])('%s : mêmes variables {{…}} que le français', (lang) => {
    const mismatches = Object.entries(entries.fr)
      .filter(([key]) => !PLURAL.test(key) && key in entries[lang])
      .filter(([key, text]) => placeholders(text) !== placeholders(entries[lang][key]))
      .map(([key]) => key)
    expect(mismatches).toEqual([])
  })

  it('les pluriels couvrent les catégories de chaque langue', () => {
    const plurals = (lang) => {
      const groups = {}
      for (const key of Object.keys(entries[lang]).filter((k) => PLURAL.test(k))) {
        const base = key.replace(PLURAL, '')
        ;(groups[base] ??= []).push(key.match(PLURAL)[1])
      }
      return groups
    }
    for (const [base, forms] of Object.entries(plurals('fr'))) expect(forms.sort(), `fr ${base}`).toEqual(['one', 'other'])
    for (const [base, forms] of Object.entries(plurals('en'))) expect(forms.sort(), `en ${base}`).toEqual(['one', 'other'])
    // L'arabe distingue six formes ; une forme absente ferait retomber sur le français
    for (const [base, forms] of Object.entries(plurals('ar'))) {
      expect(forms.sort(), `ar ${base}`).toEqual(['few', 'many', 'one', 'other', 'two', 'zero'])
    }
    expect(Object.keys(plurals('ar')).sort()).toEqual(Object.keys(plurals('fr')).sort())
  })
})

describe('changement de langue', () => {
  it('français par défaut, sens de lecture et langue du document', async () => {
    expect(currentLanguage()).toBe('fr')
    expect(document.documentElement.lang).toBe('fr')
    expect(document.documentElement.dir).toBe('ltr')

    await setLanguage('ar')
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(isRtl()).toBe(true)

    await setLanguage('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(isRtl()).toBe(false)
  })

  it('mémorise la langue choisie et ignore une langue inconnue', async () => {
    await setLanguage('en')
    expect(localStorage.getItem('smartrent.lang')).toBe('en')
    await setLanguage('de')
    expect(currentLanguage()).toBe('en')
    expect(localStorage.getItem('smartrent.lang')).toBe('en')
  })

  it('traduit les textes et revient au français pour une clé absente', async () => {
    expect(t('nav.search')).toBe('Rechercher')
    await setLanguage('en')
    expect(t('nav.search')).toBe('Search')
    await setLanguage('ar')
    expect(t('nav.search')).toBe('بحث')
    expect(t('cle.inexistante', { defaultValue: 'repli' })).toBe('repli')
  })

  it('accorde les pluriels dans les trois langues', async () => {
    expect(t('search.count', { count: 1 })).toBe('1 logement')
    expect(t('search.count', { count: 3 })).toBe('3 logements')
    await setLanguage('en')
    expect(t('search.count', { count: 1 })).toBe('1 home')
    expect(t('search.count', { count: 3 })).toBe('3 homes')
    await setLanguage('ar')
    expect(t('search.count', { count: 2 })).toBe('مسكنان')
    expect(t('search.count', { count: 5 })).toBe('5 مساكن')
    expect(t('search.count', { count: 12 })).toBe('12 مسكنًا')
  })

  it('met à jour un composant et le sélecteur', async () => {
    function Probe() {
      useLanguage()
      return <p>{t('nav.search')}</p>
    }
    render(<><LanguageSwitcher /><Probe /></>)
    expect(screen.getByText('Rechercher')).toBeTruthy()

    await act(async () => { fireEvent.change(screen.getByRole('combobox'), { target: { value: 'ar' } }) })
    expect(screen.getByText('بحث')).toBeTruthy()
    expect(document.documentElement.dir).toBe('rtl')
    expect(screen.getByRole('combobox').value).toBe('ar')
  })
})

describe('nombres', () => {
  it('garde les chiffres occidentaux en arabe', async () => {
    await setLanguage('ar')
    expect(formatPrice(1140)).toMatch(/^1,140 /)
    expect(formatDistance(2.5)).toMatch(/^2\.5 /)
    expect(formatPrice(1140)).not.toMatch(/[٠-٩]/)
  })

  it('isole les écarts signés pour qu’ils restent lisibles de droite à gauche', async () => {
    expect(formatGap(-6)).toBe('−6 %')
    await setLanguage('ar')
    expect(formatGap(-6)).toBe('⁦−6 %⁩')
  })
})

it('toutes les langues proposées ont leur fichier', () => {
  expect(LANGUAGES.sort()).toEqual(Object.keys(LOCALES).sort())
})
