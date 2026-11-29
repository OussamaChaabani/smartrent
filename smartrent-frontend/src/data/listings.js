// Données d'exemple (à remplacer par l'API Express / Supabase).
export const LISTINGS = [
  { id: 'a', title: 'S+1 meublé', place: 'Le Bardo', facts: '52 m² · 1 chambre', score: 94, price: 480, est: 500, total: 545, km: 1.8, furn: 'Meublé', extra: 'Climatisation · transport', badge: 'Prix cohérent', k: 'ok' },
  { id: 'b', title: 'S+2 meublé', place: 'Ariana Ville', facts: '78 m² · 2 chambres', score: 88, price: 590, est: 630, total: 705, km: 4.2, furn: 'Meublé', extra: 'Parking · ascenseur', badge: 'Bonne affaire · −6 %', k: 'good' },
  { id: 'c', title: 'S+1 non meublé', place: 'Manouba', facts: '45 m² · 1 chambre', score: 84, price: 420, est: 410, total: 465, km: 0.9, furn: 'Non meublé', extra: 'Transport à 2 min', badge: 'Prix cohérent', k: 'ok' },
  { id: 'e', title: 'Studio', place: 'Ennasr 2', facts: '38 m² · 1 chambre', score: 72, price: 560, est: 585, total: 640, km: 7.1, furn: 'Meublé', extra: 'Climatisation', badge: 'Prix cohérent', k: 'ok' },
  { id: 'd', title: 'S+2', place: 'La Soukra', facts: '90 m² · 2 chambres', score: 61, price: 900, est: 650, total: 1010, km: 9.5, furn: 'Non meublé', extra: 'Parking · jardin', badge: 'Au-dessus de l’estimation · +38 %', k: 'high' },
]

// [fond, texte] du badge de prix
export const BADGE_COLORS = {
  ok: ['#E8F5EC', '#166534'],
  good: ['#DCF3E3', '#14532D'],
  high: ['#FEF3C7', '#92400E'],
}
