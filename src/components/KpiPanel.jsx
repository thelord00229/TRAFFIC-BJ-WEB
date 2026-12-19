import React from "react";
import { Activity, AlertTriangle, Clock, Gauge } from "lucide-react";
import { sumDensite } from "../utils/trafficLights.js";

export default function KpiPanel({ dataC1, dataC2, stats = {} }) {
  const alertes = [dataC1, dataC2].filter((c) => c?.urgence || c?.mode_degrade).length;
  const kpis = [
    { label: "Véhicules présents", value: sumDensite(dataC1, dataC2), unit: "", icon: Activity, tone: "text-sky-300 bg-sky-400/10" },
    { label: "Attente moyenne", value: Number(stats.temps_attente_moyen ?? 0).toFixed(1), unit: "s", icon: Clock, tone: "text-amber-300 bg-amber-400/10" },
    { label: "Alertes actives", value: alertes, unit: "", icon: AlertTriangle, tone: alertes ? "text-red-300 bg-red-400/10" : "text-emerald-300 bg-emerald-400/10" },
    { label: "Indice de fluidité", value: Math.round(stats.efficacite_globale ?? 0), unit: "%", icon: Gauge, tone: "text-violet-300 bg-violet-400/10" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {kpis.map(({ label, value, unit, icon: Icon, tone }) => (
        <div key={label} className="card p-4">
          <div className="flex items-center justify-between">
            <span className="card-title">{label}</span>
            <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}><Icon size={16} /></span>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-3xl font-bold tabular-nums text-white">{value}</span>
            <span className="text-sm text-slate-500">{unit}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
