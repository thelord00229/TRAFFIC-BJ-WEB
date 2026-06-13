import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

/**
 * Graphiques de statistiques
 */
export default function StatsPanel({ dataC1, dataC2 }) {
  // Données pour le graphique à barres (densité par voie)
  const densiteData = [
    { name: 'C1-N', value: dataC1?.densite?.N || 0, fill: '#3b82f6' },
    { name: 'C1-S', value: dataC1?.densite?.S || 0, fill: '#3b82f6' },
    { name: 'C1-E', value: dataC1?.densite?.E || 0, fill: '#3b82f6' },
    { name: 'C1-O', value: dataC1?.densite?.O || 0, fill: '#3b82f6' },
    { name: 'C2-N', value: dataC2?.densite?.N || 0, fill: '#f97316' },
    { name: 'C2-S', value: dataC2?.densite?.S || 0, fill: '#f97316' },
    { name: 'C2-E', value: dataC2?.densite?.E || 0, fill: '#f97316' },
    { name: 'C2-O', value: dataC2?.densite?.O || 0, fill: '#f97316' },
  ];

  // Données simulées pour le graphique linéaire (historique)
  const historiqueData = [
    { time: '14:00', c1: 12, c2: 8 },
    { time: '14:05', c1: 18, c2: 15 },
    { time: '14:10', c1: 25, c2: 22 },
    { time: '14:15', c1: 32, c2: 28 },
    { time: '14:20', c1: 28, c2: 30 },
    { time: '14:25', c1: 15, c2: 18 },
    { time: '14:30', c1: 20, c2: 25 },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
        Analyse du trafic
      </h3>
      
      {/* Graphique densité par voie */}
      <div className="traffic-card">
        <h4 className="text-xs font-semibold text-slate-500 mb-3">Densité par voie (véhicules)</h4>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={densiteData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Graphique historique */}
      <div className="traffic-card">
        <h4 className="text-xs font-semibold text-slate-500 mb-3">Évolution du trafic (7 dernières minutes)</h4>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={historiqueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="time" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Line type="monotone" dataKey="c1" stroke="#3b82f6" strokeWidth={2} dot={false} name="Carrefour 1" />
            <Line type="monotone" dataKey="c2" stroke="#f97316" strokeWidth={2} dot={false} name="Carrefour 2" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}