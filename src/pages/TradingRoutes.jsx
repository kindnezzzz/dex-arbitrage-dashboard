import React, { useState } from "react";
import Page from "../components/Page";
import { Loading, ErrorBox } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd } from "../services/formatters";

export default function TradingRoutes() {
  const { data, error, loading, reload } = useFetch("/api/routes");
  const [sel, setSel] = useState(0);
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const routes = data?.routes || [];
  const r = routes[sel] || routes[0];
  return (
    <Page note={data.note}>
      <div className="tabs">
        {routes.map((rt, i) => <button key={rt.id} className={"tab" + (i === sel ? " active" : "")} onClick={() => setSel(i)}>{rt.path.join(" → ")}</button>)}
      </div>
      {r ? (
        <div className="grid cols-2">
          <div className="card">
            <h3>Route flow</h3>
            <div className="flow">
              <div className="flow-step">Start: borrow {usd(r.legs[0]?.input_usd, 0)} of {r.path[0]}</div>
              {r.legs.map((l, i) => (
                <React.Fragment key={i}>
                  <div className="flow-arrow">↓</div>
                  <div className="flow-step">
                    <b>{l.from} → {l.to}</b> on {l.dex}{l.pool ? <> · pool <span className="mono">{l.pool}</span></> : <span className="muted"> · pool address pending live backend</span>}
                    <div className="muted" style={{ fontSize: 12, marginTop: 3 }}>input {l.output ? usd(l.input_usd, 0) + " → " + l.output + " " + l.to : usd(l.input_usd, 0) + " → " + usd(l.output_usd)} · fee {l.fee_bps} bps · impact {l.price_impact_bps} bps · slippage {l.slippage_bps} bps</div>
                  </div>
                </React.Fragment>
              ))}
              <div className="flow-arrow">↓</div>
              <div className="flow-step">Repay flash loan · route cost {r.total_cost_bps} bps · <b className="pos">est. final profit {usd(r.est_final_profit_usd)}</b></div>
            </div>
          </div>
          <div className="card">
            <h3>Route math</h3>
            <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Step</th><th>Swap</th><th>DEX</th><th>Fee</th><th>Impact</th><th>Slippage</th></tr></thead>
              <tbody>{r.legs.map((l, i) => <tr key={i}><td>{i + 1}</td><td>{l.from} → {l.to}</td><td>{l.dex}</td><td>{l.fee_bps} bps</td><td>{l.price_impact_bps} bps</td><td>{l.slippage_bps} bps</td></tr>)}</tbody></table></div>
            <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>All legs on this page are demo illustrations. Pool addresses and per-step quotes are filled in from live backend data once connected.</div>
          </div>
        </div>
      ) : <div className="empty">No routes yet. Routes appear when the scanner finds opportunities.</div>}
    </Page>
  );
}
