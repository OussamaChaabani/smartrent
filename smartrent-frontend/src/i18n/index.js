// Traduction de l'interface (français par défaut, anglais, arabe).
// Quand la langue change, l'arbre des pages est recréé (voir App.jsx) : le code peut donc appeler t()
// directement pendant l'affichage, y compris hors des composants.
import i18n from 'i18next'
import { useSyncExternalStore } from 'react'
import ar from './locales/ar.json'
import en from './locales/en.json'
import fr from './locales/fr.json'

export const LANGUAGES = ['fr', 'en', 'ar']
export const DEFAULT_LANGUAGE = 'fr'
const STORAGE_KEY = 'smartrent.lang'
const DIRECTIONS = { fr: 'ltr', en: 'ltr', ar: 'rtl' }
// L'arabe garde les chiffres occidentaux (prix, distances), comme l'usage courant en Tunisie
const LOCALES = { fr: 'fr-FR', en: 'en-US', ar: 'ar-u-nu-latn' }

function storedLanguage() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return LANGUAGES.includes(value) ? value : null
  } catch {
    return null
  }
}

function applyToDocument(lang) {
  if (typeof document === 'undefined') return
  document.documentElement.lang = lang
  document.documentElement.dir = DIRECTIONS[lang]
}

i18n.init({
  resources: { fr: { translation: fr }, en: { translation: en }, ar: { translation: ar } },
  lng: storedLanguage() ?? DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
  returnNull: false,
  initImmediate: false,
})
applyToDocument(i18n.language)

export const t = (key, options) => i18n.t(key, options)
export const currentLanguage = () => i18n.language
export const currentLocale = () => LOCALES[i18n.language] ?? LOCALES[DEFAULT_LANGUAGE]
export const isRtl = () => DIRECTIONS[i18n.language] === 'rtl'

// Isole un texte d'une autre direction (nom d'annonce latin dans une phrase arabe) pour que
// l'ordre des mots et la ponctuation restent justes ; sans effet en français et en anglais
export const isolate = (text) => (isRtl() && text ? `\u2068${text}\u2069` : text)
// Valeurs numériques avec signe ou « % » : toujours lues de gauche à droite
export const ltr = (text) => (isRtl() ? `\u2066${text}\u2069` : text)

export function setLanguage(lang) {
  if (!LANGUAGES.includes(lang)) return Promise.resolve()
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // Stockage indisponible : la langue vaut pour cette visite seulement
  }
  applyToDocument(lang)
  return i18n.changeLanguage(lang)
}

// Langue courante ; le composant se met à jour quand elle change
export function useLanguage() {
  return useSyncExternalStore(
    (notify) => {
      i18n.on('languageChanged', notify)
      return () => i18n.off('languageChanged', notify)
    },
    () => i18n.language,
  )
}

export default i18n
