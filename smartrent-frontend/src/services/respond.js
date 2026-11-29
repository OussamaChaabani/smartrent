// Réponse d'un service fictif. En développement seulement, le paramètre d'URL « ?etat= »
// permet de voir les écrans d'attente : chargement, erreur ou vide.
export function respond(data, emptyData) {
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const state = new URLSearchParams(window.location.search).get('etat')
    if (state === 'chargement') return new Promise(() => {})
    if (state === 'erreur') return Promise.reject(new Error('Erreur simulée (?etat=erreur)'))
    if (state === 'vide') return Promise.resolve(emptyData)
  }
  return Promise.resolve(data)
}
