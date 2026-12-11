// Écart (en %) à partir duquel un loyer encore « normal » est signalé « un peu cher »
export const SLIGHTLY_HIGH_GAP = 15

// Drapeau affiché sur les badges : le drapeau de l'API, ou « slight » pour un écart modéré
export function displayFlag(flag, gap) {
  if (flag === 'ok' && gap != null && Number(gap) >= SLIGHTLY_HIGH_GAP) return 'slight'
  return flag
}
