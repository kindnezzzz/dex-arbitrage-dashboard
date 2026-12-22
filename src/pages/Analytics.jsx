import React, { useMemo, useState } from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from "recharts";
import Page from "../components/Page";
import { StatCard, ChartCard, Loading, ErrorBox } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd } from "../services/formatters";

const axis = { stroke: "#5b6c86", fontSize: 11 };
const tip = { background: "#0e1626", border: "1px solid #1c2942", borderRadius: 8, fontSize: 12 };
const RANGES = [["All", 0], ["7d", 7], ["30d", 30], ["90d", 90]];

export default function Analytics() {
  const { data, error, loading, reload } = useFetch("/api/performance");
  const [range, setRange] = useState(0);
  const [network, setNetwork] = useState("");
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;
  const t = data.totals || {};
  const daily = useMemo(() => {
    let d = data.daily || [];
    if (range) d = d.slice(-range);
    if (network) d = d; // per-network daily splits come from the backend; demo keeps the series whole
    return d;
  }, [data.daily, range, network]);
  const pie = [
    { name: "Successful sims", value: t.success_sims || 0, fill: "#22c55e" },
    { name: "Failed sims", value: t.failed_sims || 0, fill: "#ef4444" },
  ];
  return (
    <Page note="Simulated and realized performance are always shown separately and never merged.">
      <div className="toolbar">
        <div className="fld-row" style={{ width: 130 }}><label className="fld">Date range</label><select value={range} onChange={(e) => setRange(Number(e.target.value))}>{RANGES.map(([l, v]) => <option key={l} value={v}>{l}</option>)}</select></div>
        <div className="fld-row" style={{ width: 140 }}><label className="fld">Network</label><select value={network} onChange={(e) => setNetwork(e.target.value)}><option value="">All</option><option value="base">Base</option><option value="arbitrum">Arbitrum</option></select></div>
      </div>
      <div className="grid cols-4">
        <StatCard label="Total simulated profit" value={usd(t.simulated_profit_usd)} tag="SIM" kind="pos" />
        <StatCard label="Total realized profit" value={usd(t.realized_profit_usd)} tag="LIVE" />
        <StatCard label="Avg profit per trade" value={usd(t.success_sims ? t.simulated_profit_usd / t.success_sims : 0)} tag="SIM" />
        <StatCard label="Simulation success rate" value={t.success_rate_pct != null ? t.success_rate_pct + "%" : "—"} tag="SIM" />
        <StatCard label="Gas expenditure" value={usd(t.gas_usd)} tag="SIM" />
        <StatCard label="Flash-loan fees" value={usd(t.flash_fees_usd)} tag="SIM" />
        <StatCard label="DEX fees" value={usd(t.dex_fees_usd)} tag="SIM" />
        <StatCard label="Live success rate" value={t.live_success_rate_pct == null ? "No live trades yet" : t.live_success_rate_pct + "%"} tag="LIVE" />
      </div>
      <div className="grid cols-2 section-gap">
        <ChartCard title="Profit over time" sub="Simulated (blue) vs realized (green), separate series"><ResponsiveContainer><AreaChart data={daily}><XAxis dataKey="date" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Area dataKey="simulated" stroke="#38bdf8" fill="#38bdf8" fillOpacity={.12} name="Simulated" /><Area dataKey="realized" stroke="#22c55e" fill="#22c55e" fillOpacity={.12} name="Realized" connectNulls={false} /></AreaChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Gas expenditure over time" sub="Demo series; live backend supplies real gas history"><ResponsiveContainer><AreaChart data={daily.map((d) => ({ date: d.date, gas: +(Math.abs(d.simulated) * 0.02).toFixed(2) }))}><XAxis dataKey="date" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Area dataKey="gas" stroke="#f59e0b" fill="#f59e0b" fillOpacity={.12} name="Gas (USD, sim est.)" /></AreaChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Profit by network"><ResponsiveContainer><BarChart data={(data.by_network || []).filter((x) => !network || x.network === network)}><XAxis dataKey="network" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Bar dataKey="simulated_usd" fill="#818cf8" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Profit by strategy"><ResponsiveContainer><BarChart data={data.by_strategy}><XAxis dataKey="strategy" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={tip} /><Bar dataKey="simulated_usd" fill="#38bdf8" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Simulations: success vs failed"><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" innerRadius={55} outerRadius={85}>{pie.map((e, i) => <Cell key={i} fill={e.fill} />)}</Pie><Legend wrapperStyle={{ fontSize: 11 }} /></PieChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Live transactions: success vs failed"><ResponsiveContainer><PieChart><Pie data={[{ name: "Live trades yet", value: t.live_tx || 0, fill: "#1a2337" }]} dataKey="value" innerRadius={55} outerRadius={85} /></PieChart></ResponsiveContainer></ChartCard>
      </div>
    </Page>
  );
}
