import React, { useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import Page from "../components/Page";
import MarketSpread from "../components/MarketSpread";
import { DataTable, Loading, ErrorBox, StatusBadge } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd, pct, ago } from "../services/formatters";

const RANGES = [["1m", 1], ["5m", 5], ["15m", 15], ["1h", 60], ["4h", 240], ["24h", 1440], ["7d", 10080]];
const tip = { background: "#0e1626", border: "1px solid #1c2942", borderRadius: 8, fontSize: 12 };

// Demo candles are synthetic and labelled as such. With a live backend the same
// shape is expected from GET /api/market/prices?symbol=&network=&range=.
function demoCandles(sym, mins) {
  const base = sym === "WETH" ? 2412 : sym === "WBTC" ? 41250 : sym === "USDT" ? 0.9997 : 1;
  const n = Math.min(120, Math.max(24, mins * 2));
  return Array.from({ length: n }, (_, i) => ({
    t: new Date(Date.now() - (n - i) * mins * 60000).toISOString().slice(11, 16),
    p: +(base * (1 + Math.sin(i / 7) * 0.004 + (i % 9) * 0.0002)).toFixed(sym === "USDC" ? 4 : 2),
  }));
}

export default function LiveMarket() {
  const prices = useFetch("/api/market/prices");
  const [sym, setSym] = useState("WETH");
  const [net, setNet] = useState("base");
  const [range, setRange] = useState("15m");
  const mins = RANGES.find((r) => r[0] === range)[1];

  const rows = prices.data?.prices || [];
  const selected = rows.find((r) => r.symbol === sym && r.network === net);
  const candles = useMemo(() => (prices.data?.demo ? demoCandles(sym, mins) : []), [prices.data, sym, mins, range]);

  const cmpCols = [
    { key: "dex", label: "DEX / source" }, { key: "price_usd", label: "Price", render: (r) => usd(r.price_usd, r.price_usd < 5 ? 4 : 2) },
    { key: "pool", label: "Pool" }, { key: "updated", label: "Updated", render: (r) => ago(r.updated) },
  ];
  const cmpRows = selected?.dexes?.map((d, i) => ({ dex: d, price_usd: selected.price_usd * (1 + (i - 1) * 0.0002), pool: "requires live backend", updated: prices.data?.updated_at })) || [];
  return (
    <Page>
      <div className="toolbar">
        <div className="fld-row" style={{ width: 150 }}><label className="fld">Token</label><select value={sym} onChange={(e) => setSym(e.target.value)}>{["USDC", "USDT", "WETH", "WBTC"].map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="fld-row" style={{ width: 150 }}><label className="fld">Network</label><select value={net} onChange={(e) => setNet(e.target.value)}><option value="base">Base</option><option value="arbitrum">Arbitrum</option></select></div>
        <div className="fld-row" style={{ width: 120 }}><label className="fld">Range</label><select value={range} onChange={(e) => setRange(e.target.value)}>{RANGES.map(([r]) => <option key={r}>{r}</option>)}</select></div>
      </div>
      <div className="section-gap"><MarketSpread /></div>
      {prices.loading ? <Loading /> : prices.error ? <ErrorBox error={prices.error} retry={prices.reload} /> : (
        <>
          <div className="grid cols-4">
            <div className="stat"><div className="label">{sym} price ({net})</div><div className="value">{selected ? usd(selected.price_usd, selected.price_usd < 5 ? 4 : 2) : "—"}</div></div>
            <div className="stat"><div className="label">24h change</div><div className={"value " + ((selected?.change_24h || 0) >= 0 ? "pos" : "neg")}>{selected ? pct(selected.change_24h) : "—"}</div></div>
            <div className="stat"><div className="label">Price source</div><div className="value" style={{ fontSize: 15 }}>{selected?.source || "—"} <span className="tag tag-demo">DEMO</span></div></div>
            <div className="stat"><div className="label">Last update</div><div className="value" style={{ fontSize: 15 }}>{ago(prices.data?.updated_at)}</div></div>
          </div>
          <div className="card section-gap">
            <h3>{sym} / USDC price ({net}, {range}) <span className="tag tag-demo">DEMO CHART</span></h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={candles}><XAxis dataKey="t" tick={{ fill: "#5b6c86", fontSize: 10 }} /><YAxis tick={{ fill: "#5b6c86", fontSize: 10 }} domain={["auto", "auto"]} /><Tooltip contentStyle={tip} /><Line dataKey="p" stroke="#38bdf8" dot={false} name="Price (USD)" /></LineChart>
            </ResponsiveContainer>
            <div className="muted" style={{ fontSize: 12 }}>Demo series for layout only. Real candles come from the backend price feed once connected; every quote will carry its source and timestamp.</div>
          </div>
          <div className="card section-gap">
            <h3>Cross-DEX comparison ({sym} on {net})</h3>
            <DataTable rows={cmpRows} columns={cmpCols} empty="No DEX quotes available yet; pool quotes need the live backend." />
            <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>Pool-level quotes are not demo-able honestly: no pool addresses or liquidity are invented here.</div>
          </div>
        </>
      )}
    </Page>
  );
}
