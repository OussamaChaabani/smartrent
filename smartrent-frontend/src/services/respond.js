import { devState } from '../lib/devState'

// Réponse d'un service encore fictif
export function respond(data, emptyData) {
  const state = devState()
  if (state === 'chargement') return new Promise(() => {})
  if (state === 'erreur') return Promise.reject(new Error('Erreur simulée (?etat=erreur)'))
  return Promise.resolve(state === 'vide' ? emptyData : data)
}
