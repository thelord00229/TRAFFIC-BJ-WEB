import React, { useState } from 'react';
import { MODE_COLORS } from '../config.js';
import { AlertTriangle } from 'lucide-react';

const DIRECTIONS = [
  { id: 'N', label: 'Nord' },
  { id: 'S', label: 'Sud' },
  { id: 'E', label: 'Est' },
  { id: 'O', label: 'Ouest' },
];

const CARREFOURS = [
  { id: 1, label: 'Carrefour 1' },
  { id: 2, label: 'Carrefour 2' },
];

export default function MobileButton({ mode, label, icon, isActive, onClick, disabled }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedCarrefour, setSelectedCarrefour] = useState(1);
  const [selectedDirection, setSelectedDirection] = useState('S');
  const colors = MODE_COLORS[mode];

  const handleClick = () => {
    if (mode === 'urgence') {
      setShowConfirm(true);
      return;
    }

    onClick();
  };

  const confirmAction = () => {
    setShowConfirm(false);
    onClick({
      carrefourId: selectedCarrefour,
      direction: selectedDirection,
    });
  };

  return (
    <>
      <button
        onClick={handleClick}
        disabled={disabled}
        className={`
          relative w-full aspect-square rounded-2xl font-bold text-lg transition-all duration-300
          flex flex-col items-center justify-center gap-2
          ${isActive
            ? `${colors.bg} text-white shadow-xl scale-95 ring-4 ring-white`
            : 'bg-white text-slate-700 shadow-md hover:shadow-lg border-2 border-slate-100'
          }
          ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer active:scale-90'}
        `}
      >
        <span className="text-2xl tracking-wide">{icon}</span>
        <span className="text-sm">{label}</span>
        {isActive && (
          <div className="absolute inset-0 rounded-2xl border-4 border-white animate-pulse" />
        )}
      </button>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-800">Mode URGENCE</h3>
                <p className="text-sm text-slate-500">Choisir le carrefour et la voie</p>
              </div>
            </div>

            <p className="text-slate-600 mb-4">
              Selectionnez le carrefour puis la voie a prioriser pour le vehicule d'urgence.
            </p>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {CARREFOURS.map((carrefour) => (
                <button
                  key={carrefour.id}
                  type="button"
                  onClick={() => setSelectedCarrefour(carrefour.id)}
                  className={`rounded-xl border-2 py-3 text-sm font-bold transition-colors ${
                    selectedCarrefour === carrefour.id
                      ? 'border-red-600 bg-red-50 text-red-700'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {carrefour.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 mb-6">
              {DIRECTIONS.map((direction) => (
                <button
                  key={direction.id}
                  type="button"
                  onClick={() => setSelectedDirection(direction.id)}
                  className={`rounded-xl border-2 py-3 text-sm font-bold transition-colors ${
                    selectedDirection === direction.id
                      ? 'border-red-600 bg-red-50 text-red-700'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {direction.label} ({direction.id})
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-700 font-semibold"
              >
                Annuler
              </button>
              <button
                onClick={confirmAction}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold"
              >
                Lancer C{selectedCarrefour} {selectedDirection}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
