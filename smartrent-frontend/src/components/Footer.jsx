import { t } from '../i18n'

export default function Footer() {
  return (
    <footer className="ui-footer">
      <span>{t('footer.tagline')}</span>
      <span>{t('footer.project')}</span>
    </footer>
  )
}
