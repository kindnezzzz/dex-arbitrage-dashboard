import React, { useState } from "react";
import Page from "../components/Page";
import { Loading, ErrorBox } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { api, getAdminToken } from "../services/api";
import { fmtUsd, short } from "../services/formatters";

export default function GasWallet() {
  const ws = useFetch("/api/wallet/gas-wallets");
  const deps = useFetch("/api/wallet/gas-deposits");
  const [form, setForm] = useState({ network: "base", amount_native: "", wallet_address: "", tx_hash: "", note: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  if (ws.loading) return <Page><Loading /></Page>;
  if (ws.error) return <Page><ErrorBox error={ws.error} retry={ws.reload} /></Page>;
  const wallets = ws.data?.wallets || [];

  async function submit() {
    setBusy(true); setMsg(null);
    try {
      const res = await api("/api/wallet/gas-deposits", { method: "POST", body: JSON.stringify({
        ...form, amount_native: parseFloat(form.amount_native || "0") }) });
      setMsg({ ok: true, text: `Recorded ${res.amount_native} ${form.network === "base" ? "ETH" : "ETH"} top-up for ${res.network}.` });
      deps.reload(); ws.reload();
      setForm({ ...form, amount_native: "", tx_hash: "", note: "" });
    } catch (e) { setMsg({ ok: false, text: e.message || "Failed" }); } finally { setBusy(false); }
  }

  return (
    <Page note="One dedicated execution wallet per network holds the native gas. Alerts fire below the warning threshold and live execution suspends below the minimum reserve. Nothing here ever moves funds from your personal wallet: you top up manually, and the record is filed here.">
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Network</th><th>Gas wallet</th><th>Balance</th><th>USD est.</th><th>Min reserve</th><th>Alert</th></tr></thead>
        <tbody>{wallets.map((w) => (
          <tr key={w.network}>
            <td>{w.network_name} ({w.chain_id})</td>
            <td>{w.configured ? short(w.wallet_address) : "not configured"}</td>
            <td>{w.native_balance == null ? "—" : w.native_balance.toFixed(6) + " " + w.native_symbol}</td>
            <td>{w.usd_estimate == null ? "—" : fmtUsd(w.usd_estimate)}</td>
            <td>{w.min_reserve} {w.native_symbol}</td>
            <td>{w.low_balance_alert ? <span className="badge err">LOW GAS</span> : w.configured ? <span className="badge ok">ok</span> : "—"}</td>
          </tr>
        ))}</tbody>
      </table></div>
      {wallets.some((w) => w.note) && <div className="note">{wallets.find((w) => w.note)?.note}</div>}
      <h3 className="sec">Record a manual gas top-up</h3>
      <div className="form-grid">
        <div className="fld-row"><label className="fld">Network</label><select value={form.network} onChange={(e) => setForm({ ...form, network: e.target.value })}><option value="base">Base</option><option value="arbitrum">Arbitrum</option></select></div>
        <div className="fld-row"><label className="fld">Amount (ETH)</label><input value={form.amount_native} onChange={(e) => setForm({ ...form, amount_native: e.target.value })} inputMode="decimal" /></div>
        <div className="fld-row"><label className="fld">Wallet</label><input value={form.wallet_address} onChange={(e) => setForm({ ...form, wallet_address: e.target.value })} placeholder="0x…" /></div>
        <div className="fld-row"><label className="fld">Tx hash (optional)</label><input value={form.tx_hash} onChange={(e) => setForm({ ...form, tx_hash: e.target.value })} /></div>
        <div className="fld-row"><label className="fld">Note</label><input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
      </div>
      {getAdminToken() ? <button className="btn" disabled={busy} onClick={submit}>{busy ? "Saving…" : "Record top-up"}</button>
        : <div className="warn-box">Set your admin token in Settings to record top-ups.</div>}
      {msg && <div className={msg.ok ? "note" : "warn-box"}>{msg.text}</div>}
      <h3 className="sec">Top-up history</h3>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Time</th><th>Network</th><th>Amount</th><th>Tx</th><th>By</th><th>Note</th></tr></thead>
        <tbody>{(deps.data?.deposits || []).map((d) => (
          <tr key={d.id}><td>{new Date(d.created_at).toLocaleString()}</td><td>{d.network}</td><td>{d.amount_native}</td><td>{d.tx_hash ? short(d.tx_hash) : "—"}</td><td>{d.recorded_by}</td><td>{d.note}</td></tr>
        ))}</tbody>
      </table></div>
      {!(deps.data?.deposits || []).length && <div className="empty">No top-ups recorded yet.</div>}
    </Page>
  );
}
