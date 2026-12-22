import React, { useMemo, useState } from "react";
import { api, isDemo } from "../services/api";
import Page from "../components/Page";
import { StatCard, DataTable, Loading, ErrorBox, StatusBadge, Modal } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd, pct, ago, when, downloadCsv } from "../services/formatters";

const emptyForm = { network: "base", strategy: "two_dex", borrow_asset: "USDC", borrow_amount_usd: 25000, provider: "aave_v3", buy_dex: "uniswap_v3", sell_dex: "uniswap_v3", max_slippage_bps: 50, min_profit_usd: 5, gas_price_gwei: 0.05 };

export default function SimulationLab() {
  const hist = useFetch("/api/simulations");
  const [form, setForm] = useState(emptyForm);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [runErr, setRunErr] = useState(null);
  const [auto, setAuto] = useState({ enabled: false, min_profit_usd: 10, max_borrow_usd: 50000, max_slippage_bps: 50, providers: ["aave_v3"], assets: ["USDC"], networks: ["base", "arbitrum"] });
  const [hf, setHf] = useState({ network: "", provider: "", status: "", q: "" });
  const [compare, setCompare] = useState(null);

  const sims = hist.data?.simulations || [];
  const filtered = useMemo(() => sims.filter((s) =>
    (!hf.network || s.network === hf.network) && (!hf.provider || s.provider === hf.provider) && (!hf.status || s.status === hf.status) &&
    (!hf.q || (s.id + s.route?.map((l) => l.from + l.to + l.dex).join()).toLowerCase().includes(hf.q.toLowerCase()))
  ), [sims, hf]);

  const ok = sims.filter((s) => s.status === "success");
  const avgNet = ok.length ? (sims.reduce((a, s) => a + s.net_profit_usd, 0) / sims.length) : 0;

  async function run() {
    setRunning(true); setRunErr(null); setResult(null);
    try {
      const r = await api("/api/simulations/run", { method: "POST", body: form });
      setResult(r);
    } catch (e) { setRunErr(e); }
    setRunning(false);
  }

  async function saveAuto() {
    setRunErr(null);
    try {
      if (isDemo()) { throw new Error("Demo mode: automatic simulation needs the connected backend."); }
      await api("/api/settings", { method: "PUT", body: { auto_simulate: auto } });
      alert("Auto-simulation settings sent to the backend.");
    } catch (e) { setRunErr(e); }
  }

  const cols = [
    { key: "id", label: "ID" }, { key: "created_at", label: "When", render: (r) => when(r.created_at) },
    { key: "network", label: "Network" }, { key: "strategy", label: "Strategy" }, { key: "provider", label: "Provider" },
    { key: "borrow_amount_usd", label: "Borrow", render: (r) => usd(r.borrow_amount_usd, 0) + " " + r.borrow_asset },
    { key: "route", label: "Route", render: (r) => r.route?.map((l) => l.from + ">" + l.to + " @" + l.dex).join(" → ") },
    { key: "net_profit_usd", label: "Net", render: (r) => (r.status === "success" ? <span className="pos">{usd(r.net_profit_usd)}</span> : "—") },
    { key: "gas_cost_usd", label: "Gas" }, { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "view", label: "", render: (r) => <button className="btn sm" onClick={(e) => { e.stopPropagation(); setResult(r); }}>Details</button> },
  ];

  return (
    <Page>
      {hist.loading ? <Loading /> : hist.error ? <ErrorBox error={hist.error} retry={hist.reload} /> : (
        <>
          <div className="grid cols-4">
            <StatCard label="Total simulations" value={sims.length} tag="SIM" />
            <StatCard label="Success / failed" value={ok.length + " / " + (sims.length - ok.length)} tag="SIM" />
            <StatCard label="Total simulated profit" value={usd(sims.reduce((a, s) => a + s.net_profit_usd, 0))} tag="SIM" kind="pos" />
            <StatCard label="Success rate" value={sims.length ? ((ok.length / sims.length) * 100).toFixed(1) + "%" : "—"} tag="SIM" />
            <StatCard label="Avg net / sim" value={usd(avgNet)} tag="SIM" />
            <StatCard label="Avg gas / sim" value={usd(sims.length ? sims.reduce((a, s) => a + s.gas_cost_usd, 0) / sims.length : 0)} tag="SIM" />
            <StatCard label="Avg flash fee" value={usd(sims.length ? sims.reduce((a, s) => a + s.flash_fee_usd, 0) / sims.length : 0)} tag="SIM" />
            <StatCard label="Live executions" value="0" tag="LIVE" />
          </div>

          <div className="grid cols-2 section-gap">
            <div className="card">
              <h3>Manual simulation</h3>
              <div className="muted" style={{ fontSize: 12, marginBottom: 10 }}>Only combinations the backend confirms (asset × provider × DEX × network) will run. In demo mode everything is sample data.</div>
              <div className="grid cols-2" style={{ gap: 10 }}>
                <div className="fld-row"><label className="fld">Network</label><select value={form.network} onChange={(e) => setForm({ ...form, network: e.target.value })}><option value="base">Base</option><option value="arbitrum">Arbitrum</option></select></div>
                <div className="fld-row"><label className="fld">Strategy</label><select value={form.strategy} onChange={(e) => setForm({ ...form, strategy: e.target.value })}><option value="two_dex">Two-DEX</option><option value="triangular">Triangular</option></select></div>
                <div className="fld-row"><label className="fld">Borrowing asset</label><select value={form.borrow_asset} onChange={(e) => setForm({ ...form, borrow_asset: e.target.value })}>{["USDC", "USDT", "WETH"].map((a) => <option key={a}>{a}</option>)}</select></div>
                <div className="fld-row"><label className="fld">Borrow amount (USD)</label><input type="number" value={form.borrow_amount_usd} onChange={(e) => setForm({ ...form, borrow_amount_usd: e.target.value })} /></div>
                <div className="fld-row"><label className="fld">Flash-loan provider</label><select value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })}><option value="aave_v3">Aave V3</option><option value="balancer_vault">Balancer Vault</option><option value="uniswap_v2_flash">Uniswap V2 flash swap</option></select></div>
                <div className="fld-row"><label className="fld">Buy DEX</label><select value={form.buy_dex} onChange={(e) => setForm({ ...form, buy_dex: e.target.value })}>{["uniswap_v3", "aerodrome", "camlot", "sushiswap"].map((d) => <option key={d}>{d}</option>)}</select></div>
                <div className="fld-row"><label className="fld">Sell DEX</label><select value={form.sell_dex} onChange={(e) => setForm({ ...form, sell_dex: e.target.value })}>{["uniswap_v3", "aerodrome", "camlot", "sushiswap"].map((d) => <option key={d}>{d}</option>)}</select></div>
                <div className="fld-row"><label className="fld">Max slippage (bps)</label><input type="number" value={form.max_slippage_bps} onChange={(e) => setForm({ ...form, max_slippage_bps: e.target.value })} /></div>
                <div className="fld-row"><label className="fld">Min expected profit ($)</label><input type="number" value={form.min_profit_usd} onChange={(e) => setForm({ ...form, min_profit_usd: e.target.value })} /></div>
                <div className="fld-row"><label className="fld">Gas price assumption (gwei)</label><input type="number" value={form.gas_price_gwei} onChange={(e) => setForm({ ...form, gas_price_gwei: e.target.value })} /></div>
              </div>
              <button className="btn primary" onClick={run} disabled={running}>{running ? "Running simulation…" : "Run simulation"}</button>
              {runErr && <div className="neg" style={{ marginTop: 10, fontSize: 12.5 }}>{String(runErr.message || runErr)}</div>}
            </div>

            <div className="card">
              <h3>Automatic simulation</h3>
              <div className="muted" style={{ fontSize: 12, marginBottom: 10 }}>When enabled on the backend, every qualifying scanner opportunity is simulated automatically.</div>
              <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
                <input type="checkbox" style={{ width: "auto" }} checked={auto.enabled} onChange={(e) => setAuto({ ...auto, enabled: e.target.checked })} /> Enable automatic simulation
              </label>
              <div className="grid cols-2" style={{ gap: 10 }}>
                <div className="fld-row"><label className="fld">Min profit threshold ($)</label><input type="number" value={auto.min_profit_usd} onChange={(e) => setAuto({ ...auto, min_profit_usd: e.target.value })} /></div>
                <div className="fld-row"><label className="fld">Max borrow (USD)</label><input type="number" value={auto.max_borrow_usd} onChange={(e) => setAuto({ ...auto, max_borrow_usd: e.target.value })} /></div>
                <div className="fld-row"><label className="fld">Max slippage (bps)</label><input type="number" value={auto.max_slippage_bps} onChange={(e) => setAuto({ ...auto, max_slippage_bps: e.target.value })} /></div>
              </div>
              <button className="btn" onClick={saveAuto}>Save auto-simulation settings</button>
            </div>
          </div>

          {result && (
            <div className="card section-gap">
              <h3>Simulation result <span className="tag tag-demo">{result.demo ? "DEMO" : "LIVE BACKEND"}</span></h3>
              <div className="grid cols-3" style={{ gap: 10 }}>
                <div><span className="muted">ID</span><div className="mono">{result.id}</div></div>
                <div><span className="muted">Network / strategy</span><div>{result.network} · {result.strategy}</div></div>
                <div><span className="muted">Provider / asset</span><div>{result.provider} · {result.borrow_asset}</div></div>
                <div><span className="muted">Borrowed</span><div>{usd(result.borrow_amount_usd, 0)}</div></div>
                <div><span className="muted">Expected repayment</span><div>{usd(result.expected_repay_usd)}</div></div>
                <div><span className="muted">Flash fee / DEX fees</span><div>{usd(result.flash_fee_usd)} / {usd(result.dex_fees_usd)}</div></div>
                <div><span className="muted">Est. gas cost</span><div>{usd(result.gas_cost_usd)}</div></div>
                <div><span className="muted">Gross → net</span><div>{usd(result.gross_profit_usd)} → <b className={result.status === "success" ? "pos" : "neg"}>{usd(result.net_profit_usd)}</b> ({pct(result.profit_pct, 4)})</div></div>
                <div><span className="muted">Status</span><div><StatusBadge status={result.status} /></div></div>
              </div>
              {result.failure_reason && <div className="neg" style={{ marginTop: 8 }}>Failure reason: {result.failure_reason}</div>}
              {result.note && <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>{result.note}</div>}
              <div className="flow section-gap">
                {["Borrow " + result.borrow_asset + " (" + usd(result.borrow_amount_usd, 0) + ") from " + result.provider,
                  ...result.route.map((l) => "Swap " + l.from + " → " + l.to + " on " + l.dex),
                  "Repay flash loan (" + usd(result.expected_repay_usd) + ")",
                  "Remaining: " + usd(result.net_profit_usd) + (result.status === "success" ? " simulated profit" : " — no profit, trade reverts")].map((t, i) => (
                  <React.Fragment key={i}>{i > 0 && <div className="flow-arrow">↓</div>}<div className="flow-step">{t}</div></React.Fragment>
                ))}
              </div>
            </div>
          )}

          <div className="card section-gap">
            <h3>Simulation history</h3>
            <div className="toolbar">
              <div className="fld-row" style={{ width: 130 }}><label className="fld">Network</label><select value={hf.network} onChange={(e) => setHf({ ...hf, network: e.target.value })}><option value="">All</option><option value="base">Base</option><option value="arbitrum">Arbitrum</option></select></div>
              <div className="fld-row" style={{ width: 150 }}><label className="fld">Provider</label><select value={hf.provider} onChange={(e) => setHf({ ...hf, provider: e.target.value })}><option value="">All</option><option value="aave_v3">Aave V3</option><option value="balancer_vault">Balancer</option></select></div>
              <div className="fld-row" style={{ width: 130 }}><label className="fld">Status</label><select value={hf.status} onChange={(e) => setHf({ ...hf, status: e.target.value })}><option value="">All</option><option value="success">Success</option><option value="failed">Failed</option></select></div>
              <div className="fld-row" style={{ width: 200 }}><label className="fld">Search</label><input value={hf.q} onChange={(e) => setHf({ ...hf, q: e.target.value })} placeholder="ID or route…" /></div>
              <div className="fld-row"><label className="fld">&nbsp;</label><button className="btn" onClick={() => downloadCsv("simulations.csv", filtered.map(({ route, ...r }) => ({ ...r, route: route?.map((l) => l.from + ">" + l.to + "@" + l.dex).join("->") })))}>Export CSV</button></div>
            </div>
            <DataTable rows={filtered} columns={cols} onRow={setResult} empty="No simulations yet. Run one above or let the scanner auto-simulate." />
          </div>

          <div className="card section-gap">
            <h3>Simulation comparison</h3>
            <button className="btn sm" onClick={() => setCompare(true)}>Open comparison view</button>
            {compare && <CompareView sims={sims} onClose={() => setCompare(false)} />}
          </div>
        </>
      )}
    </Page>
  );
}

function CompareView({ sims, onClose }) {
  const [by, setBy] = useState("provider");
  const groups = {};
  sims.forEach((s) => {
    let k;
    if (by === "provider") k = s.provider;
    else if (by === "asset") k = s.borrow_asset;
    else if (by === "network") k = s.network;
    else if (by === "strategy") k = s.strategy;
    else k = s.borrow_amount_usd >= 30000 ? "$30k+" : "<$30k";
    (groups[k] = groups[k] || []).push(s);
  });
  const rows = Object.entries(groups).map(([k, g]) => ({
    group: k, count: g.length, success: g.filter((s) => s.status === "success").length,
    total_net: +g.reduce((a, s) => a + s.net_profit_usd, 0).toFixed(2), avg_net: +(g.reduce((a, s) => a + s.net_profit_usd, 0) / g.length).toFixed(2),
  })).sort((a, b) => b.total_net - a.total_net);
  return (
    <Modal title="Compare simulations" onClose={onClose}>
      <div className="fld-row" style={{ width: 220 }}><label className="fld">Group by</label>
        <select value={by} onChange={(e) => setBy(e.target.value)}>
          <option value="provider">Provider (Aave vs Balancer)</option><option value="asset">Borrowing asset</option>
          <option value="network">Network (Base vs Arbitrum)</option><option value="strategy">Two-DEX vs triangular</option><option value="amount">Borrowing amount</option>
        </select></div>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Group</th><th>Runs</th><th>Success</th><th>Total net (sim)</th><th>Avg net (sim)</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.group}><td>{r.group}</td><td>{r.count}</td><td>{r.success}</td><td className="pos">{usd(r.total_net)}</td><td>{usd(r.avg_net)}</td></tr>)}</tbody></table></div>
      <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>Built only from actual simulation records shown in history.</div>
    </Modal>
  );
}
