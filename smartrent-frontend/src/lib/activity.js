// Phrase d'un événement du dashboard : le backend renvoie son type et ses paramètres
import { isolate, t } from '../i18n'

export function activityText({ type, name, count, size }) {
  switch (type) {
    case 'favorite': return t('dashboard.act.favorite', { name: isolate(name) })
    case 'view': return count > 1 ? t('dashboard.act.viewMany', { name: isolate(name), count }) : t('dashboard.act.view', { name: isolate(name) })
    case 'comparison': return t('dashboard.act.comparison', { size })
    default: return t('dashboard.act.profile')
  }
}

// Page où mène un événement : la fiche du logement, la comparaison ou le profil
export function activityLink({ type, listing_id: listingId }) {
  if (listingId) return `/logement/${listingId}`
  return type === 'comparison' ? '/comparer' : '/profil'
}

// Résumé d'une comparaison : liste { key, name, value } renvoyée par le backend
export function summaryText(summary, { formatPrice, formatPercent, formatDistance, formatArea }) {
  const format = { lowest_total: formatPrice, best_score: formatPercent, nearest: formatDistance, largest: formatArea }
  return (summary ?? []).map(({ key, name, value }) => t(`comparer.summary.${key}`, { name: isolate(name), value: format[key](value) })).join(' ')
}
