import React from 'react';

/**
 * Affiche un feu tricolore individuel (N, S, E, O)
 * @param {string} direction - 'N', 'S', 'E', 'O'
 * @param {string} etat - 'VERT', 'ROUGE', 'JAUNE', 'ETEINT'
 * @param {number} densite - 0-100
 * @param {boolean} alerte - bouton police actif
 */
export default function TrafficLight({ direction, etat, densite = 0, alerte = false }) {
  const directions = {
    'N': 'Nord',
    'S': 'Sud', 
    'E': 'Est',
    'O': 'Ouest'
  };

  const getEtatClass = () => {
    switch (etat) {
      case 'VERT': return 'vert';
      case 'ROUGE': return 'rouge';
      case 'JAUNE': return 'jaune';
      default: return 'eteint';
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
        {directions[direction] || direction}
      </span>
      
      <div className={`feu-cercle ${getEtatClass()}`}>
        {etat === 'VERT' && <span>●</span>}
        {etat === 'ROUGE' && <span>●</span>}
        {etat === 'JAUNE' && <span>●</span>}
      </div>
      
      {/* Barre de densité */}
      <div className="w-full mt-1">
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>Densité</span>
          <span>{densite}%</span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${
              densite > 70 ? 'bg-red-500' : densite > 40 ? 'bg-yellow-500' : 'bg-green-500'
            }`}
            style={{ width: `${densite}%` }}
          />
        </div>
      </div>
      
      {/* Alerte police */}
      {alerte && (
        <div className="flex items-center gap-1 text-xs text-red-600 font-bold animate-pulse">
          <span>🚨</span>
          <span>POLICE</span>
        </div>
      )}
    </div>
  );
}