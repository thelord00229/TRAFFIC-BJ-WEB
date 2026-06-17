import React from "react";
import { Siren } from "lucide-react";
import { MODE_COLORS } from "../config";
import { useTrafficData } from "../hooks/useTrafficData";
import {
  DIRECTIONS,
  formatSeconds,
  getDirectionalLight,
  getPhaseColorHex,
  getUrgenceLabel,
} from "../utils/trafficLights";

export default function TrafficDashboard() {
  const {
    data,
    loading,
    error,
    connected,
    triggerUrgence,
    urgenceLoading,
  } = useTrafficData();

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500 mx-auto mb-4" />
          <p className="text-xl">Connexion au serveur TRAFFIQ BJ...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900 text-white">
        <div className="text-center">
          <p className="text-xl text-red-400">Erreur de connexion</p>
          <p className="text-gray-400 mt-2">{error}</p>
          <p className="text-sm text-gray-500 mt-4">
            Verifiez que le serveur Python tourne sur le PC Linux
          </p>
        </div>
      </div>
    );
  }

  const carrefours = data?.carrefours || {};
  const stats = data?.stats || {};
  const scenario = data?.scenario || "matin";
  const scenarioConfig = MODE_COLORS[scenario] ?? MODE_COLORS.matin;

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-blue-400">TRAFFIQ BJ</h1>
            <p className="text-gray-400 mt-1">Dashboard de supervision</p>
          </div>
          <div className="text-right">
            <div className={`inline-flex items-center px-4 py-2 rounded-full ${
              connected ? "bg-green-900 text-green-300" : "bg-red-900 text-red-300"
            }`}>
              <div className={`w-3 h-3 rounded-full mr-2 ${
                connected ? "bg-green-400 animate-pulse" : "bg-red-400"
              }`} />
              {connected ? "Connecte" : "Deconnecte"}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Scenario actuel :{" "}
              <span className={`font-bold ${scenarioConfig.text}`}>{scenario.toUpperCase()}</span>
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-6 mb-8">
        {Object.values(carrefours).map((carrefour) => (
          <CarrefourCard
            key={carrefour.id}
            carrefour={carrefour}
            onUrgence={(dir) => triggerUrgence(carrefour.id, dir)}
            urgenceLoading={urgenceLoading}
          />
        ))}
      </div>

      <section className="bg-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-300 mb-4">Statistiques globales</h2>
        <div className="grid grid-cols-4 gap-4">
          <StatCard
            label="Temps d'attente moyen"
            value={`${stats.temps_attente_moyen?.toFixed(1) || 0}s`}
            color="#3b82f6"
          />
          <StatCard
            label="Vehicules detectes"
            value={stats.vehicules_total || 0}
            color="#22c55e"
          />
          <StatCard
            label="Cycles completes"
            value={stats.cycles_completes || 0}
            color="#f59e0b"
          />
          <StatCard
            label="Efficacite"
            value={`${stats.efficacite_globale?.toFixed(0) || 0}%`}
            color="#8b5cf6"
          />
        </div>
      </section>
    </div>
  );
}

function CarrefourCard({ carrefour, onUrgence, urgenceLoading }) {
  const { id, urgence, mode_degrade, voies } = carrefour;
  const urgenceLabel = getUrgenceLabel(carrefour);
  const lights = Object.fromEntries(
    DIRECTIONS.map((direction) => [direction, getDirectionalLight(carrefour, direction)]),
  );

  return (
    <div className={`bg-slate-800 rounded-xl p-6 border-2 ${
      urgence ? "border-red-500 animate-pulse" : mode_degrade ? "border-yellow-500" : "border-slate-700"
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-bold">Carrefour {id}</h3>
        <div className="flex items-center gap-2">
          {urgenceLabel && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-900 text-red-300 rounded-full text-sm font-bold">
              <Siren size={14} /> {urgenceLabel}
            </span>
          )}
          {mode_degrade && (
            <span className="px-3 py-1 bg-yellow-900 text-yellow-300 rounded-full text-sm font-bold">
              DEGRADE
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        {DIRECTIONS.map((direction) => (
          <div key={direction} className="rounded-lg bg-slate-900 p-3 text-center">
            <p className="text-gray-400 text-xs">{direction}</p>
            <div
              className="mx-auto my-2 h-8 w-8 rounded-full border-2 border-white/20"
              style={{ backgroundColor: getPhaseColorHex(lights[direction].phase) }}
            />
            <p className="text-sm font-bold" style={{ color: getPhaseColorHex(lights[direction].phase) }}>
              {lights[direction].phase}
            </p>
            <p className="text-lg font-bold tabular-nums">
              {formatSeconds(lights[direction].temps_restant)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        {DIRECTIONS.map((direction) => (
          <div key={direction} className="bg-slate-900 rounded-lg p-3 text-center">
            <p className="text-gray-400 text-xs">{direction}</p>
            <p className="text-lg font-bold">{voies?.[direction]?.densite ?? 0}</p>
            <p className="text-xs text-gray-500">{voies?.[direction]?.attente ?? 0}s attente</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {DIRECTIONS.map((dir) => (
          <button
            key={dir}
            onClick={() => onUrgence(dir)}
            disabled={urgenceLoading}
            className="flex-1 py-2 bg-red-900 hover:bg-red-800 text-red-300 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
          >
            Urgence {dir}
          </button>
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="bg-slate-900 rounded-lg p-4 text-center">
      <p className="text-gray-400 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold" style={{ color }}>{value}</p>
    </div>
  );
}
