import React, { useState } from "react";
import Page from "../components/Page";
import { Loading, ErrorBox } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { isDemo } from "../services/api";
import { fmtUsd, short } from "../services/formatters";

export default function Wallet() {
  const [network, setNetwork] = useState("base");
  const ov = useFetch("/api/wallet/overview");
  const bal = useFetch(`/api/wallet/balances?network=${network}`, [network]);
  const rec = useFetch("/api/wallet/reconcile?network=" + network, [network]);
  if (ov.loading || bal.loading) return <Page><Loading /></Page>;
  if (ov.error) return <Page><ErrorBox error={ov.error} retry={ov.reload} /></Page>;
  const o = ov.data || {};
  const b = bal.data || {};
  const r = rec.data || {};
  return (
    <Page note="Balances are read live from the deployed executor contract on-chain. Nothing here is estimated: without a deployed contract there are no balances to show.">
      <div className="toolbar">
        <div className="fld-row" style={{ width: 160 }}>
          <label className="fld">Network</label>
          <select value={network} onChange={(e) => setNetwork(e.target.value)}>
            <option value="base">Base (8453)</option>
            <option value="arbitrum">Arbitrum One (42161)</option>
          </select>
        </div>
      </div>
      <div className="cards">
        <div className="card"><div className="k">Realized profit (confirmed)</div><div className="v">{fmtUsd(o.realized_profit_usd)}</div><div className="sub">Confirmed on-chain transactions only; never simulated profit.</div></div>
        <div className="card"><div className="k">Withdrawn profit</div><div className="v">{fmtUsd(o.withdrawn_profit_usd)}</div><div className="sub">Recorded withdrawal transactions.</div></div>
        <div className="card"><div className="k">Available withdrawable</div><div className="v">{fmtUsd(o.available_withdrawable_usd)}</div><div className="sub">Realized minus withdrawn. The cap for any withdrawal.</div></div>
        <div className="card"><div className="k">Contract</div><div className="v">{o.contract_configured ? "configured" : "not deployed"}</div><div className="sub">{o.contract_configured ? short(o.contracts?.[network]) : "Deploy in Phase 4, then set the address in settings."}</div></div>
      </div>
      {o.note && <div className="note">{o.note}</div>}
      <h3 className="sec">Contract token balances {b.configured ? "" : "(unavailable until deployment)"}</h3>
      {b.configured ? (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Token</th><th>Token contract</th><th>Balance</th><th>USD value</th><th>Updated</th></tr></thead>
          <tbody>{(b.tokens || []).map((t) => (
            <tr key={t.symbol}>
              <td>{t.symbol}</td>
              <td>{short(t.token_address)}</td>
              <td>{t.balance == null ? "unavailable" : t.balance}</td>
              <td>{t.usd_value == null ? "—" : fmtUsd(t.usd_value)}</td>
              <td>{t.updated_at}</td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <div className="empty">{b.note || "No executor contract deployed for this network yet."}</div>}
      {b.errors?.length ? <div className="warn-box">{b.errors.map((e, i) => <div key={i}>{e.token}: {e.error}</div>)}</div> : null}
      <h3 className="sec">Reconciliation</h3>
      <div className="note">{r.note || (r.possible ? `On-chain reconciliation enabled for ${r.contract_address}.` : "")}</div>
    </Page>
  );
}
