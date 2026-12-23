import React from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from "recharts";
import Page from "../components/Page";
import MarketSpread from "../components/MarketSpread";
import { StatCard, ChartCard, DataTable, Loading, ErrorBox, StatusBadge } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd, num, ago } from "../services/formatters";

const axis = { stroke: "#5b6c86", fontSize: 11 };
const tip = { background: "#0e1626", border: "1px solid #1c2942", borderRadius: 8, fontSize: 12 };

export default function Overview() {
  const { data, error, loading, reload } = useFetch("/api/dashboard/overview");
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const s = data.stats || {};
  const successPie = [{ name: "Successful sims", value: s.simulations_success || 0, fill: "#22c55e" }, { name: "Failed sims", value: s.simulations_failed || 0, fill: "#ef4444" }];
  return (
    <Page note={"Last data refresh: " + new Date().toLocaleTimeString() + (data.demo ? " (demo feed)" : "")}>
      <div className="grid cols-4">
        <StatCard label="Opportunities detected" value={num(s.opportunities_detected)} tag="SIM" />
        <StatCard label="Being evaluated" value={num(s.evaluating_now)} tag="SIM" />
        <StatCard label="Simulations success / failed" value={(s.simulations_success || 0) + " / " + (s.simulations_failed || 0)} tag="SIM" />
        <StatCard label="Simulated net profit" value={usd(s.simulated_net_profit_usd)} tag="SIM" kind="pos" />
        <StatCard label="Realized profit (live)" value={usd(s.realized_profit_usd)} tag="LIVE" />
        <StatCard label="Gas spent (sim / live)" value={usd(s.simulated_gas_usd) + " / " + usd(s.realized_gas_usd)} />
        <StatCard label="Flash-loan fees (sim)" value={usd(s.flash_fees_usd)} tag="SIM" />
        <StatCard label="Tx submitted / success / failed" value={(s.tx_submitted || 0) + " / " + (s.tx_success || 0) + " / " + (s.tx_failed || 0)} tag="LIVE" />
      </div>

      <div className="section-gap"><MarketSpread height={260} /></div>

      <div className="grid cols-2 section-gap">
        <ChartCard title="Profit over time" sub="Simulated vs realized, kept separate"><ResponsiveContainer><AreaChart data={data.profit_over_time}><XAxis dataKey="date" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Area dataKey="simulated" stroke="#38bdf8" fill="#38bdf8" fillOpacity={.12} name="Simulated (USD)" /><Area dataKey="realized" stroke="#22c55e" fill="#22c55e" fillOpacity={.12} name="Realized (USD)" connectNulls={false} /></AreaChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Opportunities detected over time"><ResponsiveContainer><AreaChart data={data.opportunities_over_time}><XAxis dataKey="date" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Area dataKey="count" stroke="#818cf8" fill="#818cf8" fillOpacity={.12} name="Opportunities" /></AreaChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Simulations: success vs failed"><ResponsiveContainer><PieChart><Pie data={successPie} dataKey="value" innerRadius={55} outerRadius={85} label={false}>{successPie.map((e, i) => <Cell key={i} fill={e.fill} />)}</Pie><Legend wrapperStyle={{ fontSize: 11 }} /></PieChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Simulated profit by strategy"><ResponsiveContainer><BarChart data={data.profit_by_strategy}><XAxis dataKey="strategy" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Bar dataKey="simulated_usd" fill="#38bdf8" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Profit by DEX (simulated)"><ResponsiveContainer><BarChart data={data.profit_by_dex}><XAxis dataKey="dex" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Bar dataKey="simulated_usd" fill="#a78bfa" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Profit by flash-loan provider (simulated)"><ResponsiveContainer><BarChart data={data.profit_by_provider}><XAxis dataKey="provider" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Bar dataKey="simulated_usd" fill="#f59e0b" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Profit by borrowing asset (simulated)"><ResponsiveContainer><BarChart data={data.profit_by_asset}><XAxis dataKey="asset" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Bar dataKey="simulated_usd" fill="#22c55e" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>
      </div>

      <div className="grid cols-2 section-gap">
        <div className="card">
          <h3>Bot status</h3>
          <div className="grid cols-2" style={{ gap: 8 }}>
            <div><span className="muted">Status</span><div><StatusBadge status={data.bot?.status} /></div></div>
            <div><span className="muted">Mode</span><div><StatusBadge status={data.bot?.mode} /></div></div>
            <div><span className="muted">Live execution</span><div><StatusBadge status={data.bot?.live_permitted ? "enabled" : "disabled"} /></div></div>
            <div><span className="muted">Kill switch</span><div><StatusBadge status={data.bot?.kill_switch ? "engaged" : "off"} /></div></div>
            <div><span className="muted">Network</span><div>{data.bot?.network || "—"}</div></div>
            <div><span className="muted">Scanner</span><div><StatusBadge status={data.bot?.scanner_active ? "active" : "idle"} /></div></div>
          </div>
          <h3 style={{ marginTop: 16 }}>System health</h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {Object.entries(data.system_health || {}).filter(([k]) => k !== "providers").map(([k, v]) => (
              <span key={k} className="badge neutral">{k}: {String(v)}</span>
            ))}
            {(data.system_health?.providers || []).map((p) => <span key={p.id} className="badge neutral">{p.name}: {p.status}</span>)}
          </div>
        </div>
        <div className="card">
          <h3>Best opportunity right now</h3>
          {data.best_opportunity ? (
            <>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{data.best_opportunity.pair} · {data.best_opportunity.network}</div>
              <div className="muted" style={{ fontSize: 12.5 }}>{data.best_opportunity.buy_dex} → {data.best_opportunity.sell_dex}</div>
              <div className="grid cols-3" style={{ marginTop: 10 }}>
                <div><span className="muted">Net (sim est.)</span><div className="pos" style={{ fontWeight: 700 }}>{usd(data.best_opportunity.net_profit_usd)}</div></div>
                <div><span className="muted">Profit %</span><div>{data.best_opportunity.profit_pct}%</div></div>
                <div><span className="muted">Quote age</span><div>{ago(data.best_opportunity.last_quote)}</div></div>
              </div>
              <div className="banner" style={{ marginTop: 12 }}>Estimated figure only. It must pass a real simulation before any trade.</div>
            </>
          ) : <div className="empty">No opportunities yet.</div>}
        </div>
      </div>

      <div className="grid cols-2 section-gap">
        <div className="card"><h3>Latest simulations</h3><DataTable empty="No simulations yet." columns={[
          { key: "id", label: "ID" }, { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
          { key: "net_profit_usd", label: "Net (sim)", render: (r) => usd(r.net_profit_usd) }, { key: "created_at", label: "When", render: (r) => ago(r.created_at) },
        ]} rows={data.latest_simulations} /></div>
        <div className="card"><h3>Latest transactions</h3><DataTable empty="No transactions yet." columns={[
          { key: "id", label: "ID" }, { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
          { key: "network", label: "Network" }, { key: "created_at", label: "When", render: (r) => ago(r.created_at) },
        ]} rows={data.latest_transactions} /></div>
      </div>
    </Page>
  );
}
