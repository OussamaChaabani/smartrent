// DONNÉES FICTIVES : annonces publiées par la personne connectée.
export const MY_LISTINGS = [
  { id: 'm1', title: 'S+2', district: 'Ennasr 2', price: 740, surface: 85, views: 124, status: 'active' },
  { id: 'm2', title: 'Studio', district: 'Ariana Ville', price: 430, surface: 32, views: 87, status: 'active' },
  { id: 'm3', title: 'S+1', district: 'Lac 2', price: 900, surface: 60, views: 0, status: 'draft' },
]

// Valeurs de départ du formulaire (colonnes de la table « listings »)
export const NEW_LISTING = {
  title: 'S+1 meublé proche de l’université',
  property_type: 'appartement',
  region: 'Manouba',
  district: 'Manouba centre',
  address: '',
  surface: 45,
  rooms: 1,
  floor: 2,
  price: 480,
  description: '',
  furnished: true,
  air_conditioning: true,
}

// Exemple de réponse du service IA
export const PRICE_SUGGESTION = {
  min: 440,
  max: 520,
  message: 'Votre loyer de 480 DT est dans la fourchette estimée pour un logement similaire à Manouba.',
}
