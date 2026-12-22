import React, { useState } from "react";
import { apiAction } from "../services/api";
import Page from "../components/Page";
import { Loading, ErrorBox, StatusBadge } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { ago } from "../services/formatters";

export default function BotControls() {
  const status = useFetch("/api/status");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(null);
  const [confirmLive, setConfirmLive] = useState(false);

  async function act(path, label, body) {
    setBusy(label); setMsg(null);
    try { const r = await apiAction(path, body); setMsg(label + ": accepted by backend." + (r && r.detail ? " (" + r.detail + ")" : "")); status.reload(); }
    catch (e) { setMsg(label + " failed: " + String(e.message || e)); }
    setBusy(null);
  }

  if (status.loading) return <Page><Loading /></Page>;
  if (status.error && !status.data) return <Page><ErrorBox error={status.error} retry={status.reload} /></Page>;
  const b = status.data?.bot || status.data || {};
  const liveOn = b.live_permitted === true || b.mode === "live";

  return (
    <Page>
      {liveOn && <div className="banner live">LIVE EXECUTION IS ACTIVE. Real funds are at risk.</div>}
      <div className="grid cols-2">
        <div className="card">
          <h3>Current state</h3>
          <div style={{ display: "grid", gap: 7, fontSize: 13 }}>
            <div><span className="muted">Status</span> <StatusBadge status={b.status || "unknown"} /></div>
            <div><span className="muted">Mode</span> <StatusBadge status={b.mode || "simulation"} /></div>
            <div><span className="muted">Live execution</span> <StatusBadge status={liveOn ? "enabled" : "disabled"} /></div>
            <div><span className="muted">Kill switch</span> <StatusBadge status={b.kill_switch ? "engaged" : "off"} /></div>
            {b.updated_at && <div className="muted">Status from {ago(b.updated_at)}</div>}
          </div>
        </div>
        <div className="card">
          <h3>Controls</h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn success" disabled={!!busy} onClick={() => act("/api/bot/start", "Start scanner")}>Start scanner</button>
            <button className="btn" disabled={!!busy} onClick={() => act("/api/bot/stop", "Stop scanner")}>Stop scanner</button>
            <button className="btn" disabled={!!busy} onClick={() => act("/api/bot/mode", "Auto-simulation on", { auto_simulate: true })}>Start auto-simulation</button>
            <button className="btn" disabled={!!busy} onClick={() => act("/api/bot/mode", "Auto-simulation off", { auto_simulate: false })}>Stop auto-simulation</button>
            <button className="btn danger" disabled={!!busy} onClick={() => act("/api/bot/emergency-stop", "Emergency stop")}>Emergency stop</button>
            <button className="btn danger" disabled={true} title="Live execution stays disabled until the backend, contracts and simulations are tested and an administrator explicitly activates it">Enable live execution (locked)</button>
          </div>
          {confirmLive && null}
          <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>
            Live execution stays locked by design. It can only be switched on from the backend after the contracts and simulation flow are tested, and requires explicit administrator confirmation with a second confirmation step there.
          </div>
          {msg && <div style={{ marginTop: 10, fontSize: 12.5 }} className={msg.includes("failed") ? "neg" : "pos"}>{msg}</div>}
        </div>
      </div>
      <div className="card section-gap">
        <h3>Mode reference</h3>
        <div className="muted" style={{ fontSize: 13 }}>
          Simulation mode (default): the bot scans markets, finds opportunities, runs simulations, stores results and shows hypothetical performance. It never submits live transactions. Live mode: disabled by default, gated behind administrator activation.
        </div>
      </div>
    </Page>
  );
}
