import React, { useState } from "react";
import { apiPut, isDemo } from "../services/api";
import Page from "../components/Page";
import { DataTable, Loading, ErrorBox, StatusBadge, Modal } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd, shortAddr, when } from "../services/formatters";

export default function Assets() {
  const { data, error, loading, reload } = useFetch("/api/assets");
  const [msg, setMsg] = useState(null);
  const [sel, setSel] = useState(null);
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const assets = data?.assets || [];

  async function toggle(a) {
    if (isDemo()) { setMsg("Demo mode: asset changes need the connected backend."); return; }
    try {
      await apiPut("/api/settings", { asset: { network: a.network, symbol: a.symbol, enabled: !a.enabled } });
      setMsg("Saved: " + a.symbol + " on " + a.network + (a.enabled ? " disabled" : " enabled") + ".");
      reload();
    } catch (e) { setMsg(String(e.message || e)); }
  }
  async function saveLimits(a, maxBorrow, minLiq) {
    if (isDemo()) { setMsg("Demo mode: limits need the connected backend."); return; }
    try {
      await apiPut("/api/settings", { asset: { network: a.network, symbol: a.symbol, max_borrow_usd: Number(maxBorrow), min_liquidity_usd: Number(minLiq) } });
      setMsg("Limits saved for " + a.symbol + " on " + a.network + ".");
      setSel(null); reload();
    } catch (e) { setMsg(String(e.message || e)); }
  }

  const cols = [
    { key: "symbol", label: "Asset" }, { key: "name", label: "Name" }, { key: "network", label: "Network" },
    { key: "address", label: "Contract", render: (r) => <span className="mono">{shortAddr(r.address)}</span> },
    { key: "decimals", label: "Decimals" },
    { key: "providers", label: "Providers", render: (r) => (r.providers?.join(", ") || "none") },
    { key: "dexes", label: "DEXs", render: (r) => r.dexes?.join(", ") || "—" },
    { key: "max_borrow_usd", label: "Max borrow", render: (r) => usd(r.max_borrow_usd, 0) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "enabled", label: "Enabled", render: (r) => <StatusBadge status={r.enabled ? "enabled" : "disabled"} /> },
    { key: "act", label: "", render: (r) => <div style={{ display: "flex", gap: 6 }}><button className="btn sm" onClick={(e) => { e.stopPropagation(); toggle(r); }}>{r.enabled ? "Disable" : "Enable"}</button><button className="btn sm" onClick={(e) => { e.stopPropagation(); setSel(r); }}>Limits</button></div> },
  ];
  return (
    <Page note="An asset is only borrowable if the backend confirms provider support and liquidity; unknown values are shown as Unknown, never guessed.">
      {msg && <div className="banner">{msg}</div>}
      <DataTable rows={assets} columns={cols} onRow={setSel} empty="No assets configured yet." />
      {sel && <LimitModal asset={sel} onClose={() => setSel(null)} onSave={saveLimits} />}
      {sel && <AssetDetail asset={sel} onClose={() => setSel(null)} />}
    </Page>
  );
}

function LimitModal({ asset, onClose, onSave }) {
  const [maxBorrow, setMaxBorrow] = useState(asset.max_borrow_usd || 0);
  const [minLiq, setMinLiq] = useState(asset.min_liquidity_usd || 0);
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <h3>Limits: {asset.symbol} on {asset.network}</h3>
        <div className="fld-row"><label className="fld">Max borrowing amount (USD)</label><input type="number" value={maxBorrow} onChange={(e) => setMaxBorrow(e.target.value)} /></div>
        <div className="fld-row"><label className="fld">Minimum liquidity (USD)</label><input type="number" value={minLiq} onChange={(e) => setMinLiq(e.target.value)} /></div>
        <button className="btn primary" onClick={() => onSave(asset, maxBorrow, minLiq)}>Save limits</button>
      </div>
    </div>
  );
}

function AssetDetail({ asset, onClose }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{asset.symbol} ({asset.network})</h3>
        <div className="mono" style={{ wordBreak: "break-all", marginBottom: 10 }}>{asset.address} · {asset.decimals} decimals</div>
        <div className="grid cols-2" style={{ gap: 8 }}>
          <div><span className="muted">Flash-loan providers</span><div>{asset.providers?.join(", ") || "None confirmed"}</div></div>
          <div><span className="muted">Borrowing availability</span><div><StatusBadge status={asset.enabled ? "enabled" : "disabled"} /></div></div>
          <div><span className="muted">Available liquidity</span><div>Unknown (needs live backend)</div></div>
          <div><span className="muted">USD price</span><div>Unknown (needs live backend)</div></div>
          <div><span className="muted">Risk notes</span><div>USDC vs USDC.e on Arbitrum are different tokens; routes never straddle them. WBTC address unverified.</div></div>
        </div>
      </div>
    </div>
  );
}
