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

export const MODE_COLORS = {
  matin: {
    label: "Matin",
    bg: "bg-blue-600",
    text: "text-blue-600",
    border: "ring-blue-500",
  },
  pointe: {
    label: "Heure de pointe",
    bg: "bg-orange-600",
    text: "text-orange-600",
    border: "ring-orange-500",
  },
  nuit: {
    label: "Nuit",
    bg: "bg-indigo-600",
    text: "text-indigo-600",
    border: "ring-indigo-500",
  },
  urgence: {
    label: "Urgence",
    bg: "bg-red-600",
    text: "text-red-600",
    border: "ring-red-500",
  },
};

export const CARREFOURS = {
  c1: {
    id: 1,
    nom: "Carrefour 1",
    lat: 6.3654,
    lng: 2.4183,
  },
  c2: {
    id: 2,
    nom: "Carrefour 2",
    lat: 6.3617,
    lng: 2.4246,
  },
};
