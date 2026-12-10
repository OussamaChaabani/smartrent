// Détails d'une erreur de validation renvoyée par l'API : { field, code, params }, traduits ici
import { t } from '../i18n'

export function detailText({ field, code, params }) {
  const message = t(`validation.${code}`, { ...params, defaultValue: t('validation.generic') })
  const label = field ? t(`validation.fields.${field}`, { defaultValue: field }) : ''
  return label ? t('validation.line', { field: label, message }) : message
}

export const detailsText = (details) => (Array.isArray(details) ? details.map(detailText) : [])
