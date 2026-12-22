// Central API client. The backend URL and demo mode are runtime-configurable
// (Settings page / localStorage) so the frontend never needs a rebuild to repoint.
// Demo mode is DEFAULT until a real backend URL is set: every demo response is
// labelled demo and no page presents sample data as live blockchain data.
import { demoData } from "./demoData";

const LS = { api: "arb_api_url", demo: "arb_demo_mode", token: "arb_admin_token" };
export const getApiBase = () => (localStorage.getItem(LS.api) || import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
export const setApiBase = (u) => localStorage.setItem(LS.api, (u || "").trim().replace(/\/+$/, ""));
export const getAdminToken = () => localStorage.getItem(LS.token) || "";
export const setAdminToken = (t) => localStorage.setItem(LS.token, t || "");
export const isDemo = () => !getApiBase() || localStorage.getItem(LS.demo) === "true";
export const setDemoMode = (on) => localStorage.setItem(LS.demo_mode_ok, "1") || localStorage.setItem(LS.demo, on ? "true" : "false");

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function liveRequest(path, { method = "GET", body, params } = {}) {
  const base = getApiBase();
  if (!base) throw new ApiError("No backend URL configured. Set it in Settings.", 0);
  let url = base + path;
  if (params) {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== "" && v !== null));
    const qs = q.toString();
    if (qs) url += (url.includes("?") ? "&" : "?") + qs;
  }
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getAdminToken();
  if (token) headers["X-Admin-Token"] = token;
  let res;
  try {
    res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch (e) {
    throw new ApiError("Cannot reach the backend (" + base + "). Check the URL in Settings or the backend may be asleep.", 0);
  }
  if (res.status === 401 || res.status === 403) throw new ApiError("Not authorized: admin token missing or wrong (set it in Settings).", res.status);
  if (!res.ok) {
    let detail = "";
    try { const j = await res.json(); detail = j.detail || j.message || ""; } catch { /* ignore */ }
    throw new ApiError(detail || ("Backend error " + res.status), res.status);
  }
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { throw new ApiError("Backend returned an invalid response.", res.status); }
}

// Demo data covers every endpoint; each demo payload is flagged demo:true and
// consumers render a DEMO badge from it.
export async function api(path, opts = {}) {
  if (isDemo()) {
    await new Promise((r) => setTimeout(r, 180)); // small delay so loading states are real
    return demoData(path, opts);
  }
  return liveRequest(path, opts);
}

// Actions that change bot state always go to the real backend; in demo mode they
// are refused loudly instead of pretending.
export async function apiAction(path, body) {
  if (isDemo()) throw new ApiError("Demo mode: control actions are disabled. Connect a real backend in Settings to control the bot.", 400);
  return liveRequest(path, { method: "POST", body });
}
export async function apiPut(path, body) {
  if (isDemo()) throw new ApiError("Demo mode: settings are kept in this browser only. Connect a real backend in Settings to persist them.", 400);
  return liveRequest(path, { method: "PUT", body });
}
