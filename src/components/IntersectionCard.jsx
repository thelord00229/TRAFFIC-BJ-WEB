import React from "react";
import { AlertTriangle, ScanEye, Siren } from "lucide-react";
import {
  DENSITE_MAX, DIRECTIONS, formatSeconds, getDensiteLevel, getDirectionalLight, getUrgenceLabel,
} from "../utils/trafficLights.js";

const LAMP = { ROUGE: "#ef4444", JAUNE: "#fbbf24", VERT: "#22c55e" };
const NAMES = { N: "Nord", S: "Sud", E: "Est", O: "Ouest" };

// Position de chaque feu autour du carrefour (viewBox 300 x 300).
const SLOT = {
  N: { box: [118, 10, 64, 24], horiz: true, text: [150, 58], dens: [150, 74], anchor: "middle" },
  S: { box: [118, 266, 64, 24], horiz: true, text: [150, 250], dens: [150, 228], anchor: "middle" },
  E: { box: [266, 118, 24, 64], horiz: false, text: [256, 150], dens: [256, 166], anchor: "end" },
  O: { box: [10, 118, 24, 64], horiz: false, text: [44, 150], dens: [44, 166], anchor: "start" },
};

function Housing({ dir, phase }) {
  const [x, y, w, h] = SLOT[dir].box;
  const order = ["ROUGE", "JAUNE", "VERT"];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#0b1220" stroke="#334155" />
      {order.map((p, i) => {
        const cx = SLOT[dir].horiz ? x + 12 + i * 20 : x + w / 2;
        const cy = SLOT[dir].horiz ? y + h / 2 : y + 12 + i * 20;
        const lit = phase === p;
        return (
          <circle key={p} cx={cx} cy={cy} r="7" fill={lit ? LAMP[p] : "#1f2937"}
            style={lit ? { filter: `drop-shadow(0 0 6px ${LAMP[p]})` } : undefined} />
        );
      })}
    </g>
  );
}

export default function IntersectionCard({ carrefour, num, onUrgence, disabled, detection }) {
  if (!carrefour) {
    return (
      <div className="card flex h-72 items-center justify-center gap-2 text-slate-500">
        <AlertTriangle size={18} className="text-red-400" /> Carrefour {num} indisponible
      </div>
    );
  }
  const lights = Object.fromEntries(DIRECTIONS.map((d) => [d, getDirectionalLight(carrefour, d)]));
  const urgence = getUrgenceLabel(carrefour);
  const active = carrefour.axe_actif;
  const scan = Object.entries(detection?.voies ?? {}).find(
    ([key, v]) => key.startsWith(`C${num}_`) && (v.statut === "analyse" || (v.statut === "confirme" && carrefour.urgence)),
  );

  return (
    <div className={`card p-5 ${carrefour.urgence ? "border-red-500/40 shadow-[0_0_40px_-12px_rgba(239,68,68,0.6)]" : ""}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Carrefour {num}</h2>
        <div className="flex items-center gap-2">
          {urgence && <span className="flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-bold text-red-300"><Siren size={12} /> {urgence}</span>}
          {carrefour.mode_degrade && <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300"><AlertTriangle size={12} /> Dégradé</span>}
        </div>
      </div>

      {scan && (
        <div className={`mb-2 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${scan[1].statut === "confirme" ? "border-red-400/30 bg-red-500/10 text-red-200" : "border-sky-400/30 bg-sky-500/10 text-sky-200"}`}>
          <ScanEye size={14} className={scan[1].statut === "analyse" ? "animate-pulse" : ""} />
          {scan[1].statut === "confirme"
            ? `Véhicule d'urgence détecté sur ${scan[0].replace("_", "-")} (confiance ${scan[1].conf})`
            : `Analyse caméra ${scan[0].replace("_", "-")}… confiance ${scan[1].conf}`}
        </div>
      )}

      <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-[340px]" role="img" aria-label={`Carrefour ${num}`}>
        <rect x="112" y="0" width="76" height="300" fill="#111a2c" />
        <rect x="0" y="112" width="300" height="76" fill="#111a2c" />
        <g stroke="#334155" strokeWidth="2" strokeDasharray="10 8">
          <line x1="150" y1="0" x2="150" y2="112" /><line x1="150" y1="188" x2="150" y2="300" />
          <line x1="0" y1="150" x2="112" y2="150" /><line x1="188" y1="150" x2="300" y2="150" />
        </g>
        <circle cx="150" cy="150" r="24" fill="#0b1220" stroke={carrefour.urgence ? "#ef4444" : "#334155"} strokeWidth="2">
          {carrefour.urgence && <animate attributeName="r" values="24;28;24" dur="1s" repeatCount="indefinite" />}
        </circle>
        <text x="150" y="155" textAnchor="middle" fontSize="13" fontWeight="700" fill={carrefour.urgence ? "#fca5a5" : "#94a3b8"}>
          {carrefour.urgence ? "SOS" : active || "—"}
        </text>
        {DIRECTIONS.map((d) => {
          const s = SLOT[d]; const l = lights[d];
          const dens = Number(carrefour.voies?.[d]?.densite ?? 0);
          return (
            <g key={d}>
              <Housing dir={d} phase={l.phase} />
              <text x={s.text[0]} y={s.text[1]} textAnchor={s.anchor} fontSize="15" fontWeight="700" fill={LAMP[l.phase] || "#64748b"}
                style={{ fontVariantNumeric: "tabular-nums" }}>{formatSeconds(l.temps_restant)}</text>
              <text x={s.dens[0]} y={s.dens[1]} textAnchor={s.anchor} fontSize="10" fill={getDensiteLevel(dens).color}>{dens} véh.</text>
            </g>
          );
        })}
      </svg>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DIRECTIONS.map((d) => {
          const v = carrefour.voies?.[d] || {};
          const lvl = getDensiteLevel(Number(v.densite ?? 0));
          return (
            <div key={d} className="rounded-xl border border-white/[0.06] bg-black/20 p-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">{NAMES[d]}</span>
                <span style={{ color: lvl.color }}>{lvl.label}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (Number(v.densite ?? 0) / DENSITE_MAX) * 100)}%`, background: lvl.color }} />
              </div>
              <div className="mt-1.5 text-[10px] text-slate-500">attente {Number(v.attente ?? 0).toFixed(1)}s</div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="card-title mr-1">Urgence</span>
        {DIRECTIONS.map((d) => (
          <button key={d} className="btn btn-danger flex-1 !px-2 !py-1.5 text-xs" disabled={disabled} onClick={() => onUrgence(num, d)}>
            <Siren size={13} /> {d}
          </button>
        ))}
      </div>
    </div>
  );
}
