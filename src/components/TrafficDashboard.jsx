import React from "react";
import { useTrafficData, useScenario, useUrgence } from "../hooks/useTrafficData";
import { SCENARIOS } from "../config";

/**
 * Composant principal du Dashboard TRAFFIQ BJ
 * Affiche l'état des 2 carrefours en temps réel
 */
export default function TrafficDashboard() {
  const { data, loading, error, connected } = useTrafficData();
  const { changeScenario, changing } = useScenario();
  const { declencherUrgence, declenching } = useUrgence();

  // Couleur selon la phase du feu
  const getPhaseColor = (phase) => {
    switch (phase) {
      case "VERT": return "#22c55e";
      case "JAUNE": return "#eab308";
      case "ROUGE": return "#ef4444";
      default: return "#6b7280";
    }
  };

  // Label en français
  const getPhaseLabel = (phase) => {
    switch (phase) {
      case "VERT": return "VERT";
      case "JAUNE": return "JAUNE";
      case "ROUGE": return "ROUGE";
      default: return "INCONNU";
    }
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500 mx-auto mb-4"></div>
          <p className="text-xl">Connexion au serveur TRAFFIQ BJ...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900 text-white">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <p className="text-xl text-red-400">Erreur de connexion</p>
          <p className="text-gray-400 mt-2">{error}</p>
          <p className="text-sm text-gray-500 mt-4">
            Vérifiez que le serveur Python tourne sur le PC Linux
          </p>
        </div>
      </div>
    );
  }

  const carrefours = data?.carrefours || {};
  const stats = data?.stats || {};
  const scenario = data?.scenario || "matin";

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      {/* En-tête */}
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-blue-400">🚦 TRAFFIQ BJ</h1>
            <p className="text-gray-400 mt-1">Dashboard de Supervision — Hackathon 2026</p>
          </div>
          <div className="text-right">
            <div className={`inline-flex items-center px-4 py-2 rounded-full ${
              connected ? "bg-green-900 text-green-300" : "bg-red-900 text-red-300"
            }`}>
              <div className={`w-3 h-3 rounded-full mr-2 ${
                connected ? "bg-green-400 animate-pulse" : "bg-red-400"
              }`}></div>
              {connected ? "Connecté" : "Déconnecté"}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Scénario actuel : <span className="font-bold text-blue-400">{scenario.toUpperCase()}</span>
            </p>
          </div>
        </div>
      </header>

      {/* Boutons de scénario */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-300 mb-3">Changer de scénario</h2>
        <div className="flex gap-3">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => changeScenario(s.id)}
              disabled={changing || scenario === s.id}
              className="px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50"
              style={{
                backgroundColor: scenario === s.id ? s.color : "#1e293b",
                border: `2px solid ${s.color}`,
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {/* Carrefours */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        {Object.values(carrefours).map((carrefour) => (
          <CarrefourCard
            key={carrefour.id}
            carrefour={carrefour}
            getPhaseColor={getPhaseColor}
            getPhaseLabel={getPhaseLabel}
            onUrgence={(dir) => declencherUrgence(carrefour.id, dir)}
            declenching={declenching}
          />
        ))}
      </div>

      {/* Statistiques */}
      <section className="bg-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-300 mb-4">📊 Statistiques Globales</h2>
        <div className="grid grid-cols-4 gap-4">
          <StatCard
            label="Temps d'attente moyen"
            value={`${stats.temps_attente_moyen?.toFixed(1) || 0}s`}
            color="#3b82f6"
          />
          <StatCard
            label="Véhicules détectés"
            value={stats.vehicules_total || 0}
            color="#22c55e"
          />
          <StatCard
            label="Cycles complétés"
            value={stats.cycles_completes || 0}
            color="#f59e0b"
          />
          <StatCard
            label="Efficacité"
            value={`${stats.efficacite_globale?.toFixed(0) || 0}%`}
            color="#8b5cf6"
          />
        </div>
      </section>
    </div>
  );
}

/**
 * Carte d'un carrefour
 */
function CarrefourCard({ carrefour, getPhaseColor, getPhaseLabel, onUrgence, declenching }) {
  const { id, axe_actif, phase, temps_restant, urgence, mode_degrade, voies } = carrefour;

  return (
    <div className={`bg-slate-800 rounded-xl p-6 border-2 ${
      urgence ? "border-red-500 animate-pulse" : mode_degrade ? "border-yellow-500" : "border-slate-700"
    }`}>
      {/* En-tête carrefour */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-bold">Carrefour {id}</h3>
        <div className="flex items-center gap-2">
          {urgence && (
            <span className="px-3 py-1 bg-red-900 text-red-300 rounded-full text-sm font-bold">
              🚨 URGENCE
            </span>
          )}
          {mode_degrade && (
            <span className="px-3 py-1 bg-yellow-900 text-yellow-300 rounded-full text-sm font-bold">
              ⚠️ DÉGRADÉ
            </span>
          )}
          <div
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: getPhaseColor(phase) }}
          ></div>
        </div>
      </div>

      {/* État du feu principal */}
      <div className="mb-4 p-4 rounded-lg bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm">Axe actif</p>
            <p className="text-xl font-bold">{axe_actif === "NS" ? "Nord-Sud" : "Est-Ouest"}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-400 text-sm">Phase</p>
            <p
              className="text-2xl font-bold"
              style={{ color: getPhaseColor(phase) }}
            >
              {getPhaseLabel(phase)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-sm">Temps restant</p>
            <p className="text-xl font-bold">{temps_restant}s</p>
          </div>
        </div>
      </div>

      {/* Voies */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {voies && Object.entries(voies).map(([direction, data]) => (
          <div key={direction} className="bg-slate-900 rounded-lg p-3 text-center">
            <p className="text-gray-400 text-xs">{direction}</p>
            <p className="text-lg font-bold">{data.densite} 🚗</p>
            <p className="text-xs text-gray-500">{data.attente}s attente</p>
          </div>
        ))}
      </div>

      {/* Boutons d'urgence */}
      <div className="flex gap-2">
        {["N", "S", "E", "O"].map((dir) => (
          <button
            key={dir}
            onClick={() => onUrgence(dir)}
            disabled={declenching || urgence}
            className="flex-1 py-2 bg-red-900 hover:bg-red-800 text-red-300 rounded-lg 
                       text-sm font-semibold transition-colors disabled:opacity-50"
          >
            Urgence {dir}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Carte de statistique
 */
function StatCard({ label, value, color }) {
  return (
    <div className="bg-slate-900 rounded-lg p-4 text-center">
      <p className="text-gray-400 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold" style={{ color }}>{value}</p>
    </div>
  );
}
