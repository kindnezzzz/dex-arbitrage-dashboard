import React, { useState } from "react";
import Page from "../components/Page";
import { Loading, ErrorBox } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { api, getAdminToken } from "../services/api";
import { fmtUsd, short } from "../services/formatters";

export default function Withdrawals() {
  const hist = useFetch("/api/wallet/withdrawals");
  const ov = useFetch("/api/wallet/overview");
  const st = useFetch("/api/wallet/settings");
  const [form, setForm] = useState({ tx_hash: "", amount: "", recipient: "", network: "base", token_symbol: "USDC" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  if (hist.loading || ov.loading) return <Page><Loading /></Page>;
  if (hist.error) return <Page><ErrorBox error={hist.error} retry={hist.reload} /></Page>;
  const o = ov.data || {};
  const rows = hist.data?.withdrawals || [];
  const s = st.data || {};

  async function submit() {
    setBusy(true); setMsg(null);
    try {
      const res = await api("/api/wallet/withdrawals", { method: "POST", body: JSON.stringify({
        ...form, amount: parseFloat(form.amount || "0"), network_id: form.network === "base" ? 1 : 2,
      }) });
      setMsg({ ok: true, text: `Recorded withdrawal ${res.tx_hash} (${res.status}).` });
      hist.reload(); ov.reload();
    } catch (e) {
      setMsg({ ok: false, text: e.message || "Failed" });
    } finally { setBusy(false); }
  }

  return (
    <Page note="Withdrawals are owner-only and signed in YOUR wallet (MetaMask). This dashboard never holds keys or seed phrases; it records the confirmed on-chain result. Every attempt, rejected ones included, lands in the financial audit trail.">
      <div className="cards">
        <div className="card"><div className="k">Available withdrawable</div><div className="v">{fmtUsd(o.available_withdrawable_usd)}</div></div>
        <div className="card"><div className="k">Realized (confirmed only)</div><div className="v">{fmtUsd(o.realized_profit_usd)}</div></div>
        <div className="card"><div className="k">Confirmation required</div><div className="v">{s.withdrawals_require_confirmation ? "on" : "off"}</div></div>
        <div className="card"><div className="k">Token allowlist</div><div className="v small">{(s.withdrawal_token_allowlist || []).join(", ")}</div></div>
      </div>
      <h3 className="sec">Record a withdrawal you signed in your wallet</h3>
      <div className="form-grid">
        <div className="fld-row"><label className="fld">Tx hash</label><input value={form.tx_hash} onChange={(e) => setForm({ ...form, tx_hash: e.target.value })} placeholder="0x…" /></div>
        <div className="fld-row"><label className="fld">Amount</label><input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} inputMode="decimal" /></div>
        <div className="fld-row"><label className="fld">Recipient (defaults to your connected wallet)</label><input value={form.recipient} onChange={(e) => setForm({ ...form, recipient: e.target.value })} placeholder="0x…" /></div>
        <div className="fld-row"><label className="fld">Network</label><select value={form.network} onChange={(e) => setForm({ ...form, network: e.target.value })}><option value="base">Base</option><option value="arbitrum">Arbitrum</option></select></div>
        <div className="fld-row"><label className="fld">Token</label><input value={form.token_symbol} onChange={(e) => setForm({ ...form, token_symbol: e.target.value })} /></div>
      </div>
      {getAdminToken() ? <button className="btn" disabled={busy} onClick={submit}>{busy ? "Saving…" : "Verify and record"}</button>
        : <div className="warn-box">Set your admin token in Settings to record withdrawals.</div>}
      {msg && <div className={msg.ok ? "note" : "warn-box"}>{msg.text}</div>}
      <h3 className="sec">Withdrawal history</h3>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Time</th><th>Amount</th><th>Recipient</th><th>Status</th><th>Tx</th><th>Explorer</th></tr></thead>
        <tbody>{rows.map((w) => (
          <tr key={w.id}>
            <td>{new Date(w.created_at).toLocaleString()}</td>
            <td>{w.amount}</td>
            <td>{short(w.recipient)}</td>
            <td><span className={"badge " + (w.status === "confirmed" ? "ok" : "warn")}>{w.status}</span></td>
            <td>{short(w.tx_hash)}</td>
            <td>{w.explorer_url ? <a href={w.explorer_url} target="_blank" rel="noreferrer">view</a> : "—"}</td>
          </tr>
        ))}</tbody>
      </table></div>
      {!rows.length && <div className="empty">No withdrawals recorded yet.</div>}
    </Page>
  );
}
