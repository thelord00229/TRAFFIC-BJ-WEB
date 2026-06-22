import React from "react";
import { Activity, AlertTriangle, Clock, TrendingUp } from "lucide-react";

/**
 * Panneau de KPIs alimente uniquement par les statistiques du serveur Flask.
 */
export default function KpiPanel({ dataC1, dataC2, stats = {} }) {
  const alertesActives = [dataC1, dataC2].filter(
    (carrefour) => carrefour?.urgence || carrefour?.mode_degrade,
  ).length;

  const kpis = [
    {
      label: "Vehicules detectes",
      value: stats.vehicules_total ?? 0,
      unit: "",
      icon: Activity,
      color: "bg-blue-500",
      textColor: "text-blue-600",
    },
    {
      label: "Attente moyenne",
      value: Number(stats.temps_attente_moyen ?? 0).toFixed(1),
      unit: "sec",
      icon: Clock,
      color: "bg-orange-500",
      textColor: "text-orange-600",
    },
    {
      label: "Alertes actives",
      value: alertesActives,
      unit: "",
      icon: AlertTriangle,
      color: alertesActives > 0 ? "bg-red-500" : "bg-green-500",
      textColor: alertesActives > 0 ? "text-red-600" : "text-green-600",
    },
    {
      label: "Efficacite",
      value: Math.round(stats.efficacite_globale ?? 0),
      unit: "%",
      icon: TrendingUp,
      color: "bg-purple-500",
      textColor: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
        Indicateurs temps reel
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-1 gap-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="traffic-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-500 font-medium">{kpi.label}</span>
                <div className={`w-8 h-8 rounded-lg ${kpi.color} bg-opacity-10 flex items-center justify-center`}>
                  <Icon size={16} className={kpi.textColor} />
                </div>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-800">{kpi.value}</span>
                <span className="text-sm text-slate-400">{kpi.unit}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
