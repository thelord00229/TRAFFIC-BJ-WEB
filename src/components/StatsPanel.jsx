import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const DIRECTIONS = ["N", "S", "E", "O"];

/**
 * Graphiques et statistiques issus de /api/etat.
 */
export default function StatsPanel({ dataC1, dataC2, stats = {} }) {
  const densiteData = [
    ...buildDensiteRows("Carrefour 1", dataC1, "#3b82f6"),
    ...buildDensiteRows("Carrefour 2", dataC2, "#f97316"),
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
        Analyse du trafic
      </h3>

      <div className="traffic-card">
        <h4 className="text-xs font-semibold text-slate-500 mb-3">Densite par voie</h4>
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={densiteData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip
              contentStyle={{
                borderRadius: "8px",
                border: "none",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="traffic-card">
        <h4 className="text-xs font-semibold text-slate-500 mb-3">Statistiques serveur</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Stat label="Vehicules" value={stats.vehicules_total ?? 0} />
          <Stat label="Cycles" value={stats.cycles_completes ?? 0} />
          <Stat label="Urgences" value={stats.interventions_urgence ?? 0} />
          <Stat label="Vagues vertes" value={stats.vagues_vertes_reussies ?? 0} />
          <Stat label="Efficacite" value={`${Math.round(stats.efficacite_globale ?? 0)}%`} />
        </div>
      </div>
    </div>
  );
}

function buildDensiteRows(label, carrefour, fill) {
  return DIRECTIONS.map((direction) => ({
    name: `${label} ${direction}`,
    value: carrefour?.voies?.[direction]?.densite ?? 0,
    fill,
  }));
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xl font-bold text-slate-800">{value}</p>
    </div>
  );
}
