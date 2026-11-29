// En développement seulement, le paramètre d'URL « ?etat= » permet de voir les écrans
// d'attente : chargement, erreur ou vide.
export function devState() {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search).get('etat')
}
