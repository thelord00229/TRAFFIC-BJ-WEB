import React from "react";

export default function TrafficLight({
  direction,
  etat,
  tempsRestant = 0,
  densite = 0,
  attente = 0,
  total = 0,
  alerte = false,
}) {
  const directions = {
    N: "Nord",
    S: "Sud",
    E: "Est",
    O: "Ouest",
  };

  const getEtatClass = () => {
    switch (etat) {
      case "VERT":
        return "vert";
      case "ROUGE":
        return "rouge";
      case "JAUNE":
        return "jaune";
      default:
        return "eteint";
    }
  };

  const barWidth = Math.max(0, Math.min(100, densite));

  return (
    <div className="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 min-w-0">
      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">
        {directions[direction] || direction}
      </span>

      <div className={`feu-cercle ${getEtatClass()}`}>{etat !== "ETEINT" && <span>o</span>}</div>

      <div className="text-sm font-bold text-slate-700 tabular-nums">
        {Math.max(0, Math.round(Number(tempsRestant ?? 0)))}s
      </div>

      <div className="w-full mt-1 min-w-0">
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>Densite</span>
          <span>{densite}</span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              densite > 70 ? "bg-red-500" : densite > 40 ? "bg-yellow-500" : "bg-green-500"
            }`}
            style={{ width: `${barWidth}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-slate-400">
          <span>{Number(attente).toFixed(1)}s</span>
          <span>Total {total}</span>
        </div>
      </div>

      {alerte && (
        <div className="flex items-center gap-1 text-xs text-red-600 font-bold animate-pulse">
          <span>!</span>
          <span>URGENCE</span>
        </div>
      )}
    </div>
  );
}
