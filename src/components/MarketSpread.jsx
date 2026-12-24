import React, { useEffect, useState } from "react";
import { ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import useFetch from "../hooks/useFetch";
import { usd } from "../services/formatters";

const tip = { background: "#0d1224", border: "1px solid rgba(80,110,180,.35)", borderRadius: 8, fontSize: 12 };
const axis = { stroke: "#5b6c86", fontSize: 11 };
const fmtK = (v) => (v >= 1000 ? (v / 1000).toFixed(2) + "k" : v?.toFixed ? v.toFixed(2) : v);
// Non-stable-quoted pairs (LINK/WETH, CBBTC/WETH, ...) are priced in their quote
// token, not USD, so they render as plain units instead of a dollar figure.
const STABLE_QUOTES = new Set(["USDC", "USDT", "USDC_E", "DAI"]);
const isUsdPair = (pair) => { const q = pair?.split("/")[1]; return !q || STABLE_QUOTES.has(q); };
const fmtPairVal = (v, pair) => (v == null ? "—" : isUsdPair(pair) ? usd(v, v < 5 ? 4 : 2) : v.toFixed(6));

// Dual-market price chart: Base vs Arbitrum mid-prices from verified live
// pools (median across the chain's pools each scanner tick) plus the spread
// between them. Nothing here is demo or synthetic: no data means "not yet sampled".
export default function MarketSpread({ height = 280 }) {
  const { data, error, loading, reload } = useFetch("/api/market/prices?minutes=240");
  const [pair, setPair] = useState("");
  useEffect(() => { const id = setInterval(reload, 45000); return () => clearInterval(id); }, [reload]);

  const pairs = data?.pairs || [];
  const chosen = pair && pairs.includes(pair) ? pair : (pairs.includes("WETH/USDC") ? "WETH/USDC" : pairs[0] || "");
  const rows = chosen ? data?.series?.[chosen] || [] : [];
  const last = chosen ? data?.latest?.[chosen] : null;
  const spreadPos = (last?.spread_abs || 0) >= 0;

  return (
    <div className="card">
      <h3>Dual-market price &amp; spread {chosen && <span className="sub">· {chosen}</span>}
        {pairs.length > 1 && (
          <select value={chosen} onChange={(e) => setPair(e.target.value)}
            style={{ marginLeft: 10, fontSize: 12, background: "#0d1224", color: "#dfe8ff",
                     border: "1px solid rgba(80,110,180,.35)", borderRadius: 6, padding: "3px 6px" }}>
            {pairs.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        )}
      </h3>
      <div className="sub" style={{ marginBottom: 10 }}>
        Live pool mid-prices read on-chain each scanner tick (~30s). Spread = Arbitrum − Base, in $ and basis points.
      </div>
      {loading ? <div className="loading"><span className="spin" /></div>
        : error ? <div className="empty">Could not load price series. <button className="btn sm" onClick={reload}>Retry</button></div>
        : rows.length === 0 || !chosen ? (
          <div className="empty">Collecting live price samples — the chart fills as the scanner reads the pools every ~30 seconds.</div>
        ) : (
          <>
            <div className="grid cols-3" style={{ gap: 10, marginBottom: 12 }}>
              <div>
                <div className="muted" style={{ fontSize: 10.5, letterSpacing: .8, fontWeight: 700 }}>BASE PRICE</div>
                <div className="value" style={{ fontSize: 18, fontWeight: 800 }}>{fmtPairVal(last?.base, chosen)}</div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: 10.5, letterSpacing: .8, fontWeight: 700 }}>ARBITRUM PRICE</div>
                <div className="value" style={{ fontSize: 18, fontWeight: 800 }}>{fmtPairVal(last?.arbitrum, chosen)}</div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: 10.5, letterSpacing: .8, fontWeight: 700 }}>SPREAD (ARB − BASE)</div>
                <div className={"value " + (spreadPos ? "pos" : "neg")} style={{ fontSize: 18, fontWeight: 800 }}>
                  {last?.spread_abs != null ? (spreadPos ? "+" : "") + (isUsdPair(chosen) ? usd(last.spread_abs, 4) : last.spread_abs.toFixed(6)) : "—"}
                  {last?.spread_bps != null && <span style={{ fontSize: 12, marginLeft: 6 }}>{spreadPos ? "+" : ""}{last.spread_bps.toFixed(2)} bps</span>}
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={height}>
              <ComposedChart data={rows} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="rgba(80,110,180,.14)" strokeDasharray="3 3" />
                <XAxis dataKey="t" tick={axis} minTickGap={40} />
                <YAxis yAxisId="p" tick={axis} domain={["auto", "auto"]} tickFormatter={fmtK} width={56} />
                <YAxis yAxisId="s" orientation="right" tick={axis} tickFormatter={(v) => v + "bp"} width={46} />
                <Tooltip contentStyle={tip} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="s" dataKey="spread_bps" name="Spread (bps)" radius={[3, 3, 0, 0]} maxBarSize={10}>
                  {rows.map((r, i) => <Cell key={i} fill={(r.spread_bps || 0) >= 0 ? "rgba(52,211,153,.45)" : "rgba(251,113,133,.45)"} />)}
                </Bar>
                <Line yAxisId="p" dataKey="base" name="Base" stroke="#3ddcff" strokeWidth={2} dot={false} connectNulls />
                <Line yAxisId="p" dataKey="arbitrum" name="Arbitrum" stroke="#ff4fd8" strokeWidth={2} dot={false} connectNulls />
              </ComposedChart>
            </ResponsiveContainer>
          </>
        )}
    </div>
  );
}
