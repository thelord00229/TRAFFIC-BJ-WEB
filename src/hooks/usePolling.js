import { useState, useEffect, useRef, useCallback } from 'react';
import { API_BASE } from '../config.js';

/**
 * Hook de polling HTTP vers le serveur Flask
 * @param {string} endpoint - URL relative (ex: /api/dashboard?carrefour=1)
 * @param {number} interval - ms entre chaque requête (défaut: 1500)
 * @param {object} options - fetch options (method, body, etc.)
 */
export function usePolling(endpoint, interval = 1500, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const intervalRef = useRef(null);

  const fetchData = useCallback(async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();
      setData(result);
      setIsOnline(true);
      setError(null);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
        setIsOnline(false);
      }
    } finally {
      setLoading(false);
    }
  }, [endpoint, options]);

  useEffect(() => {
    // Premier fetch immédiat
    fetchData();
    
    // Polling
    intervalRef.current = setInterval(fetchData, interval);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData, interval]);

  return { data, loading, error, isOnline, refetch: fetchData };
}

/**
 * Hook pour envoyer une requête POST
 */
export async function postData(endpoint, body) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.error('POST error:', err);
    throw err;
  }
}