export const DIRECTIONS = ["N", "S", "E", "O"];

const AXES_BY_DIRECTION = {
  N: "NS",
  S: "NS",
  E: "EO",
  O: "EO",
};

const VALID_PHASES = new Set(["VERT", "JAUNE", "ROUGE", "CLIGNOTE"]);

export function normalizePhase(phase) {
  if (phase === "CLIGNOTE") return "JAUNE";
  return VALID_PHASES.has(phase) ? phase : "ETEINT";
}

function getFallbackLight(carrefour, direction) {
  const phase = normalizePhase(carrefour?.phase);
  const axeActif = carrefour?.axe_actif;
  const tempsRestant = Number(carrefour?.temps_restant ?? 0);

  if (!axeActif || phase === "ETEINT") {
    return { phase: "ETEINT", temps_restant: tempsRestant };
  }

  if (AXES_BY_DIRECTION[direction] === axeActif && (phase === "VERT" || phase === "JAUNE")) {
    return { phase, temps_restant: tempsRestant };
  }

  return { phase: "ROUGE", temps_restant: tempsRestant };
}

export function getDirectionalLight(carrefour, direction) {
  const feu = carrefour?.feux?.[direction];

  if (carrefour?.feux) {
    return {
      phase: normalizePhase(feu?.phase),
      temps_restant: Number(feu?.temps_restant ?? 0),
    };
  }

  return getFallbackLight(carrefour, direction);
}

export function formatSeconds(value) {
  const seconds = Math.max(0, Math.round(Number(value ?? 0)));
  return `${seconds}s`;
}

export function getPhaseColorHex(phase) {
  switch (normalizePhase(phase)) {
    case "VERT":
      return "#22c55e";
    case "JAUNE":
      return "#f59e0b";
    case "ROUGE":
      return "#ef4444";
    default:
      return "#64748b";
  }
}

export function getPhaseTextClass(phase) {
  switch (normalizePhase(phase)) {
    case "VERT":
      return "text-green-600";
    case "JAUNE":
      return "text-yellow-600";
    case "ROUGE":
      return "text-red-600";
    default:
      return "text-slate-400";
  }
}

export function getPhaseBadgeClass(phase) {
  switch (normalizePhase(phase)) {
    case "VERT":
      return "bg-green-100 text-green-700";
    case "JAUNE":
      return "bg-yellow-100 text-yellow-700";
    case "ROUGE":
      return "bg-red-100 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

export function getMarkerPhase(carrefour) {
  const phases = DIRECTIONS.map((direction) => getDirectionalLight(carrefour, direction).phase);

  if (phases.includes("VERT")) return "VERT";
  if (phases.includes("JAUNE")) return "JAUNE";
  if (phases.includes("ROUGE")) return "ROUGE";
  return "ETEINT";
}

export function getUrgenceLabel(carrefour) {
  if (!carrefour?.urgence) return null;
  return `URGENCE ${carrefour.urgence_direction || ""}`.trim();
}
