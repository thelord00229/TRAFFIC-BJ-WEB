import { useCallback, useEffect, useRef, useState } from "react";
import { API_ENDPOINTS, POLL_INTERVAL } from "../config.js";
import { apiPost } from "../utils/api.js";

const TIMEOUT_MS = 3000;

async function fetchEtat() {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(API_ENDPOINTS.ETAT, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * État du serveur (poll /api/etat) + commandes (scénario, urgence, mode dégradé).
 * `notice` porte le dernier retour utilisateur : { type: "ok" | "error", message }.
 */
export function useTrafficData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const mounted = useRef(true);
  const noticeTimer = useRef(null);

  const refetch = useCallback(async () => {
    try {
      const next = await fetchEtat();
      if (!mounted.current) return;
      setData(next);
      setConnected(true);
      setError(null);
    } catch (err) {
      if (!mounted.current) return;
      setConnected(false);
      setError(err.name === "AbortError" ? "Serveur indisponible" : err.message);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  const flash = useCallback((type, message) => {
    setNotice({ type, message });
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => mounted.current && setNotice(null), 3500);
  }, []);

  const run = useCallback(
    async (path, body, okMessage) => {
      setBusy(true);
      try {
        await apiPost(path, body);
        flash("ok", okMessage);
        await refetch();
        return true;
      } catch (err) {
        flash("error", err.message);
        return false;
      } finally {
        if (mounted.current) setBusy(false);
      }
    },
    [flash, refetch],
  );

  // Urgence « vision » : un extrait est injecté sur la voie, le serveur le détecte puis adapte les feux.
  const triggerUrgence = useCallback(
    (carrefourId, direction) =>
      run("/api/urgence/simuler", { carrefour_id: Number(carrefourId), direction }, `Véhicule d'urgence injecté sur C${carrefourId}-${direction}`),
    [run],
  );
  // Urgence directe (comme le bouton physique de l'ESP32), sans passer par la détection.
  const forcerUrgence = useCallback(
    (carrefourId, direction) =>
      run("/api/urgence", { carrefour_id: Number(carrefourId), direction }, `Urgence forcée C${carrefourId}-${direction}`),
    [run],
  );
  const changeScenario = useCallback(
    (scenario) => run("/api/scenario", { scenario }, `Scénario « ${scenario} » activé`),
    [run],
  );
  const setDegrade = useCallback(
    (actif) => run("/api/degrade", { actif }, actif ? "Mode dégradé activé" : "Mode dégradé désactivé"),
    [run],
  );

  useEffect(() => {
    mounted.current = true;
    refetch();
    const id = window.setInterval(refetch, POLL_INTERVAL);
    return () => {
      mounted.current = false;
      window.clearInterval(id);
      window.clearTimeout(noticeTimer.current);
    };
  }, [refetch]);

  return { data, loading, error, connected, busy, notice, refetch, triggerUrgence, forcerUrgence, changeScenario, setDegrade };
}
