import React from "react";
import { MODE_COLORS } from "../config.js";

const ORDER = ["matin", "pointe", "nuit", "urgence"];

export default function ScenarioSwitch({ current, onChange, disabled }) {
  return (
    <div className="inline-flex rounded-xl border border-white/10 bg-black/30 p-1" role="group" aria-label="Scénario">
      {ORDER.map((id) => {
        const active = current === id;
        const m = MODE_COLORS[id];
        return (
          <button
            key={id}
            disabled={disabled}
            onClick={() => !active && onChange(id)}
            title={m.desc}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${active ? "text-slate-950" : "text-slate-400 hover:text-white"}`}
            style={active ? { background: m.accent } : undefined}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
