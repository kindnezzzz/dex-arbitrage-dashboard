// Real-time updates. When a backend URL is set we open a WebSocket at
// ws(s)://host/ws and fall back to periodic polling of the REST endpoints if
// the socket fails (free Render plans sleep, so polling is the safer default).
import { getApiBase, isDemo } from "./api";

export function connectSocket(onMessage, onStatus) {
  if (isDemo()) { onStatus && onStatus("demo"); return () => {}; }
  const base = getApiBase();
  const url = base.replace(/^http/, "ws") + "/ws";
  let ws = null, closed = false, timer = null;
  try { ws = new WebSocket(url); } catch { onStatus && onStatus("polling"); return () => {}; }
  ws.onopen = () => onStatus && onStatus("live");
  ws.onmessage = (e) => { try { onMessage(JSON.parse(e.data)); } catch { /* ignore */ } };
  ws.onclose = () => { if (!closed) { onStatus && onStatus("polling"); timer = setInterval(() => onMessage({ type: "poll" }), 15000); } };
  ws.onerror = () => { try { ws.close(); } catch { /* ignore */ } };
  return () => { closed = true; if (timer) clearInterval(timer); try { ws && ws.close(); } catch { /* ignore */ } };
}
