import { useCallback, useEffect, useRef, useState } from "react";
import { API_ENDPOINTS, POLL_INTERVAL } from "../config.js";

const REQUEST_TIMEOUT_MS = 3000;

async function fetchJson(url, options = {}) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Recupere l'etat global du serveur Flask toutes les 2 secondes.
 * Expose loading, error et connected pour piloter l'interface.
 */
export function useTrafficData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const [urgenceLoading, setUrgenceLoading] = useState(false);
  const [urgenceError, setUrgenceError] = useState(null);
  const mountedRef = useRef(true);

  const fetchTrafficData = useCallback(async () => {
    try {
      const nextData = await fetchJson(API_ENDPOINTS.ETAT);

      if (!mountedRef.current) return;

      setData(nextData);
      setConnected(true);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;

      setConnected(false);
      setError(err.name === "AbortError" ? "Serveur indisponible" : err.message);
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const triggerUrgence = useCallback(
    async (carrefourId, direction) => {
      setUrgenceLoading(true);
      setUrgenceError(null);

      try {
        await fetchJson(API_ENDPOINTS.URGENCE, {
          method: "POST",
          body: JSON.stringify({
            carrefour_id: Number(carrefourId),
            direction,
          }),
        });

        await fetchTrafficData();
        return true;
      } catch (err) {
        const message = err.name === "AbortError" ? "Serveur indisponible" : err.message;
        setUrgenceError(message);
        return false;
      } finally {
        setUrgenceLoading(false);
      }
    },
    [fetchTrafficData],
  );

  useEffect(() => {
    mountedRef.current = true;
    fetchTrafficData();

    const intervalId = window.setInterval(fetchTrafficData, POLL_INTERVAL);

    return () => {
      mountedRef.current = false;
      window.clearInterval(intervalId);
    };
  }, [fetchTrafficData]);

  return {
    data,
    loading,
    error,
    connected,
    refetch: fetchTrafficData,
    triggerUrgence,
    urgenceLoading,
    urgenceError,
  };
}
