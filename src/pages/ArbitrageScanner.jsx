import React, { useMemo, useState } from "react";
import Page from "../components/Page";
import { DataTable, Loading, ErrorBox, StatusBadge, Modal } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd, pct, ago } from "../services/formatters";

export default function ArbitrageScanner() {
  const { data, error, loading, reload } = useFetch("/api/opportunities");
  const [tab, setTab] = useState("two_dex");
  const [f, setF] = useState({ network: "", provider: "", minProfit: "" });
  const [sort, setSort] = useState("net");
  const [sel, setSel] = useState(null);

  const all = data?.opportunities || [];
  const list = useMemo(() => {
    let l = all.filter((o) => o.kind === tab);
    if (f.network) l = l.filter((o) => o.network === f.network);
    if (f.provider) l = l.filter((o) => o.provider === f.provider);
    if (f.minProfit !== "") l = l.filter((o) => o.net_profit_usd >= Number(f.minProfit));
    const key = { net: "net_profit_usd", pct: "profit_pct", recent: "last_quote" }[sort];
    return [...l].sort((a, b) => (key === "last_quote" ? new Date(b[key]) - new Date(a[key]) : b[key] - a[key]));
  }, [all, tab, f, sort]);

  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;

  const twoCols = [
    { key: "pair", label: "Pair" }, { key: "network", label: "Network" },
    { key: "buy_dex", label: "Buy DEX" }, { key: "sell_dex", label: "Sell DEX" },
    { key: "buy_price", label: "Buy", render: (r) => usd(r.buy_price, 2) }, { key: "sell_price", label: "Sell", render: (r) => usd(r.sell_price, 2) },
    { key: "price_diff_bps", label: "Diff (bps)" },
    { key: "liquidity_usd", label: "Liquidity", render: (r) => (r.liquidity_usd == null ? "Unknown" : usd(r.liquidity_usd)) },
    { key: "borrow_amount_usd", label: "Borrow", render: (r) => usd(r.borrow_amount_usd, 0) + " " + r.borrow_asset },
    { key: "provider", label: "Provider" },
    { key: "gas_cost_usd", label: "Est. gas", render: (r) => usd(r.gas_cost_usd) },
    { key: "net_profit_usd", label: "Net (est.)", render: (r) => <span className="pos">{usd(r.net_profit_usd)}</span> },
    { key: "profit_pct", label: "Profit %", render: (r) => pct(r.profit_pct, 4) },
    { key: "last_quote", label: "Quote age", render: (r) => ago(r.last_quote) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];
  const triCols = [
    { key: "route", label: "Route", render: (r) => r.route?.join(" → ") }, { key: "network", label: "Network" },
    { key: "borrow_amount_usd", label: "Borrow", render: (r) => usd(r.borrow_amount_usd, 0) },
    { key: "expected_output_usd", label: "Expected out", render: (r) => usd(r.expected_output_usd, 0) },
    { key: "total_fees_usd", label: "Fees", render: (r) => usd(r.total_fees_usd) },
    { key: "gas_cost_usd", label: "Est. gas", render: (r) => usd(r.gas_cost_usd) },
    { key: "net_profit_usd", label: "Net (est.)", render: (r) => <span className="pos">{usd(r.net_profit_usd)}</span> },
    { key: "profit_pct", label: "Profit %", render: (r) => pct(r.profit_pct, 4) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <Page note={data.note}>
      <div className="toolbar">
        <div className="fld-row" style={{ width: 150 }}><label className="fld">Network</label><select value={f.network} onChange={(e) => setF({ ...f, network: e.target.value })}><option value="">All</option><option value="base">Base</option><option value="arbitrum">Arbitrum</option></select></div>
        <div className="fld-row" style={{ width: 170 }}><label className="fld">Provider</label><select value={f.provider} onChange={(e) => setF({ ...f, provider: e.target.value })}><option value="">All</option><option value="aave_v3">Aave V3</option><option value="balancer_vault">Balancer Vault</option></select></div>
        <div className="fld-row" style={{ width: 170 }}><label className="fld">Min net profit ($)</label><input value={f.minProfit} onChange={(e) => setF({ ...f, minProfit: e.target.value })} placeholder="0" /></div>
        <div className="fld-row" style={{ width: 190 }}><label className="fld">Sort</label><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="net">Highest net profit</option><option value="pct">Highest profit %</option><option value="recent">Most recent</option></select></div>
      </div>
      <div className="tabs">
        <button className={"tab" + (tab === "two_dex" ? " active" : "")} onClick={() => setTab("two_dex")}>Two-DEX arbitrage ({all.filter((o) => o.kind === "two_dex").length})</button>
        <button className={"tab" + (tab === "triangular" ? " active" : "")} onClick={() => setTab("triangular")}>Triangular arbitrage ({all.filter((o) => o.kind === "triangular").length})</button>
      </div>
      <DataTable rows={list} columns={tab === "two_dex" ? twoCols : triCols} onRow={setSel} empty="No opportunities match these filters right now." />
      {sel && (
        <Modal title={"Opportunity " + sel.id} onClose={() => setSel(null)}>
          {sel.kind === "two_dex" ? (
            <>
              <div className="grid cols-2" style={{ gap: 10 }}>
                <div><span className="muted">Pair / network</span><div>{sel.pair} on {sel.network}</div></div>
                <div><span className="muted">Route</span><div>{sel.buy_dex} (buy) → {sel.sell_dex} (sell)</div></div>
                <div><span className="muted">Buy / sell price</span><div>{usd(sel.buy_price)} → {usd(sel.sell_price)}</div></div>
                <div><span className="muted">Borrow</span><div>{usd(sel.borrow_amount_usd, 0)} {sel.borrow_asset} via {sel.provider}</div></div>
                <div><span className="muted">Flash-loan fee</span><div>{usd(sel.flash_fee_usd)}</div></div>
                <div><span className="muted">DEX fees</span><div>{usd(sel.dex_fees_usd)}</div></div>
                <div><span className="muted">Est. gas</span><div>{usd(sel.gas_cost_usd)}</div></div>
                <div><span className="muted">Gross → net</span><div>{usd(sel.gross_profit_usd)} → <b className="pos">{usd(sel.net_profit_usd)}</b> ({pct(sel.profit_pct, 4)})</div></div>
              </div>
              <div className="flow section-gap">
                {["Borrow " + sel.borrow_asset + " (" + usd(sel.borrow_amount_usd, 0) + ") from " + sel.provider,
                  "Swap " + sel.borrow_asset + " → WETH on " + sel.buy_dex, "Swap WETH → " + sel.borrow_asset + " on " + sel.sell_dex,
                  "Repay flash loan", "Keep " + usd(sel.net_profit_usd) + " (estimated)"].map((t, i) => (
                  <React.Fragment key={i}>{i > 0 && <div className="flow-arrow">↓</div>}<div className="flow-step">{t}</div></React.Fragment>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="muted" style={{ marginBottom: 8 }}>Route: {sel.route?.join(" → ")}</div>
              <div className="flow">
                {sel.legs.map((leg, i) => (
                  <React.Fragment key={i}>{i > 0 && <div className="flow-arrow">↓</div>}<div className="flow-step">{leg.from} → {leg.to} on {leg.dex}</div></React.Fragment>
                ))}
                <div className="flow-arrow">↓</div>
                <div className="flow-step">Repay flash loan · keep {usd(sel.net_profit_usd)} (estimated)</div>
              </div>
            </>
          )}
          <div className="banner" style={{ marginTop: 14 }}>Estimated numbers from the scanner. Never executed without a successful simulation, and never live without administrator activation.</div>
        </Modal>
      )}
    </Page>
  );
}
