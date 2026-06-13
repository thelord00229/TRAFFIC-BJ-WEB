import React from 'react';
import { Activity, Clock, AlertTriangle, TrendingUp } from 'lucide-react';

/**
 * Panneau de KPIs à droite du dashboard
 */
export default function KpiPanel({ dataC1, dataC2, mode }) {
  const totalVehicules = () => {
    const d1 = dataC1?.densite || {};
    const d2 = dataC2?.densite || {};
    return (d1.N || 0) + (d1.S || 0) + (d1.E || 0) + (d1.O || 0) +
           (d2.N || 0) + (d2.S || 0) + (d2.E || 0) + (d2.O || 0);
  };

  const tempsAttenteMoyen = () => {
    // Simulation basée sur le mode
    const base = { matin: 15, pointe: 45, urgence: 5, nuit: 10 };
    return base[mode] || 20;
  };

  const alertesActives = () => {
    const a1 = dataC1?.alerte_police || {};
    const a2 = dataC2?.alerte_police || {};
    return Object.values(a1).filter(Boolean).length + Object.values(a2).filter(Boolean).length;
  };

  const efficacite = () => {
    const attente = tempsAttenteMoyen();
    return Math.max(0, Math.min(100, 100 - (attente * 1.5)));
  };

  const kpis = [
    {
      label: 'Véhicules détectés',
      value: totalVehicules(),
      unit: '',
      icon: Activity,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
    },
    {
      label: 'Attente moyenne',
      value: tempsAttenteMoyen(),
      unit: 'sec',
      icon: Clock,
      color: 'bg-orange-500',
      textColor: 'text-orange-600',
    },
    {
      label: 'Alertes actives',
      value: alertesActives(),
      unit: '',
      icon: AlertTriangle,
      color: alertesActives() > 0 ? 'bg-red-500' : 'bg-green-500',
      textColor: alertesActives() > 0 ? 'text-red-600' : 'text-green-600',
    },
    {
      label: 'Efficacité',
      value: Math.round(efficacite()),
      unit: '%',
      icon: TrendingUp,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
    },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
        Indicateurs temps réel
      </h3>
      
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <div key={idx} className="traffic-card p-4">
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
  );
}