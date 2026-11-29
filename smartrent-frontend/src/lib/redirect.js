// Page à rouvrir après la connexion. Seules les adresses internes sont acceptées :
// « //site.com » ou « /\site.com » mèneraient vers un autre site.
export function safeReturnPath(from, fallback) {
  const internal = typeof from === 'string' && /^\/(?![/\\])/.test(from)
  return internal && from !== '/' ? from : fallback
}
