import React, { useState } from 'react';
import { usePolling, postData } from '../hooks/usePolling.js';
import { MODE_COLORS } from '../config.js';
import MobileButton from '../components/MobileButton.jsx';
import ConnectionBadge from '../components/ConnectionBadge.jsx';
import { TrafficCone, WifiOff } from 'lucide-react';

export default function MobilePage() {
  const [currentMode, setCurrentMode] = useState('matin');
  const [toast, setToast] = useState(null);

  const { isOnline } = usePolling('/api/dashboard?carrefour=1', 3000);

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleModeChange = async (mode, urgenceConfig = null) => {
    if (!isOnline) return;

    try {
      if (mode === 'urgence') {
        await postData('/api/urgence', {
          carrefour_id: urgenceConfig.carrefourId,
          direction: urgenceConfig.direction,
        });
      } else {
        await postData('/api/force_mode', { mode });
      }

      setCurrentMode(mode);
      showToast(
        mode === 'urgence'
          ? `Urgence C${urgenceConfig.carrefourId} ${urgenceConfig.direction} lancee`
          : `Mode ${MODE_COLORS[mode].label} active`,
        'success',
      );
    } catch (err) {
      showToast('Erreur de connexion', 'error');
    }
  };

  const scenarios = [
    { mode: 'matin', label: 'Matin', icon: 'MAT' },
    { mode: 'pointe', label: 'Pointe', icon: 'PTE' },
    { mode: 'urgence', label: 'Urgence', icon: 'URG' },
    { mode: 'nuit', label: 'Nuit', icon: 'NUI' },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <TrafficCone size={18} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-slate-800">TRAFFIC BJ</h1>
            <p className="text-xs text-slate-400">Controle</p>
          </div>
        </div>
        <ConnectionBadge isOnline={isOnline} />
      </header>

      <div className="flex-1 p-4 flex flex-col">
        <div className="mb-4 text-center">
          <p className="text-xs text-slate-400 uppercase tracking-wider">Mode actif</p>
          <p className={`text-lg font-bold ${MODE_COLORS[currentMode].text}`}>
            {MODE_COLORS[currentMode].label}
          </p>
        </div>

        {!isOnline ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <WifiOff size={48} className="text-slate-300 mb-4" />
            <h2 className="text-lg font-bold text-slate-600 mb-2">Hors ligne</h2>
            <p className="text-sm text-slate-400">Verifiez votre connexion WiFi</p>
            <p className="text-xs text-slate-400 mt-2">Reconnexion automatique...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 flex-1">
            {scenarios.map((scenario) => (
              <MobileButton
                key={scenario.mode}
                mode={scenario.mode}
                label={scenario.label}
                icon={scenario.icon}
                isActive={currentMode === scenario.mode}
                onClick={(urgenceConfig) => handleModeChange(scenario.mode, urgenceConfig)}
                disabled={!isOnline}
              />
            ))}
          </div>
        )}
      </div>

      {toast && (
        <div className={`
          fixed bottom-4 left-4 right-4 p-4 rounded-xl shadow-lg text-center font-semibold text-sm
          ${toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}
        `}>
          {toast.message}
        </div>
      )}

      <footer className="bg-white border-t border-slate-200 px-4 py-3 text-center">
        <p className="text-xs text-slate-400">Hackathon Innovation 2026</p>
      </footer>
    </div>
  );
}
