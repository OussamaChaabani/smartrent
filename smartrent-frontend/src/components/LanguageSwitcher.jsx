import { LANGUAGES, currentLanguage, setLanguage, t } from '../i18n'
import './LanguageSwitcher.css'

// Noms écrits dans leur propre langue : on les reconnaît même sans lire la langue courante
const NAMES = { fr: 'Français', en: 'English', ar: 'العربية' }

export default function LanguageSwitcher() {
  return (
    <select
      className="language-switcher"
      value={currentLanguage()}
      aria-label={t('nav.language')}
      onChange={(event) => setLanguage(event.target.value)}
    >
      {LANGUAGES.map((lang) => <option key={lang} value={lang} lang={lang}>{NAMES[lang]}</option>)}
    </select>
  )
}
