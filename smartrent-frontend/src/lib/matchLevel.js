// Niveau d'adéquation affiché sur une carte (le score vient du backend ; seuils d'affichage seulement)
export const matchLevel = (score) => (score >= 80 ? 'high' : score >= 50 ? 'mid' : 'low')
