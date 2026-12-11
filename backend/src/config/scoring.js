// Réglages du score de compatibilité (chaque critère est noté de 0 à 100)
export const SCORING = {
  // Budget : 0 quand le loyer dépasse le budget de cette proportion
  budgetOverrunForZero: 0.5,
  // Distance : note à la distance maximale ; 0 au double de cette distance
  scoreAtMaxDistance: 70,
  // Surface : 0 quand elle tombe à cette proportion de la surface minimale
  surfaceRatioForZero: 0.5,
  // Prix : points retirés par unité d'écart au-dessus de l'estimation (200 : 40 à +30 %)
  pricePenalty: 200,
  // Au-delà de cet écart, le libellé parle d'un prix différent de l'estimation
  priceTolerance: 0.05,
  // Loyer inférieur de plus de cette proportion à l'estimation : à vérifier, note réduite
  // (même seuil que le drapeau « low » du modèle de la phase 5B)
  atypicalGap: 0.35,
  farBelowScore: 70,
  // Distance ou surface notée 0 : le score global ne dépasse pas ce plafond
  hardFailCap: 40,
  // Seuils d'appréciation d'une note
  goodFrom: 80,
  partialFrom: 50,
}
