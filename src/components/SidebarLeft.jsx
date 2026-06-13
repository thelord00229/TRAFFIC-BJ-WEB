import React from 'react';
import { Home, TrafficCone, BarChart3, Settings, Car, Bike, Bus, Ambulance } from 'lucide-react';

/**
 * Sidebar gauche avec navigation et stats véhicules
 */
export default function SidebarLeft({ activeView, onViewChange, stats }) {
  const menuItems = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: Home },
    { id: 'c1', label: 'Carrefour Stèle', icon: TrafficCone },
    { id: 'c2', label: 'Carrefour Étoile Rouge', icon: TrafficCone },
    { id: 'stats', label: 'Statistiques', icon: BarChart3 },
  ];

  const vehicules = [
    { type: 'Voitures', icon: Car, count: stats?.voitures || 842, color: 'text-blue-500' },
    { type: 'Motos', icon: Bike, count: stats?.motos || 405, color: 'text-orange-500' },
    { type: 'Bus', icon: Bus, count: stats?.bus || 23, color: 'text-green-500' },
    { type: 'Urgences', icon: Ambulance, count: stats?.urgences || 2, color: 'text-red-500' },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <TrafficCone size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">TRAFFIC BJ</h1>
            <p className="text-xs text-slate-400">Cotonou Smart City</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Stats véhicules */}
      <div className="p-4 border-t border-slate-700">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Véhicules en ville
        </h3>
        <div className="space-y-2">
          {vehicules.map(v => {
            const Icon = v.icon;
            return (
              <div key={v.type} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
                <div className="flex items-center gap-2">
                  <Icon size={16} className={v.color} />
                  <span className="text-sm text-slate-300">{v.type}</span>
                </div>
                <span className="text-sm font-bold text-white">{v.count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-700 text-center">
        <p className="text-xs text-slate-500">Hackathon Innovation 2026</p>
      </div>
    </div>
  );
}