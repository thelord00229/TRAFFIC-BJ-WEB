import React from "react";
import { BarChart3, Home, TrafficCone } from "lucide-react";

export default function SidebarLeft({ activeView, onViewChange }) {
  const menuItems = [
    { id: "overview", label: "Vue d'ensemble", icon: Home },
    { id: "c1", label: "Carrefour 1", icon: TrafficCone },
    { id: "c2", label: "Carrefour 2", icon: TrafficCone },
    { id: "stats", label: "Statistiques", icon: BarChart3 },
  ];

  return (
    <div className="w-full lg:w-64 bg-slate-900 text-white flex flex-col lg:h-full">
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <TrafficCone size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">TRAFFIQ BJ</h1>
            <p className="text-xs text-slate-400">Cotonou Smart City</p>
          </div>
        </div>
      </div>

      <nav className="flex lg:flex-1 gap-2 overflow-x-auto p-3 lg:block lg:space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`flex shrink-0 items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all lg:w-full ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="hidden lg:block p-3 border-t border-slate-700 text-center">
        <p className="text-xs text-slate-500">Tech Nova Challenge 2026</p>
      </div>
    </div>
  );
}
