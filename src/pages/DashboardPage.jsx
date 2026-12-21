import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { MODE_COLORS } from "../config.js";
import { useTrafficData } from "../hooks/useTrafficData.js";
import MapCotonou from "../components/MapCotonou.jsx";
import SidebarLeft from "../components/SidebarLeft.jsx";
import KpiPanel from "../components/KpiPanel.jsx";
import LogPanel from "../components/LogPanel.jsx";
import StatsPanel from "../components/StatsPanel.jsx";
import CamerasPanel from "../components/CamerasPanel.jsx";
import IntersectionCard from "../components/IntersectionCard.jsx";
import ScenarioSwitch from "../components/ScenarioSwitch.jsx";
import ConnectionBadge from "../components/ConnectionBadge.jsx";
import { DIRECTIONS, formatSeconds, getDirectionalLight } from "../utils/trafficLights.js";

const TITLES = { overview: "Vue d'ensemble", c1: "Carrefour 1", c2: "Carrefour 2", cameras: "Caméras", stats: "Statistiques" };

export default function DashboardPage() {
  const [view, setView] = useState("overview");
  const { data, loading, error, connected, busy, notice, triggerUrgence, changeScenario, setDegrade } = useTrafficData();

  const dataC1 = data?.carrefours?.["1"] ?? null;
  const dataC2 = data?.carrefours?.["2"] ?? null;
  const stats = data?.stats ?? {};
  const scenario = data?.scenario ?? "matin";
  const degrade = Boolean(data?.mode_degrade);
  const cannot = !connected || busy;

  const logs = useMemo(() => {
    const out = [];
    const t = new Date().toLocaleTimeString("fr-FR");
    if (error) out.push({ timestamp: t, message: `Connexion serveur perdue : ${error}`, type: "alerte", carrefour: 0 });
    if (data) out.push({ timestamp: t, message: `Scénario « ${scenario} »${degrade ? " · mode dégradé global" : ""}`, type: "system", carrefour: 0 });
    Object.entries(data?.detection_urgence?.voies ?? {}).forEach(([key, v]) => {
      if (v.statut === "confirme" || v.statut === "non_detecte") {
        out.push({
          timestamp: new Date((v.fin ?? v.confirme_a ?? v.debut) * 1000).toLocaleTimeString("fr-FR"),
          message: v.statut === "confirme" ? `Véhicule d'urgence détecté sur ${key.replace("_", "-")} (conf ${v.conf})` : `Aucun véhicule d'urgence confirmé sur ${key.replace("_", "-")}`,
          type: v.statut === "confirme" ? "urgence" : "info",
          carrefour: Number(key[1]),
        });
      }
    });
    [dataC1, dataC2].filter(Boolean).forEach((c) => {
      const lights = DIRECTIONS.map((d) => {
        const f = getDirectionalLight(c, d);
        return `${d} ${f.phase.toLowerCase()} ${formatSeconds(f.temps_restant)}`;
      }).join(" · ");
      out.push({ timestamp: t, message: lights, type: c.urgence ? "urgence" : c.mode_degrade ? "alerte" : "info", carrefour: c.id });
    });
    return out;
  }, [data, dataC1, dataC2, error, scenario, degrade]);

  const card = (c, n) => (loading && !c ? <div className="card h-72 animate-pulse" /> : <IntersectionCard carrefour={c} num={n} onUrgence={triggerUrgence} disabled={cannot} detection={data?.detection_urgence} />);

  return (
    <div className="flex min-h-screen flex-col bg-[#060a13] lg:h-screen lg:flex-row lg:overflow-hidden">
      <SidebarLeft activeView={view} onViewChange={setView} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-white">{TITLES[view]}</h1>
            <span className="hidden rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-950 sm:inline" style={{ background: (MODE_COLORS[scenario] ?? MODE_COLORS.matin).accent }}>
              {(MODE_COLORS[scenario] ?? MODE_COLORS.matin).label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ScenarioSwitch current={scenario} onChange={changeScenario} disabled={cannot} />
            <button className={`btn ${degrade ? "!border-amber-400/40 !bg-amber-400/15 !text-amber-200" : ""}`} disabled={cannot} onClick={() => setDegrade(!degrade)} title="Bascule tous les carrefours en jaune clignotant">
              <ShieldAlert size={15} /> Mode dégradé
            </button>
            <ConnectionBadge isOnline={connected} isLoading={loading} />
          </div>
        </header>

        {!connected && !loading && (
          <div className="flex items-center gap-2 border-b border-red-500/20 bg-red-500/10 px-6 py-2 text-sm text-red-300">
            <AlertTriangle size={16} /> <strong>Connexion serveur perdue</strong>{error && <span className="text-red-400/80">· {error}</span>}
          </div>
        )}
        {degrade && (
          <div className="flex items-center gap-2 border-b border-amber-400/20 bg-amber-400/10 px-6 py-2 text-sm text-amber-200">
            <AlertTriangle size={16} /> <strong>Mode dégradé global actif</strong> · les feux clignotent en jaune
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {view === "overview" && (
            <div className="space-y-4">
              <KpiPanel dataC1={dataC1} dataC2={dataC2} stats={stats} />
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <div className="xl:col-span-2">
                  <MapCotonou dataC1={dataC1} dataC2={dataC2} onCarrefourClick={(c) => setView(c.id === 1 ? "c1" : "c2")} />
                </div>
                <LogPanel logs={logs} />
              </div>
              <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">{card(dataC1, 1)}{card(dataC2, 2)}</div>
            </div>
          )}
          {view === "c1" && <div className="mx-auto max-w-3xl space-y-4">{card(dataC1, 1)}<StatsPanel dataC1={dataC1} dataC2={null} stats={stats} /></div>}
          {view === "c2" && <div className="mx-auto max-w-3xl space-y-4">{card(dataC2, 2)}<StatsPanel dataC1={null} dataC2={dataC2} stats={stats} /></div>}
          {view === "cameras" && <CamerasPanel />}
          {view === "stats" && <StatsPanel dataC1={dataC1} dataC2={dataC2} stats={stats} />}
        </main>
      </div>

      {notice && (
        <div role="status" className={`fixed bottom-5 right-5 z-[1000] flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl ${notice.type === "ok" ? "border-emerald-400/30 bg-emerald-950/90 text-emerald-200" : "border-red-400/30 bg-red-950/90 text-red-200"}`}>
          {notice.type === "ok" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />} {notice.message}
        </div>
      )}
    </div>
  );
}
