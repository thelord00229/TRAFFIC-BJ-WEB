// TRAFFIQ BJ - Configuration Dashboard

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
export const API_BASE = API_BASE_URL;

export const API_ENDPOINTS = {
  ETAT: `${API_BASE_URL}/api/etat`,
  URGENCE: `${API_BASE_URL}/api/urgence`,
};

export const VIDEO_STREAM_URL = (carrefourId, direction) =>
  `${API_BASE_URL}/video/stream/${carrefourId}/${direction}`;

export const POLL_INTERVAL = 1000;
export const API_ORIGIN = API_BASE_URL;

export const MODE_COLORS = {
  matin: { label: "Matin", short: "MAT", accent: "#38bdf8", desc: "Circulation fluide" },
  pointe: { label: "Heure de pointe", short: "PTE", accent: "#fb923c", desc: "Forte densité" },
  nuit: { label: "Nuit", short: "NUI", accent: "#a78bfa", desc: "Trafic réduit" },
  urgence: { label: "Urgence", short: "URG", accent: "#f87171", desc: "Véhicule prioritaire" },
};

export const CARREFOURS = {
  c1: {
    id: 1,
    nom: "Avenue de la Republique - Saint-Michel",
    lat: 6.3708283,
    lng: 2.4166708,
  },
  c2: {
    id: 2,
    nom: "Avenue de la Republique - Carrefour Est Saint-Michel",
    lat: 6.3704867,
    lng: 2.4208488,
  },
};

export const COTONOU_BOUNDS = {
  south: 6.335,
  west: 2.345,
  north: 6.425,
  east: 2.515,
};

export const OVERPASS_API_URL = "https://overpass-api.de/api/interpreter";
