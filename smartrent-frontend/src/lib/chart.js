// Longueur d'une barre, en pourcentage de l'échelle (affichage uniquement)
export function barPercent(value, scale) {
  const ratio = Number(value) / Number(scale)
  if (!Number.isFinite(ratio)) return 0
  return Math.round(Math.min(1, Math.max(0, ratio)) * 1000) / 10
}
