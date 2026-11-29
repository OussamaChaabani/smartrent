// Hypothèses du coût mensuel global, en dinars (DT). À ajuster ici.
export const TRANSPORT = {
  freeUnderKm: 0.5, // à pied : aucun frais en dessous de cette distance
  baseCost: 10, // part fixe mensuelle
  costPerKm: 7, // par kilomètre à vol d'oiseau et par mois
  maxCost: 120, // plafond mensuel
}

// Utilisées quand l'annonce n'indique pas ses charges
export const DEFAULT_CHARGES = 40
