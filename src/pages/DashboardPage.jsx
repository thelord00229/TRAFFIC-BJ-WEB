import React, { useMemo, useState } from "react";
import { AlertTriangle, Clock, RefreshCw, Siren } from "lucide-react";
import { API_BASE_URL, MODE_COLORS } from "../config.js";
import { useTrafficData } from "../hooks/useTrafficData.js";
import MapCotonou from "../components/MapCotonou.jsx";
import SidebarLeft from "../components/SidebarLeft.jsx";
import KpiPanel from "../components/KpiPanel.jsx";
import LogPanel from "../components/LogPanel.jsx";
import StatsPanel from "../components/StatsPanel.jsx";
import TrafficLight from "../components/TrafficLight.jsx";
import ConnectionBadge from "../components/ConnectionBadge.jsx";
import {
  DIRECTIONS,
  formatSeconds,
  getDirectionalLight,
  getPhaseBadgeClass,
  getPhaseTextClass,
  getUrgenceLabel,
} from "../utils/trafficLights.js";

/**
 * Page Dashboard principal (PC Windows).
 */
export default function DashboardPage() {
  const [activeView, setActiveView] = useState("overview");
  const {
    data,
    loading,
    error,
    connected,
    triggerUrgence,
    urgenceLoading,
    urgenceError,
  } = useTrafficData();

  const dataC1 = data?.carrefours?.["1"] ?? null;
  const dataC2 = data?.carrefours?.["2"] ?? null;
  const stats = data?.stats ?? {};
  const scenario = data?.scenario ?? "matin";
  const scenarioConfig = MODE_COLORS[scenario] ?? MODE_COLORS.matin;

  const logs = useMemo(() => {
    const entries = [];

    if (data?.timestamp) {
      entries.push({
        timestamp: new Date(data.timestamp * 1000).toLocaleTimeString("fr-FR"),
        message: `Etat serveur recu - scenario ${scenario}`,
        type: "system",
        carrefour: 0,
      });
    }

    [dataC1, dataC2].filter(Boolean).forEach((carrefour) => {
      const lightSummary = DIRECTIONS.map((direction) => {
        const feu = getDirectionalLight(carrefour, direction);
        return `${direction}:${feu.phase} ${formatSeconds(feu.temps_restant)}`;
      }).join(" ");

      entries.push({
        timestamp: new Date().toLocaleTimeString("fr-FR"),
        message: `Carrefour ${carrefour.id} : ${lightSummary}`,
        type: carrefour.urgence ? "urgence" : carrefour.mode_degrade ? "alerte" : "info",
        carrefour: carrefour.id,
      });
    });

    if (error) {
      entries.push({
        timestamp: new Date().toLocaleTimeString("fr-FR"),
        message: `Connexion serveur perdue : ${error}`,
        type: "alerte",
        carrefour: 0,
      });
    }

    if (urgenceError) {
      entries.push({
        timestamp: new Date().toLocaleTimeString("fr-FR"),
        message: `Urgence non envoyee : ${urgenceError}`,
        type: "alerte",
        carrefour: 0,
      });
    }

    return entries;
  }, [data?.timestamp, dataC1, dataC2, error, scenario, urgenceError]);

  const renderCarrefourDetail = (carrefour, num) => {
    if (loading && !carrefour) {
      return (
        <div className="traffic-card p-8 text-center text-slate-400">
          <RefreshCw size={32} className="mx-auto mb-2 animate-spin" />
          <p>Chargement des donnees serveur...</p>
        </div>
      );
    }

    if (!carrefour) {
      return (
        <div className="traffic-card p-8 text-center text-slate-400">
          <AlertTriangle size={32} className="mx-auto mb-2 text-red-500" />
          <p>Carrefour {num} indisponible</p>
        </div>
      );
    }

    const lights = Object.fromEntries(
      DIRECTIONS.map((direction) => [direction, getDirectionalLight(carrefour, direction)]),
    );
    const urgenceLabel = getUrgenceLabel(carrefour);

    return (
      <div className="traffic-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800">Carrefour {num}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
              Feux detailles
            </span>
            {urgenceLabel && (
              <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-700 flex items-center gap-1">
                <Siren size={12} /> {urgenceLabel}
              </span>
            )}
            {carrefour.mode_degrade && (
              <span className="px-2 py-1 rounded-full text-xs bg-orange-100 text-orange-700 flex items-center gap-1">
                <AlertTriangle size={12} /> Degrade
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
          {DIRECTIONS.map((direction) => (
            <TrafficLight
              key={direction}
              direction={direction}
              etat={lights[direction].phase}
              tempsRestant={lights[direction].temps_restant}
              densite={carrefour.voies?.[direction]?.densite ?? 0}
              attente={carrefour.voies?.[direction]?.attente ?? 0}
              total={carrefour.voies?.[direction]?.total ?? 0}
              alerte={carrefour.urgence}
            />
          ))}
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2 mb-4">
          {DIRECTIONS.map((direction) => (
            <button
              key={direction}
              onClick={() => triggerUrgence(num, direction)}
              disabled={!connected || urgenceLoading}
              className="flex items-center justify-center gap-1 rounded-lg bg-red-50 px-2 py-2 text-xs font-bold text-red-700 border border-red-100 hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Siren size={14} />
              {direction}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-2 text-sm text-slate-500 bg-slate-50 rounded-lg p-3">
          {DIRECTIONS.map((direction) => (
            <div key={direction} className="flex items-center justify-between gap-2 min-w-0">
              <span className="font-semibold text-slate-600">{direction}</span>
              <span className={`font-bold ${getPhaseTextClass(lights[direction].phase)}`}>
                {lights[direction].phase}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold tabular-nums ${getPhaseBadgeClass(lights[direction].phase)}`}>
                {formatSeconds(lights[direction].temps_restant)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-sm text-slate-500 bg-slate-50 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <Clock size={16} />
            <span>
              Source: <strong className="text-slate-700">{carrefour.feux ? "feux par direction" : "fallback axe actif"}</strong>
            </span>
          </div>
          <div>
            Axe serveur: <strong className="text-slate-700">{carrefour.axe_actif || "-"}</strong>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col lg:flex-row bg-slate-100 lg:overflow-hidden">
      <SidebarLeft
        activeView={activeView}
        onViewChange={setActiveView}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <h1 className="text-xl font-bold text-slate-800">Tableau de bord</h1>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${scenarioConfig.bg} text-white`}>
              Scenario: {scenarioConfig.label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <ConnectionBadge isOnline={connected} isLoading={loading} />
            <div className="text-sm text-slate-500 font-mono">
              {data?.timestamp
                ? new Date(data.timestamp * 1000).toLocaleTimeString("fr-FR")
                : new Date().toLocaleTimeString("fr-FR")}
            </div>
          </div>
        </header>

        {!connected && (
          <div className="bg-red-50 border-b border-red-200 px-4 sm:px-6 py-2 flex flex-wrap items-center gap-2 text-red-700 text-sm">
            <AlertTriangle size={16} />
            <span className="font-semibold">CONNEXION SERVEUR PERDUE</span>
            {error && <span className="text-red-500">- {error}</span>}
          </div>
        )}

        {data?.mode_degrade && (
          <div className="bg-orange-50 border-b border-orange-200 px-4 sm:px-6 py-2 flex items-center gap-2 text-orange-700 text-sm">
            <AlertTriangle size={16} />
            <span className="font-semibold">MODE DEGRADE GLOBAL ACTIF</span>
          </div>
        )}

        <div className="flex-1 flex flex-col 2xl:flex-row lg:overflow-hidden">
          <div className="flex-1 p-3 sm:p-4 overflow-auto min-w-0">
            {activeView === "overview" ? (
              <div className="min-h-full flex flex-col gap-4">
                <MapCotonou
                  dataC1={dataC1}
                  dataC2={dataC2}
                  onCarrefourClick={(c) => setActiveView(c.id === 1 ? "c1" : "c2")}
                />
                <div className="grid grid-cols-1 2xl:grid-cols-2 gap-4">
                  {renderCarrefourDetail(dataC1, 1)}
                  {renderCarrefourDetail(dataC2, 2)}
                </div>
              </div>
            ) : activeView === "c1" ? (
              <div className="space-y-4">
                <button
                  onClick={() => setActiveView("overview")}
                  className="text-sm text-blue-600 hover:underline"
                >
                  Retour a la vue d'ensemble
                </button>
                {renderCarrefourDetail(dataC1, 1)}
                <StatsPanel dataC1={dataC1} dataC2={null} stats={stats} />
              </div>
            ) : activeView === "c2" ? (
              <div className="space-y-4">
                <button
                  onClick={() => setActiveView("overview")}
                  className="text-sm text-blue-600 hover:underline"
                >
                  Retour a la vue d'ensemble
                </button>
                {renderCarrefourDetail(dataC2, 2)}
                <StatsPanel dataC1={null} dataC2={dataC2} stats={stats} />
              </div>
            ) : (
              <StatsPanel dataC1={dataC1} dataC2={dataC2} stats={stats} />
            )}
          </div>

          <div className="w-full 2xl:w-80 bg-white border-t 2xl:border-t-0 2xl:border-l border-slate-200 p-3 sm:p-4 2xl:overflow-y-auto space-y-4">
            <KpiPanel dataC1={dataC1} dataC2={dataC2} stats={stats} />
            <LogPanel logs={logs.slice(-20)} />
          </div>
        </div>

        <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm text-slate-600 break-words">
            Changement de scenario disponible sur la telecommande serveur:{" "}
            <strong>{API_BASE_URL}/telecommande</strong>
          </span>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200"
          >
            Recharger
          </button>
        </div>
      </div>
    </div>
  );
}
