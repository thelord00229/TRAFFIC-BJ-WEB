import React from "react";
import { BarChart3, LayoutDashboard, TrafficCone, Video } from "lucide-react";

const ITEMS = [
  { id: "overview", label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: "c1", label: "Carrefour 1", icon: TrafficCone },
  { id: "c2", label: "Carrefour 2", icon: TrafficCone },
  { id: "cameras", label: "Caméras", icon: Video },
  { id: "stats", label: "Statistiques", icon: BarChart3 },
];

export default function SidebarLeft({ activeView, onViewChange }) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-white/[0.07] bg-[#080d19] lg:h-full lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-3 px-5 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-900/40">
          <TrafficCone size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-[15px] font-bold leading-tight tracking-wide text-white">TRAFFIQ BJ</h1>
          <p className="text-[11px] text-slate-500">Cotonou · Smart City</p>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:pb-0">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              onClick={() => onViewChange(id)}
              className={`group relative flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-sky-400/10 text-sky-300" : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
              }`}
            >
              {active && <span className="absolute left-0 top-2 hidden h-6 w-[3px] rounded-r bg-sky-400 lg:block" />}
              <Icon size={18} />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="hidden px-5 py-4 text-[11px] text-slate-600 lg:block">
        Tech Nova Challenge 2026
        <a href="/mobile" className="mt-1 block text-slate-500 hover:text-sky-300">Ouvrir la télécommande →</a>
      </div>
    </aside>
  );
}
