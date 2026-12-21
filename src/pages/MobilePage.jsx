import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, ScanEye, ShieldAlert, Siren, TrafficCone, WifiOff } from "lucide-react";
import { MODE_COLORS } from "../config.js";
import { useTrafficData } from "../hooks/useTrafficData.js";
import ConnectionBadge from "../components/ConnectionBadge.jsx";
import { DIRECTIONS } from "../utils/trafficLights.js";

const SCENARIOS = ["matin", "pointe", "nuit", "urgence"];
const NAMES = { N: "Nord", S: "Sud", E: "Est", O: "Ouest" };

export default function MobilePage() {
  const { data, connected, loading, busy, notice, triggerUrgence, forcerUrgence, changeScenario, setDegrade } = useTrafficData();
  const [carrefour, setCarrefour] = useState(1);
  const [forcer, setForcer] = useState(false);
  const det = data?.detection_urgence;
  const last = Object.entries(det?.voies ?? {}).sort((a, b) => b[1].debut - a[1].debut)[0];
  const recent = last && Date.now() / 1000 - last[1].debut < 40 ? last : null;
  const lancer = (d) => (forcer || det?.erreur ? forcerUrgence : triggerUrgence)(carrefour, d);
  const scenario = data?.scenario ?? "matin";
  const degrade = Boolean(data?.mode_degrade);
  const off = !connected || busy;

  return (
    <div className="flex min-h-screen flex-col bg-[#060a13] text-slate-200">
      <header className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600"><TrafficCone size={18} className="text-white" /></div>
          <div><h1 className="text-sm font-bold text-white">TRAFFIQ BJ</h1><p className="text-[11px] text-slate-500">Télécommande</p></div>
        </div>
        <ConnectionBadge isOnline={connected} isLoading={loading} />
      </header>

      {!connected && !loading ? (
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
          <WifiOff size={44} className="mb-4 text-slate-600" />
          <h2 className="text-lg font-semibold text-slate-300">Serveur injoignable</h2>
          <p className="mt-1 text-sm text-slate-500">Vérifie le WiFi. Reconnexion automatique…</p>
        </div>
      ) : (
        <div className="flex-1 space-y-6 p-4">
          <section>
            <h2 className="card-title mb-3">Scénario</h2>
            <div className="grid grid-cols-2 gap-3">
              {SCENARIOS.map((id) => {
                const m = MODE_COLORS[id]; const active = scenario === id;
                return (
                  <button key={id} disabled={off} onClick={() => !active && changeScenario(id)}
                    className={`card p-4 text-left transition active:scale-[0.98] disabled:opacity-50 ${active ? "!border-transparent" : ""}`}
                    style={active ? { background: m.accent, color: "#020617" } : undefined}>
                    <div className="text-base font-bold">{m.label}</div>
                    <div className={`mt-0.5 text-xs ${active ? "text-slate-800" : "text-slate-500"}`}>{m.desc}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="card-title mb-3">Urgence — véhicule prioritaire</h2>
            <div className="card space-y-3 p-4">
              <div className="grid grid-cols-2 gap-2">
                {[1, 2].map((c) => (
                  <button key={c} onClick={() => setCarrefour(c)} className={`btn ${carrefour === c ? "!border-sky-400/50 !bg-sky-400/15 !text-sky-200" : ""}`}>Carrefour {c}</button>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                Choisis la voie : un extrait de véhicule d'urgence y est injecté, le serveur le détecte puis adapte les feux.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DIRECTIONS.map((d) => (
                  <button key={d} disabled={off} onClick={() => lancer(d)} className="btn btn-danger !py-4 text-base font-bold">
                    <Siren size={18} /> {NAMES[d]}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-400">
                <input type="checkbox" checked={forcer || Boolean(det?.erreur)} disabled={Boolean(det?.erreur)} onChange={(e) => setForcer(e.target.checked)} />
                Forcer sans détection (comme le bouton physique)
              </label>
              {det && !det.pret && !det.erreur && <p className="text-xs text-amber-300">Détecteur en cours de chargement…</p>}
              {det?.erreur && <p className="text-xs text-amber-300">Détecteur indisponible : urgence directe uniquement.</p>}
              {recent && (
                <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${recent[1].statut === "confirme" ? "border-red-400/30 bg-red-500/10 text-red-200" : recent[1].statut === "analyse" ? "border-sky-400/30 bg-sky-500/10 text-sky-200" : "border-white/10 text-slate-400"}`}>
                  <ScanEye size={14} className={recent[1].statut === "analyse" ? "animate-pulse" : ""} />
                  {recent[1].statut === "analyse" && `Analyse de ${recent[0].replace("_", "-")}… confiance ${recent[1].conf}`}
                  {recent[1].statut === "confirme" && `Véhicule d'urgence détecté sur ${recent[0].replace("_", "-")} (${recent[1].conf}) — feux adaptés`}
                  {recent[1].statut === "non_detecte" && `Aucun véhicule d'urgence confirmé sur ${recent[0].replace("_", "-")}`}
                </div>
              )}
            </div>
          </section>

          <button disabled={off} onClick={() => setDegrade(!degrade)} className={`btn w-full !py-3 ${degrade ? "!border-amber-400/40 !bg-amber-400/15 !text-amber-200" : ""}`}>
            <ShieldAlert size={16} /> {degrade ? "Désactiver le mode dégradé" : "Activer le mode dégradé"}
          </button>
        </div>
      )}

      {notice && (
        <div role="status" className={`fixed inset-x-4 bottom-4 flex items-center justify-center gap-2 rounded-xl p-4 text-sm font-semibold shadow-2xl ${notice.type === "ok" ? "bg-emerald-500 text-emerald-950" : "bg-red-500 text-white"}`}>
          {notice.type === "ok" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />} {notice.message}
        </div>
      )}
    </div>
  );
}
