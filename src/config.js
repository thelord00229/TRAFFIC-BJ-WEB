// Configuration API - MODIFIER L'IP LE JOUR J
export const API_BASE = "http://localhost:5000";

// Coordonnées des carrefours à Cotonou
export const CARREFOURS = {
  c1: {
    id: 1,
    nom: "Carrefour Stèle",
    lat: 6.3654,
    lng: 2.4183,
    reel: true,
    description: "Intersection principale - Zone commerciale"
  },
  c2: {
    id: 2,
    nom: "Carrefour Étoile Rouge",
    lat: 6.3589,
    lng: 2.4256,
    reel: true,
    description: "Carrefour secondaire - Zone résidentielle"
  },
  // Carrefours simulés pour l'effet visuel
  simules: [
    { id: 3, nom: "Carrefour Akpakpa", lat: 6.3721, lng: 2.4102, reel: false },
    { id: 4, nom: "Carrefour Ganhi", lat: 6.3523, lng: 2.4321, reel: false },
    { id: 5, nom: "Carrefour Jéricho", lat: 6.3789, lng: 2.4056, reel: false },
    { id: 6, nom: "Carrefour Missebo", lat: 6.3412, lng: 2.4456, reel: false },
  ]
};

// Couleurs des modes
export const MODE_COLORS = {
  matin: { bg: 'bg-blue-500', text: 'text-blue-600', border: 'border-blue-500', label: 'Matin calme' },
  pointe: { bg: 'bg-orange-500', text: 'text-orange-600', border: 'border-orange-500', label: 'Heure de pointe' },
  urgence: { bg: 'bg-red-600', text: 'text-red-600', border: 'border-red-600', label: 'URGENCE' },
  nuit: { bg: 'bg-purple-600', text: 'text-purple-600', border: 'border-purple-600', label: 'Nuit' },
};

// Durées par phase (secondes) pour le compteur
export const PHASE_DUREES = {
  VERT: 30,
  JAUNE: 3,
  ROUGE: 2,
};