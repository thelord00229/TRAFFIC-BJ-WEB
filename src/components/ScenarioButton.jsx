import React from 'react';
import { MODE_COLORS } from '../config.js';

/**
 * Bouton de scénario pour le dashboard desktop
 */
export default function ScenarioButton({ mode, label, isActive, onClick, disabled }) {
  const colors = MODE_COLORS[mode];
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300
        flex items-center gap-2
        ${isActive 
          ? `${colors.bg} text-white shadow-lg scale-95 ring-2 ring-offset-2 ${colors.border}` 
          : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 hover:border-slate-300'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'}
      `}
    >
      {mode === 'matin' && '🌅'}
      {mode === 'pointe' && '🚗'}
      {mode === 'urgence' && '🚨'}
      {mode === 'nuit' && '🌙'}
      <span>{label}</span>
      {isActive && (
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
      )}
    </button>
  );
}