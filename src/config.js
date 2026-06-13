// TRAFFIQ BJ — Configuration Dashboard
// ================================
// MODIFIER : mettre l'IP du PC Linux

export const API_BASE_URL = "http://192.168.43.50:5000";  // ← MODIFIER avec l'IP réelle

export const API_ENDPOINTS = {
  ETAT: `${API_BASE_URL}/api/etat`,
  STATS: `${API_BASE_URL}/api/stats`,
  SCENARIO: `${API_BASE_URL}/api/scenario`,
  URGENCE: `${API_BASE_URL}/api/urgence`,
  DEGRADE: `${API_BASE_URL}/api/degrade`,
};

// Rafraîchissement des données (ms)
export const POLL_INTERVAL = 2000;  // 2 secondes

// Scénarios disponibles
export const SCENARIOS = [
  { id: "matin", label: "🌅 Matin Calme", color: "#3b82f6" },
  { id: "pointe", label: "🌆 Heure de Pointe", color: "#f59e0b" },
  { id: "nuit", label: "🌙 Nuit", color: "#6366f1" },
  { id: "urgence", label: "🚨 Urgence", color: "#ef4444" },
];