import React from "react";
import Page from "../components/Page";
import { Loading, ErrorBox } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { fmtUsd } from "../services/formatters";

export default function GasAnalytics() {
  const { data, error, loading, reload } = useFetch("/api/gas/analytics");
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const d = data || {};
  return (
    <Page note="Gas expenditure from real settled transactions only. Failed transactions still carry their gas: a revert costs money and it is counted here.">
      <h3 className="sec">By network</h3>
      <div className="cards">
        {(d.by_network || []).map((n) => (
          <div className="card" key={n.network}><div className="k">{n.network}</div><div className="v">{fmtUsd(n.gas_cost_usd)}</div><div className="sub">{n.transactions} settled transactions</div></div>
        ))}
        {!(d.by_network || []).length && <div className="empty">No gas data yet: it fills as live transactions settle.</div>}
      </div>
      <h3 className="sec">Per day</h3>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Date</th><th>Network</th><th>Transactions</th><th>Gas units</th><th>Cost (USD)</th></tr></thead>
        <tbody>{(d.daily || []).map((r, i) => (
          <tr key={i}><td>{r.date}</td><td>{r.network}</td><td>{r.transactions}</td><td>{r.gas_used}</td><td>{fmtUsd(r.gas_cost_usd)}</td></tr>
        ))}</tbody>
      </table></div>
      <h3 className="sec">Failed transactions (gas still spent)</h3>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Network</th><th>Failed transactions</th><th>Gas lost (USD)</th></tr></thead>
        <tbody>{(d.failed_transactions || []).map((r, i) => (
          <tr key={i}><td>{r.network}</td><td>{r.count}</td><td>{fmtUsd(r.gas_cost_usd)}</td></tr>
        ))}</tbody>
      </table></div>
      {!(d.failed_transactions || []).length && <div className="empty">No failed transactions recorded.</div>}
    </Page>
  );
}
