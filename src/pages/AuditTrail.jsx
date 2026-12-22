import React, { useState } from "react";
import Page from "../components/Page";
import { Loading, ErrorBox } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { short } from "../services/formatters";

const ACTIONS = ["", "wallet.connect", "wallet.disconnect", "contract.balance_change", "gas.deposit", "gas.withdraw",
  "loan.borrow", "loan.repay", "swap.executed", "tx.confirmed", "tx.failed", "profit.realized",
  "profit.withdraw", "profit.withdraw_rejected", "withdrawal.settings_changed", "emergency.stop"];

export default function AuditTrail() {
  const [f, setF] = useState({ network: "", action: "", status: "", token: "", tx_hash: "", q: "" });
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const { data, error, loading, reload } = useFetch("/api/audit/financial" + (qs ? "?" + qs : ""), [qs]);
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const events = data?.events || [];
  const stCls = (s) => (s === "successful" ? "ok" : s === "pending" ? "warn" : "err");
  return (
    <Page note="Append-only financial audit trail: every financial action is one row, and a correction adds a NEW row referencing the old one. History is never edited.">
      <div className="toolbar">
        <div className="fld-row" style={{ width: 130 }}><label className="fld">Network</label>
          <select value={f.network} onChange={(e) => setF({ ...f, network: e.target.value })}><option value="">All</option><option value="base">Base</option><option value="arbitrum">Arbitrum</option></select></div>
        <div className="fld-row" style={{ width: 220 }}><label className="fld">Action</label>
          <select value={f.action} onChange={(e) => setF({ ...f, action: e.target.value })}>{ACTIONS.map((a) => <option key={a} value={a}>{a || "All"}</option>)}</select></div>
        <div className="fld-row" style={{ width: 130 }}><label className="fld">Status</label>
          <select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="">All</option><option value="successful">successful</option><option value="pending">pending</option><option value="failed">failed</option></select></div>
        <div className="fld-row" style={{ width: 110 }}><label className="fld">Token</label>
          <input value={f.token} onChange={(e) => setF({ ...f, token: e.target.value })} placeholder="USDC" /></div>
        <div className="fld-row" style={{ width: 220 }}><label className="fld">Search</label>
          <input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="detail or tx hash…" /></div>
      </div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>ID</th><th>Time</th><th>Actor</th><th>Action</th><th>Network</th><th>Address</th><th>Token</th><th>Amount</th><th>Tx</th><th>Status</th><th>Detail</th></tr></thead>
        <tbody>{events.map((e) => (
          <tr key={e.id}>
            <td>{e.id}</td><td>{new Date(e.ts).toLocaleString()}</td><td>{e.actor}</td>
            <td>{e.action}</td><td>{e.network}</td><td>{short(e.address)}</td><td>{e.token || "—"}</td>
            <td>{e.amount == null ? "—" : e.amount}</td><td>{e.tx_hash ? short(e.tx_hash) : "—"}</td>
            <td><span className={"badge " + stCls(e.status)}>{e.status}</span></td>
            <td style={{ whiteSpace: "normal" }}>{e.detail}</td>
          </tr>
        ))}</tbody>
      </table></div>
      {!events.length && <div className="empty">No audit records match these filters.</div>}
    </Page>
  );
}
