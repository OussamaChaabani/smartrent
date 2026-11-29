// Logements choisis pour la comparaison, gardés dans ce navigateur (un choix par compte)
export const MIN_COMPARED = 2
export const MAX_COMPARED = 4

const keyOf = (userId) => `smartrent.compare.${userId}`

// Le stockage peut être indisponible (navigation privée) : la sélection reste alors vide
export function readSelection(userId, storage = globalThis.localStorage) {
  try {
    const ids = JSON.parse(storage.getItem(keyOf(userId)))
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string').slice(0, MAX_COMPARED) : []
  } catch {
    return []
  }
}

export function writeSelection(userId, ids, storage = globalThis.localStorage) {
  try {
    storage.setItem(keyOf(userId), JSON.stringify(ids))
  } catch {
    // La sélection ne sera pas conservée
  }
}

// Ajoute ou retire un logement ; « full » signale qu'il n'y a plus de place
export function toggleSelection(ids, id) {
  if (ids.includes(id)) return { ids: ids.filter((other) => other !== id), full: false }
  if (ids.length >= MAX_COMPARED) return { ids, full: true }
  return { ids: [...ids, id], full: false }
}
