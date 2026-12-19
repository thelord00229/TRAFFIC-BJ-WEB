import React from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DIRECTIONS, getDensiteLevel } from "../utils/trafficLights.js";

function rows(label, carrefour) {
  return DIRECTIONS.map((d) => {
    const value = Number(carrefour?.voies?.[d]?.densite ?? 0);
    return { name: `${label}·${d}`, value, fill: getDensiteLevel(value).color };
  });
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-black/20 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-white">{value}</p>
    </div>
  );
}

export default function StatsPanel({ dataC1, dataC2, stats = {} }) {
  const data = [...(dataC1 ? rows("C1", dataC1) : []), ...(dataC2 ? rows("C2", dataC2) : [])];
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h3 className="card-title mb-4">Véhicules présents par voie</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} contentStyle={{ background: "#0b1220", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "#e2e8f0" }} />
            <Bar dataKey="value" name="Véhicules" radius={[6, 6, 0, 0]}>
              {data.map((r) => <Cell key={r.name} fill={r.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="card p-5">
        <h3 className="card-title mb-4">Statistiques du scénario</h3>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Cycles complétés" value={stats.cycles_completes ?? 0} />
          <Stat label="Interventions d'urgence" value={stats.interventions_urgence ?? 0} />
          <Stat label="Attente moyenne" value={`${Number(stats.temps_attente_moyen ?? 0).toFixed(1)} s`} />
          <Stat label="Indice de fluidité" value={`${Math.round(stats.efficacite_globale ?? 0)} %`} />
        </div>
      </div>
    </div>
  );
}
