// En développement seulement, le paramètre d'URL « ?etat= » permet de voir les écrans
// de chargement et d'erreur.
export function devState() {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search).get('etat')
}
