import { useState, useEffect, useCallback } from "react";
import { API_ENDPOINTS, POLL_INTERVAL } from "../config";

/**
 * Hook personnalisé pour récupérer les données de trafic en temps réel
 * depuis le serveur Python (PC Linux)
 */
export function useTrafficData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch(API_ENDPOINTS.ETAT, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();
      setData(json);
      setConnected(true);
      setError(null);
    } catch (err) {
      setError(err.message);
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Premier appel immédiat
    fetchData();

    // Polling périodique
    const interval = setInterval(fetchData, POLL_INTERVAL);

    return () => clearInterval(interval);
  }, [fetchData]);

  return { data, loading, error, connected, refetch: fetchData };
}

/**
 * Hook pour changer de scénario (depuis le dashboard)
 */
export function useScenario() {
  const [changing, setChanging] = useState(false);

  const changeScenario = useCallback(async (scenarioName) => {
    setChanging(true);
    try {
      const response = await fetch(API_ENDPOINTS.SCENARIO, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario: scenarioName }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();
      return result.success;
    } catch (err) {
      console.error("Erreur changement scénario:", err);
      return false;
    } finally {
      setChanging(false);
    }
  }, []);

  return { changeScenario, changing };
}

/**
 * Hook pour déclencher une urgence
 */
export function useUrgence() {
  const [declenching, setDeclenching] = useState(false);

  const declencherUrgence = useCallback(async (carrefourId, direction) => {
    setDeclenching(true);
    try {
      const response = await fetch(API_ENDPOINTS.URGENCE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carrefour_id: carrefourId,
          direction: direction,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();
      return result.success;
    } catch (err) {
      console.error("Erreur urgence:", err);
      return false;
    } finally {
      setDeclenching(false);
    }
  }, []);

  return { declencherUrgence, declenching };
}
