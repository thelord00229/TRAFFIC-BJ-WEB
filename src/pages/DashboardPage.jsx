import React, { useState } from 'react';
import { usePolling, postData } from '../hooks/usePolling.js';
import { MODE_COLORS } from '../config.js';
import MapCotonou from '../components/MapCotonou.jsx';
import SidebarLeft from '../components/SidebarLeft.jsx';
import KpiPanel from '../components/KpiPanel.jsx';
import LogPanel from '../components/LogPanel.jsx';
import StatsPanel from '../components/StatsPanel.jsx';
import TrafficLight from '../components/TrafficLight.jsx';
import ScenarioButton from '../components/ScenarioButton.jsx';
import ConnectionBadge from '../components/ConnectionBadge.jsx';
import { Clock, AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Page Dashboard principal (PC2)
 */
export default function DashboardPage() {
  const [activeView, setActiveView] = useState('overview');
  const [currentMode, setCurrentMode] = useState('matin');
  const [logs, setLogs] = useState([
    { timestamp: '14:30:00', message: 'Système démarré - Mode Matin activé', type: 'system', carrefour: 0 },
    { timestamp: '14:30:05', message: 'Carrefour 1 : Feu Nord-Sud au Vert', type: 'info', carrefour: 1 },
    { timestamp: '14:30:08', message: 'Carrefour 2 : Feu Est-Ouest au Rouge', type: 'info', carrefour: 2 },
  ]);

  // Polling des deux carrefours
  const { data: dataC1, isOnline: onlineC1 } = usePolling('/api/dashboard?carrefour=1', 1500);
  const { data: dataC2, isOnline: onlineC2 } = usePolling('/api/dashboard?carrefour=2', 1500);
  
  const isOnline = onlineC1 && onlineC2;

  // Changer de scénario
  const handleModeChange = async (mode) => {
    try {
      await postData('/api/force_mode', { mode });
      setCurrentMode(mode);
      setLogs(prev => [...prev, {
        timestamp: new Date().toLocaleTimeString('fr-FR'),
        message: `Mode changé : ${MODE_COLORS[mode].label}`,
        type: 'system',
        carrefour: 0,
      }]);
    } catch (err) {
      console.error('Erreur changement mode:', err);
    }
  };

  // Déduire l'état des 4 feux à partir de axe_actif + phase
  const getFeuEtat = (direction, axeActif, phase) => {
    if (phase === 'CLIGNOTE') return 'JAUNE';
    if (!axeActif || !phase) return 'ETEINT';
    
    const axes = {
      'N': 'NS', 'S': 'NS',
      'E': 'EO', 'O': 'EO'
    };
    
    if (axes[direction] === axeActif && phase === 'VERT') return 'VERT';
    if (axes[direction] === axeActif && phase === 'JAUNE') return 'JAUNE';
    return 'ROUGE';
  };

  // Rendu du détail d'un carrefour
  const renderCarrefourDetail = (data, num) => {
    if (!data) return (
      <div className="traffic-card p-8 text-center text-slate-400">
        <RefreshCw size={32} className="mx-auto mb-2 animate-spin" />
        <p>Chargement des données...</p>
      </div>
    );

    const axe = data.axe_actif || 'NS';
    const phase = data.phase || 'ROUGE';

    return (
      <div className="traffic-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800">Carrefour {num}</h2>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded-full text-xs font-bold ${
              phase === 'VERT' ? 'bg-green-100 text-green-700' :
              phase === 'ROUGE' ? 'bg-red-100 text-red-700' :
              'bg-yellow-100 text-yellow-700'
            }`}>
              {phase}
            </span>
            {!onlineC1 && num === 1 && (
              <span className="px-2 py-1 rounded-full text-xs bg-orange-100 text-orange-700 flex items-center gap-1">
                <AlertTriangle size={12} /> Déconnecté
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-4">
          <TrafficLight 
            direction="N" 
            etat={getFeuEtat('N', axe, phase)}
            densite={data.densite?.N || 0}
            alerte={data.alerte_police?.N || false}
          />
          <TrafficLight 
            direction="S" 
            etat={getFeuEtat('S', axe, phase)}
            densite={data.densite?.S || 0}
            alerte={data.alerte_police?.S || false}
          />
          <TrafficLight 
            direction="E" 
            etat={getFeuEtat('E', axe, phase)}
            densite={data.densite?.E || 0}
            alerte={data.alerte_police?.E || false}
          />
          <TrafficLight 
            direction="O" 
            etat={getFeuEtat('O', axe, phase)}
            densite={data.densite?.O || 0}
            alerte={data.alerte_police?.O || false}
          />
        </div>

        <div className="flex items-center justify-between text-sm text-slate-500 bg-slate-50 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <Clock size={16} />
            <span>Axe actif: <strong className="text-slate-700">{axe}</strong></span>
          </div>
          <div>
            Mode: <strong className="text-slate-700 capitalize">{data.mode || '—'}</strong>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen flex bg-slate-100 overflow-hidden">
      {/* Sidebar gauche */}
      <SidebarLeft 
        activeView={activeView} 
        onViewChange={setActiveView}
        stats={{ voitures: 842, motos: 405, bus: 23, urgences: 2 }}
      />

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-slate-800">Tableau de bord</h1>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${MODE_COLORS[currentMode].bg} text-white`}>
              {MODE_COLORS[currentMode].label}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <ConnectionBadge isOnline={isOnline} />
            <div className="text-sm text-slate-500 font-mono">
              {new Date().toLocaleTimeString('fr-FR')}
            </div>
          </div>
        </header>

        {/* Bannière hors ligne */}
        {!isOnline && (
          <div className="bg-red-50 border-b border-red-200 px-6 py-2 flex items-center gap-2 text-red-700 text-sm">
            <AlertTriangle size={16} />
            <span className="font-semibold">CONNEXION SERVEUR PERDUE</span>
            <span className="text-red-500">— Mode dégradé actif sur les carrefours (jaune clignotant)</span>
          </div>
        )}

        {/* Zone principale */}
        <div className="flex-1 flex overflow-hidden">
          {/* Centre : Carte ou détail */}
          <div className="flex-1 p-4 overflow-auto">
            {activeView === 'overview' ? (
              <div className="h-full flex flex-col gap-4">
                <MapCotonou 
                  dataC1={dataC1} 
                  dataC2={dataC2}
                  onCarrefourClick={(c) => setActiveView(c.id === 1 ? 'c1' : 'c2')}
                />
                <div className="grid grid-cols-2 gap-4">
                  {renderCarrefourDetail(dataC1, 1)}
                  {renderCarrefourDetail(dataC2, 2)}
                </div>
              </div>
            ) : activeView === 'c1' ? (
              <div className="space-y-4">
                <button 
                  onClick={() => setActiveView('overview')}
                  className="text-sm text-blue-600 hover:underline"
                >
                  ← Retour à la vue d'ensemble
                </button>
                {renderCarrefourDetail(dataC1, 1)}
                <StatsPanel dataC1={dataC1} dataC2={null} />
              </div>
            ) : activeView === 'c2' ? (
              <div className="space-y-4">
                <button 
                  onClick={() => setActiveView('overview')}
                  className="text-sm text-blue-600 hover:underline"
                >
                  ← Retour à la vue d'ensemble
                </button>
                {renderCarrefourDetail(dataC2, 2)}
                <StatsPanel dataC1={null} dataC2={dataC2} />
              </div>
            ) : (
              <StatsPanel dataC1={dataC1} dataC2={dataC2} />
            )}
          </div>

          {/* Panneau droit */}
          <div className="w-80 bg-white border-l border-slate-200 p-4 overflow-y-auto space-y-4">
            <KpiPanel dataC1={dataC1} dataC2={dataC2} mode={currentMode} />
            <LogPanel logs={logs.slice(-20)} />
          </div>
        </div>

        {/* Barre de contrôle en bas */}
        <div className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-600">Scénario:</span>
            {Object.entries(MODE_COLORS).map(([mode, config]) => (
              <ScenarioButton
                key={mode}
                mode={mode}
                label={config.label}
                isActive={currentMode === mode}
                onClick={() => handleModeChange(mode)}
                disabled={!isOnline}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleModeChange('matin')}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}