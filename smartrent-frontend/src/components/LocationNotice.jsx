import { Link } from 'react-router-dom'
import { t } from '../i18n'
import './LocationNotice.css'

// Sans lieu dans le profil, les distances et le coût du transport ne peuvent pas être calculés
export default function LocationNotice() {
  return (
    <p className="location-notice">
      {t('locationNotice.text')}{' '}
      <Link to="/profil">{t('locationNotice.link')}</Link>
    </p>
  )
}
