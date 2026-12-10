import { t } from '../i18n'
import { ApiError } from '../lib/apiError'
import './states.css'

export function Loader({ label = t('state.loading') }) {
  return (
    <div className="state" role="status">
      <span className="state__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorMessage({ message = t('state.loadError'), onRetry, children }) {
  return (
    <div className="state" role="alert">
      <p className="ui-alert ui-alert--error">{message}</p>
      {onRetry && <button type="button" className="ui-btn ui-btn--primary" onClick={onRetry}>{t('state.retry')}</button>}
      {children}
    </div>
  )
}

export function EmptyState({ title, text, children }) {
  return (
    <div className="state">
      <h2 className="state__title">{title}</h2>
      {text && <p className="ui-text">{text}</p>}
      {children}
    </div>
  )
}

// Affiche l'état correspondant au résultat de useAsync, puis le contenu
export function AsyncContent({ state, isEmpty, empty, children }) {
  if (state.loading) return <Loader />
  if (state.error) {
    // Les messages de l'API sont rédigés pour être affichés
    const message = state.error instanceof ApiError ? state.error.message : undefined
    return <ErrorMessage message={message} onRetry={state.retry} />
  }
  if (isEmpty?.(state.data)) return empty
  return children(state.data)
}
