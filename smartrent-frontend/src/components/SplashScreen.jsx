import { t } from '../i18n'
import Logo from './Logo'

// Écran d'attente unique tant que la session n'est pas connue
export default function SplashScreen() {
  return (
    <div
      role="status"
      style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: 16, color: '#475569',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#0F172A' }}>
        <Logo />
      </div>
      <span>{t('state.loading')}</span>
    </div>
  )
}
