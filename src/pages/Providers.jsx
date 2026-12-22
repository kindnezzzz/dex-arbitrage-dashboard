import React, { useState } from "react";
import { apiPut, isDemo } from "../services/api";
import Page from "../components/Page";
import { Loading, ErrorBox, StatusBadge } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd } from "../services/formatters";

export default function Providers() {
  const { data, error, loading, reload } = useFetch("/api/providers");
  const [msg, setMsg] = useState(null);
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const providers = data?.providers || [];

  async function setField(p, patch) {
    if (isDemo()) { setMsg("Demo mode: provider changes need the connected backend."); return; }
    try { await apiPut("/api/settings", { provider: { id: p.id, ...patch } }); setMsg("Saved provider change."); reload(); }
    catch (e) { setMsg(String(e.message || e)); }
  }

  return (
    <Page note="Unknown fields are shown as Unknown, never invented. Live provider numbers need the connected backend.">
      {msg && <div className="banner">{msg}</div>}
      <div className="grid cols-3">
        {providers.map((p) => (
          <div className="card" key={p.id}>
            <h3>{p.name} <StatusBadge status={p.status} /></h3>
            <div style={{ display: "grid", gap: 6, fontSize: 13 }}>
              <div><span className="muted">Networks</span> {p.networks.join(", ")}</div>
              <div><span className="muted">Supported assets</span> {p.assets.join(", ")}</div>
              <div><span className="muted">Fee</span> {p.fee_bps} bps</div>
              <div><span className="muted">Available liquidity</span> {p.liquidity_usd == null ? "Unknown" : usd(p.liquidity_usd, 0)}</div>
              <div><span className="muted">Max borrow</span> {p.max_borrow_usd == null ? "Unknown" : usd(p.max_borrow_usd, 0)}</div>
              <div><span className="muted">Borrow attempts</span> {p.successful} ok / {p.failed} failed</div>
              <div><span className="muted">Priority</span> {p.priority}</div>
            </div>
            <div className="muted" style={{ fontSize: 12, margin: "10px 0" }}>{p.note}</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn sm" onClick={() => setField(p, { enabled: !p.enabled })}>{p.enabled ? "Disable" : "Enable"}</button>
              <button className="btn sm" onClick={() => setField(p, { priority: p.priority === 1 ? 2 : 1 })}>Set priority 1</button>
              <button className="btn sm" onClick={() => setField(p, { auto_select: !p.auto_select })}>Auto-select: {p.auto_select ? "on" : "off"}</button>
            </div>
          </div>
        ))}
      </div>
      {providers.length === 0 && <div className="empty">No providers configured.</div>}
    </Page>
  );
}
