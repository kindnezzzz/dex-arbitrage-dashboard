import React from "react";
import Page from "../components/Page";
import { Loading, ErrorBox, StatusBadge } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { ago, num } from "../services/formatters";

export default function NetworkMonitor() {
  const { data, error, loading, reload } = useFetch("/api/networks");
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const nets = data?.networks || [];
  return (
    <Page note="Connection state comes from the backend's own RPC checks. A demo build shows Unknown, never a guessed block number.">
      <div className="grid cols-2">
        {nets.map((n) => (
          <div className="card" key={n.slug}>
            <h3>{n.name} <span className="badge neutral">chain {n.chain_id}</span></h3>
            <div style={{ display: "grid", gap: 7, fontSize: 13 }}>
              <div><span className="muted">RPC status</span> <StatusBadge status={n.rpc_status} /></div>
              <div><span className="muted">WebSocket</span> <StatusBadge status={n.ws_status} /></div>
              <div><span className="muted">Latest block</span> {n.latest_block == null ? "Unknown" : num(n.latest_block)}</div>
              <div><span className="muted">Block timestamp</span> {n.block_time ? ago(n.block_time) : "—"}</div>
              <div><span className="muted">Gas conditions</span> {n.gas_gwei == null ? "Unknown" : n.gas_gwei + " gwei"}</div>
              <div><span className="muted">Avg response time</span> {n.latency_ms == null ? "Unknown" : n.latency_ms + " ms"}</div>
              <div><span className="muted">Connection errors</span> {n.connection_errors ?? 0}</div>
              <div><span className="muted">Last successful update</span> {n.last_update ? ago(n.last_update) : "—"}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="card section-gap">
        <h3>Alerts</h3>
        <div className="empty">Alerts (RPC failure, WS disconnect, stale blocks, provider unavailable, scanner interruption) appear here when the backend reports them. Demo mode has no live alerts to show.</div>
      </div>
    </Page>
  );
}
