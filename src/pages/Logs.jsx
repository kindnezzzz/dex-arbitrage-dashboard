import React, { useMemo, useState } from "react";
import Page from "../components/Page";
import { Loading, ErrorBox } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { ago } from "../services/formatters";

const SEVS = ["", "info", "warning", "error"];
const SERVICES = ["", "scanner", "simulation", "provider", "dex", "network", "transaction", "security", "api"];

export default function Logs() {
  const { data, error, loading, reload } = useFetch("/api/logs");
  const [f, setF] = useState({ severity: "", service: "", q: "" });
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const logs = data?.logs || [];
  const list = useMemo(() => logs.filter((l) =>
    (!f.severity || l.severity === f.severity) && (!f.service || l.service === f.service) &&
    (!f.q || l.message.toLowerCase().includes(f.q.toLowerCase()))
  ), [logs, f]);
  const sevCls = (s) => (s === "error" ? "err" : s === "warning" ? "warn" : "info");
  return (
    <Page note="Secrets and credentials never appear in logs. Backend errors carry reference ids, never key material.">
      <div className="toolbar">
        <div className="fld-row" style={{ width: 140 }}><label className="fld">Severity</label><select value={f.severity} onChange={(e) => setF({ ...f, severity: e.target.value })}>{SEVS.map((s) => <option key={s} value={s}>{s || "All"}</option>)}</select></div>
        <div className="fld-row" style={{ width: 150 }}><label className="fld">Service</label><select value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}>{SERVICES.map((s) => <option key={s} value={s}>{s || "All"}</option>)}</select></div>
        <div className="fld-row" style={{ width: 240 }}><label className="fld">Search</label><input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="message…" /></div>
      </div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Time</th><th>Severity</th><th>Service</th><th>Message</th><th>Ref</th></tr></thead>
        <tbody>{list.map((l) => (
          <tr key={l.id}><td>{ago(l.at)}</td><td><span className={"badge " + sevCls(l.severity)}>{l.severity}</span></td><td>{l.service}</td><td style={{ whiteSpace: "normal" }}>{l.message}</td><td>{l.ref || "—"}</td></tr>
        ))}</tbody>
      </table></div>
      {!list.length && <div className="empty">No log entries match these filters.</div>}
    </Page>
  );
}
