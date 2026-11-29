// DONNÉES FICTIVES : toutes les valeurs seront calculées par le backend.
export const DASHBOARD = {
  budget_max: 600,
  stats: { views: 24, favorites: 3, comparisons: 2, recommendations: 12 },
  rents_by_district: [
    { district: 'Manouba', average: 430 },
    { district: 'Le Bardo', average: 485 },
    { district: 'Ennasr', average: 570 },
    { district: 'Ariana Ville', average: 610 },
    { district: 'La Soukra', average: 880 },
  ],
  budget: { favorites_average_rent: 497, favorites_average_total: 572, margin: 28 },
  recommended_ids: ['a', 'b', 'c'],
  activity: [
    'Vous avez ajouté « S+1 · Manouba » aux favoris',
    'Comparaison de 3 logements enregistrée',
    'Profil de recherche mis à jour',
  ],
}
