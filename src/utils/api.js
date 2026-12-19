import { API_BASE_URL } from "../config.js";

const KEY = "traffiq_token";

export const getToken = () => localStorage.getItem(KEY) || "";
export const clearToken = () => localStorage.removeItem(KEY);

/** POST authentifié (jeton Bearer demandé une fois, gardé dans le navigateur). */
export async function apiPost(path, body) {
  let token = getToken();
  if (!token) {
    token = window.prompt("Jeton TRAFFIQ (affiché au démarrage du serveur) :") || "";
    if (!token) throw new Error("Jeton requis");
    localStorage.setItem(KEY, token);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3000);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    if (response.status === 401) {
      clearToken();
      throw new Error("Jeton refusé");
    }
    const json = await response.json().catch(() => ({}));
    if (!response.ok || json.success === false) throw new Error(json.error || `HTTP ${response.status}`);
    return json;
  } catch (err) {
    throw err.name === "AbortError" ? new Error("Serveur indisponible") : err;
  } finally {
    window.clearTimeout(timer);
  }
}
