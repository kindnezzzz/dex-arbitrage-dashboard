import React, { useState } from "react";
import { apiPut, isDemo } from "../services/api";
import Page from "../components/Page";
import { DataTable, Loading, ErrorBox, StatusBadge } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd, ago } from "../services/formatters";

export default function DexManagement() {
  const { data, error, loading, reload } = useFetch("/api/dexes");
  const [msg, setMsg] = useState(null);
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const dexes = data?.dexes || [];

  async function toggle(d) {
    if (isDemo()) { setMsg("Demo mode: DEX changes need the connected backend."); return; }
    try { await apiPut("/api/settings", { dex: { id: d.id, network: d.network, enabled: !d.enabled } }); setMsg("Saved."); reload(); }
    catch (e) { setMsg(String(e.message || e)); }
  }
  const cols = [
    { key: "name", label: "DEX" }, { key: "network", label: "Network" },
    { key: "status", label: "Integration", render: (r) => <StatusBadge status={r.status} /> },
    { key: "pools", label: "Pools", render: (r) => (r.pools == null ? "Unknown" : r.pools) },
    { key: "pairs", label: "Pairs", render: (r) => (r.pairs == null ? "Unknown" : r.pairs) },
    { key: "liquidity_usd", label: "Liquidity", render: (r) => (r.liquidity_usd == null ? "Unknown" : usd(r.liquidity_usd, 0)) },
    { key: "fee_tiers", label: "Fees" },
    { key: "last_quote", label: "Last quote", render: (r) => ago(r.last_quote) },
    { key: "enabled", label: "Enabled", render: (r) => <StatusBadge status={r.enabled ? "enabled" : "disabled"} /> },
    { key: "act", label: "", render: (r) => <button className="btn sm" onClick={() => toggle(r)}>{r.enabled ? "Disable" : "Enable"}</button> },
  ];
  return (
    <Page note="A DEX is shown as active only when its integration is verified on the backend.">
      {msg && <div className="banner">{msg}</div>}
      <DataTable rows={dexes} columns={cols} empty="No DEX integrations yet." />
    </Page>
  );
}
