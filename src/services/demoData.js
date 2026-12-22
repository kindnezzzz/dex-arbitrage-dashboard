// DEMO DATASET. Everything here is fabricated sample data used ONLY to let the
// dashboard be explored before the backend is connected. Every payload carries
// demo:true and the UI shows a DEMO badge. It never claims to be chain data,
// real profit, or a real transaction.
const now = Date.now();
const ago = (min) => new Date(now - min * 60000).toISOString();

const NETWORKS = [
  { slug: "base", name: "Base", chain_id: 8453, rpc_status: "unknown-demo", ws_status: "unknown-demo", latest_block: null, gas_gwei: null, latency_ms: null, last_update: null, demo: true },
  { slug: "arbitrum", name: "Arbitrum", chain_id: 42161, rpc_status: "unknown-demo", ws_status: "unknown-demo", latest_block: null, gas_gwei: null, latency_ms: null, last_update: null, demo: true },
];

const ASSETS = [
  { symbol: "USDC", name: "USD Coin", network: "base", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6, enabled: true, max_borrow_usd: 100000, min_liquidity_usd: 50000, providers: ["aave_v3"], dexes: ["uniswap_v3", "aerodrome"], status: "verified-address", demo: true },
  { symbol: "WETH", name: "Wrapped Ether", network: "base", address: "0x4200000000000000000000000000000000000006", decimals: 18, enabled: true, max_borrow_usd: 100000, min_liquidity_usd: 50000, providers: ["aave_v3"], dexes: ["uniswap_v3", "aerodrome"], status: "verified-address", demo: true },
  { symbol: "USDC", name: "USD Coin (native)", network: "arbitrum", address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6, enabled: true, max_borrow_usd: 100000, min_liquidity_usd: 50000, providers: ["aave_v3"], dexes: ["uniswap_v3", "camlot", "sushiswap"], status: "verified-address", demo: true },
  { symbol: "WETH", name: "Wrapped Ether", network: "arbitrum", address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", decimals: 18, enabled: true, max_borrow_usd: 100000, min_liquidity_usd: 50000, providers: ["aave_v3"], dexes: ["uniswap_v3", "camlot", "sushiswap"], status: "verified-address", demo: true },
  { symbol: "USDT", name: "Tether USD", network: "arbitrum", address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6, enabled: false, max_borrow_usd: 50000, min_liquidity_usd: 50000, providers: ["aave_v3"], dexes: ["uniswap_v3"], status: "unverified-on-base", demo: true },
  { symbol: "WBTC", name: "Wrapped BTC", network: "arbitrum", address: "0x2f2a2543B76A416654216F7C2bC1E0C4f6b3b3b3", decimals: 8, enabled: false, max_borrow_usd: 0, min_liquidity_usd: 100000, providers: [], dexes: ["uniswap_v3"], status: "address-unverified", demo: true },
];

const PROVIDERS = [
  { id: "aave_v3", name: "Aave V3", networks: ["base", "arbitrum"], status: "not-verified-live", fee_bps: 5, assets: ["USDC", "USDT", "WETH"], liquidity_usd: null, max_borrow_usd: null, successful: 0, failed: 0, avg_cost_usd: null, enabled: true, priority: 1, auto_select: true, demo: true, note: "Phase 1 verified pool addresses; live liquidity needs the connected backend." },
  { id: "balancer_vault", name: "Balancer Vault", networks: ["base", "arbitrum"], status: "not-verified-live", fee_bps: 0, assets: ["WETH", "USDC"], liquidity_usd: null, max_borrow_usd: null, successful: 0, failed: 0, avg_cost_usd: null, enabled: true, priority: 2, auto_select: true, demo: true, note: "Vault address verified on both chains; Dec 2025 exploit is a standing risk." },
  { id: "uniswap_v2_flash", name: "Uniswap V2-style flash swaps", networks: ["base", "arbitrum"], status: "not-integrated", fee_bps: 30, assets: ["WETH"], liquidity_usd: null, max_borrow_usd: null, successful: 0, failed: 0, avg_cost_usd: null, enabled: false, priority: 3, auto_select: false, demo: true, note: "Adapter stub exists; not verified." },
];

const DEXES = [
  { id: "uniswap_v3", name: "Uniswap V3", network: "base", status: "integrated-adapter", pools: null, pairs: null, liquidity_usd: null, fee_tiers: "0.01-1%", last_quote: null, errors: null, enabled: true, demo: true },
  { id: "aerodrome", name: "Aerodrome", network: "base", status: "pending-integration", pools: null, pairs: null, liquidity_usd: null, fee_tiers: "variable", last_quote: null, errors: null, enabled: false, demo: true },
  { id: "uniswap_v3", name: "Uniswap V3", network: "arbitrum", status: "integrated-adapter", pools: null, pairs: null, liquidity_usd: null, fee_tiers: "0.01-1%", last_quote: null, errors: null, enabled: true, demo: true },
  { id: "camlot", name: "Camelot", network: "arbitrum", status: "pending-integration", pools: null, pairs: null, liquidity_usd: null, fee_tiers: "variable", last_quote: null, errors: null, enabled: false, demo: true },
  { id: "sushiswap", name: "SushiSwap", network: "arbitrum", status: "pending-integration", pools: null, pairs: null, liquidity_usd: null, fee_tiers: "0.3%", last_quote: null, errors: null, enabled: false, demo: true },
];

const routeOptions = [
  { buy_dex: "uniswap_v3", sell_dex: "sushiswap", token: "WETH/USDC" },
  { buy_dex: "uniswap_v3", sell_dex: "camlot", token: "WETH/USDC" },
  { buy_dex: "camlot", sell_dex: "uniswap_v3", token: "WETH/USDT" },
  { buy_dex: "uniswap_v3", sell_dex: "aerodrome", token: "WETH/USDC" },
];
const opportunities2 = Array.from({ length: 9 }, (_, i) => {
  const r = routeOptions[i % routeOptions.length];
  const net = i % 2 ? "arbitrum" : "base";
  const gross = 12 + i * 7.3;
  const fees = 2 + i * 1.1, gas = 1.4 + i * 0.35, fl = 0.5 + i * 0.12;
  return {
    id: "demo-opp-" + (1000 + i), kind: "two_dex", network: net, pair: r.token, buy_dex: r.buy_dex, sell_dex: r.sell_dex,
    buy_price: 2400 + i * 0.4, sell_price: 2400 + i * 0.4 + (i % 3 ? 0.8 : 0.2), price_diff_bps: (i % 3 ? 8 : 2),
    liquidity_usd: null, borrow_asset: "USDC", borrow_amount_usd: 25000 + i * 5000, provider: "aave_v3",
    flash_fee_usd: fl, dex_fees_usd: fees, gas_cost_usd: gas, gross_profit_usd: gross,
    net_profit_usd: +(gross - fees - gas - fl).toFixed(2), profit_pct: +(((gross - fees - gas - fl) / (25000 + i * 5000)) * 100).toFixed(4),
    slippage_bps: 20 + i * 3, last_quote: ago(2 + i), status: i % 4 === 3 ? "stale" : "fresh", demo: true,
  };
});
const opportunities3 = Array.from({ length: 5 }, (_, i) => {
  const net = i % 2 ? "base" : "arbitrum";
  const out = 25100 + i * 60, borrow = 25000 + i * 2000;
  const netp = +(out - borrow - (6 + i) - (1.6 + i * 0.2) - 0.5).toFixed(2);
  return {
    id: "demo-opp-" + (2000 + i), kind: "triangular", network: net, route: ["USDC", "WETH", "WBTC", "USDC"].slice(0, i % 2 ? 4 : 4),
    legs: [
      { from: "USDC", to: "WETH", dex: "uniswap_v3" }, { from: "WETH", to: "WBTC", dex: "camlot" }, { from: "WBTC", to: "USDC", dex: "uniswap_v3" },
    ],
    start_asset: "USDC", borrow_amount_usd: borrow, expected_output_usd: out,
    total_fees_usd: +(6 + i).toFixed(2), gas_cost_usd: +(1.6 + i * 0.2).toFixed(2),
    net_profit_usd: netp, profit_pct: +((netp / borrow) * 100).toFixed(4), last_quote: ago(3 + i * 2),
    status: "fresh", demo: true,
  };
});

const sims = Array.from({ length: 14 }, (_, i) => {
  const ok = i % 5 !== 4;
  const opp = opportunities2[i % opportunities2.length];
  const gross = 18 + i * 9, gas = 1.2 + i * 0.4, fees = 2.5 + i, fl = 1 + i * 0.3;
  return {
    id: "sim-" + (5000 + i), created_at: ago(20 + i * 95), network: opp.network, strategy: i % 6 === 5 ? "triangular" : "two_dex",
    provider: opp.provider, borrow_asset: "USDC", borrow_amount_usd: opp.borrow_amount_usd,
    route: [{ from: "USDC", to: "WETH", dex: opp.buy_dex }, { from: "WETH", to: "USDC", dex: opp.sell_dex }],
    start_balance_usd: 0, final_balance_usd: ok ? +(gross - fl - fees - gas).toFixed(2) : 0, expected_repay_usd: +(opp.borrow_amount_usd * 1.0005).toFixed(2),
    flash_fee_usd: fl, dex_fees_usd: fees, gas_cost_usd: gas, gross_profit_usd: gross,
    net_profit_usd: ok ? +(gross - fl - fees - gas).toFixed(2) : 0, profit_pct: ok ? 0.08 : 0,
    status: ok ? "success" : "failed", failure_reason: ok ? null : "price moved past max slippage during evaluation (demo failure)", demo: true,
  };
});

const txs = Array.from({ length: 8 }, (_, i) => ({
  id: "demo-tx-" + (300 + i), hash: null, created_at: ago(45 + i * 240), network: i % 2 ? "arbitrum" : "base",
  strategy: "two_dex", provider: "aave_v3", borrow_asset: "USDC", borrow_amount_usd: 25000 + i * 3000,
  route: "USDC > WETH > USDC", gas_used: null, gas_cost_usd: null, flash_fee_usd: null, final_output_usd: null,
  net_profit_usd: null, status: "simulation", explorer_url: null, demo: true,
}));

const profitSeries = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(now - (29 - i) * 86400000).toISOString().slice(0, 10),
  simulated: +(Math.sin(i / 3) * 40 + i * 2.5 + 30).toFixed(2), realized: null, opportunities: 40 + Math.round(Math.sin(i / 2) * 15 + i),
}));

export const demoNotifications = [
  { id: "n1", severity: "info", title: "Demo mode active", body: "All figures on every page are sample data until a backend URL is set in Settings.", at: ago(1), read: false },
  { id: "n2", severity: "warning", title: "No live market feed", body: "Price data needs the connected backend; the market page shows demo prices only.", at: ago(4), read: false },
  { id: "n3", severity: "info", title: "Simulation Lab ready", body: "Manual simulations run against demo logic and are labelled demo.", at: ago(9), read: true },
];

const gen = {
  "/api/health": () => ({ status: "demo", checks: { mode: "demo", kill_switch: false, database: "demo-only", redis: "demo-only", workers: [] }, demo: true }),
  "/api/status": () => ({ app: "DEX Arbitrage Bot", environment: "demo", mode: "simulation", live_permitted: false, kill_switch: false, networks: NETWORKS, admin_enabled: false, demo: true }),
  "/api/dashboard/overview": () => ({
    demo: true,
    stats: {
      opportunities_detected: opportunities2.length + opportunities3.length, evaluating_now: 2, simulations_success: sims.filter((s) => s.status === "success").length,
      simulations_failed: sims.filter((s) => s.status === "failed").length, simulated_net_profit_usd: +sims.reduce((a, s) => a + s.net_profit_usd, 0).toFixed(2),
      realized_profit_usd: 0, simulated_gas_usd: +sims.reduce((a, s) => a + s.gas_cost_usd, 0).toFixed(2), realized_gas_usd: 0,
      flash_fees_usd: +sims.reduce((a, s) => a + s.flash_fee_usd, 0).toFixed(2), tx_submitted: 0, tx_success: 0, tx_failed: 0, uptime_seconds: null,
    },
    bot: { status: "demo-mode", mode: "simulation", live_permitted: false, kill_switch: false, network: "base", scanner_active: false },
    best_opportunity: [...opportunities2].sort((a, b) => b.net_profit_usd - a.net_profit_usd)[0],
    latest_simulations: sims.slice(0, 5), latest_transactions: txs.slice(0, 4),
    system_health: { api: "demo", database: "demo-only", redis: "demo-only", scanner: "demo", providers: PROVIDERS.map((p) => ({ id: p.id, name: p.name, status: p.status })) },
    profit_by_strategy: [{ strategy: "two_dex", simulated_usd: +sims.filter((s) => s.strategy === "two_dex").reduce((a, s) => a + s.net_profit_usd, 0).toFixed(2) }, { strategy: "triangular", simulated_usd: +sims.filter((s) => s.strategy === "triangular").reduce((a, s) => a + s.net_profit_usd, 0).toFixed(2) }],
    profit_by_dex: [{ dex: "uniswap_v3", simulated_usd: 312.4 }, { dex: "sushiswap", simulated_usd: 118.2 }, { dex: "camlot", simulated_usd: 96.7 }],
    profit_by_provider: [{ provider: "aave_v3", simulated_usd: 401.1 }, { provider: "balancer_vault", simulated_usd: 126.2 }],
    profit_by_asset: [{ asset: "USDC", simulated_usd: 480.3 }, { asset: "WETH", simulated_usd: 47 }],
    profit_over_time: profitSeries.map((p) => ({ date: p.date, simulated: p.simulated, realized: p.realized })),
    opportunities_over_time: profitSeries.map((p) => ({ date: p.date, count: p.opportunities })),
  }),
  "/api/networks": () => ({ networks: NETWORKS, demo: true }),
  "/api/assets": () => ({ assets: ASSETS, demo: true }),
  "/api/market/assets": () => ({ assets: ASSETS, demo: true }),
  "/api/market/prices": () => ({
    demo: true, updated_at: ago(0), note: "Demo prices. Real prices come from the backend once connected.",
    prices: [
      { symbol: "USDC", network: "base", price_usd: 1.0, change_24h: 0.01, source: "demo-feed", dexes: ["uniswap_v3", "aerodrome"] },
      { symbol: "WETH", network: "base", price_usd: 2412.5, change_24h: -1.2, source: "demo-feed", dexes: ["uniswap_v3", "aerodrome"] },
      { symbol: "USDC", network: "arbitrum", price_usd: 1.0, change_24h: 0.0, source: "demo-feed", dexes: ["uniswap_v3", "sushiswap", "camlot"] },
      { symbol: "WETH", network: "arbitrum", price_usd: 2411.9, change_24h: -1.3, source: "demo-feed", dexes: ["uniswap_v3", "sushiswap", "camlot"] },
      { symbol: "USDT", network: "arbitrum", price_usd: 0.9997, change_24h: -0.01, source: "demo-feed", dexes: ["uniswap_v3"] },
      { symbol: "WBTC", network: "arbitrum", price_usd: 41250.0, change_24h: 0.6, source: "demo-feed", dexes: ["uniswap_v3"] },
    ],
  }),
  "/api/opportunities": (o) => {
    const all = [...opportunities2, ...opportunities3];
    const kind = o?.body?.strategy || o?.strategy;
    const list = kind ? all.filter((x) => x.kind === kind) : all;
    return { opportunities: list, demo: true, note: "Demo opportunities: illustrative numbers, never real quotes." };
  },
  "/api/routes": () => ({
    demo: true,
    routes: [
      { id: "r1", path: ["USDC", "WETH", "USDC"], legs: [{ from: "USDC", to: "WETH", dex: "uniswap_v3", pool: null, input_usd: 25000, output: 10.34, fee_bps: 5, price_impact_bps: 3, slippage_bps: 10 }, { from: "WETH", to: "USDC", dex: "sushiswap", pool: null, input_usd: 25000, output_usd: 25038, fee_bps: 30, price_impact_bps: 6, slippage_bps: 15 }], total_cost_bps: 53, est_final_profit_usd: 38.0 },
      { id: "r2", path: ["USDC", "WETH", "WBTC", "USDC"], legs: [{ from: "USDC", to: "WETH", dex: "uniswap_v3", pool: null, input_usd: 25000, output: 10.34, fee_bps: 5, price_impact_bps: 3, slippage_bps: 10 }, { from: "WETH", to: "WBTC", dex: "camlot", pool: null, input_usd: 25000, output: 0.606, fee_bps: 25, price_impact_bps: 5, slippage_bps: 12 }, { from: "WBTC", to: "USDC", dex: "uniswap_v3", pool: null, input_usd: 25000, output_usd: 25055, fee_bps: 5, price_impact_bps: 4, slippage_bps: 10 }], total_cost_bps: 69, est_final_profit_usd: 55.0 },
    ],
  }),
  "/api/providers": () => ({ providers: PROVIDERS, demo: true }),
  "/api/dexes": () => ({ dexes: DEXES, demo: true }),
  "/api/simulations": () => ({ simulations: sims, demo: true }),
  "/api/transactions": () => ({ transactions: txs, demo: true, note: "Demo records are labelled simulation; no fake transaction hashes are ever created." }),
  "/api/performance": () => ({
    demo: true,
    totals: { simulated_profit_usd: +sims.reduce((a, s) => a + s.net_profit_usd, 0).toFixed(2), realized_profit_usd: 0, gas_usd: +sims.reduce((a, s) => a + s.gas_cost_usd, 0).toFixed(2), flash_fees_usd: +sims.reduce((a, s) => a + s.flash_fee_usd, 0).toFixed(2), dex_fees_usd: +sims.reduce((a, s) => a + s.dex_fees_usd, 0).toFixed(2), success_sims: sims.filter((s) => s.status === "success").length, failed_sims: sims.filter((s) => s.status === "failed").length, success_rate_pct: +(((sims.filter((s) => s.status === "success").length / sims.length) * 100).toFixed(1)), live_tx: 0, live_success_rate_pct: null },
    daily: profitSeries, by_network: [{ network: "base", simulated_usd: 214.3 }, { network: "arbitrum", simulated_usd: 186.9 }], by_strategy: [{ strategy: "two_dex", simulated_usd: 355.6 }, { strategy: "triangular", simulated_usd: 45.6 }],
  }),
  "/api/logs": () => ({
    demo: true, logs: Array.from({ length: 12 }, (_, i) => ({
      id: "L" + i, at: ago(i * 3), severity: ["info", "info", "warning", "error"][i % 4], service: ["scanner", "simulation", "provider", "network", "api", "security"][i % 6],
      message: ["demo log entry: scanner tick (no live data)", "demo log entry: simulation queued", "demo log entry: provider status unknown", "demo log entry: rpc unreachable in demo"][i % 4], ref: null,
    })),
  }),
  "/api/settings": () => ({
    demo: true, backend_api_url: "", settings: {
      default_network: "base", execution_mode: "simulation", min_profit_usd: 5, max_borrow_usd: 100000, max_gas_cost_usd: 5, max_slippage_bps: 50, min_liquidity_usd: 50000,
      auto_simulate: false, auto_min_profit_usd: 10, auto_max_borrow_usd: 50000, notifications: { opportunities: true, simulations: true, failures: true },
    },
  }),
  "/api/simulations/run": (o) => {
    const b = o?.body || {};
    const gross = 24.6, fees = 4.2, gas = 1.8, fl = 1.25;
    return {
      demo: true, id: "sim-demo-" + Date.now(), network: b.network || "base", strategy: b.strategy || "two_dex", provider: b.provider || "aave_v3",
      borrow_asset: b.borrow_asset || "USDC", borrow_amount_usd: Number(b.borrow_amount_usd) || 25000,
      route: b.strategy === "triangular" ? [{ from: "USDC", to: "WETH", dex: b.buy_dex || "uniswap_v3" }, { from: "WETH", to: "WBTC", dex: "camlot" }, { from: "WBTC", to: "USDC", dex: b.sell_dex || "uniswap_v3" }] : [{ from: "USDC", to: "WETH", dex: b.buy_dex || "uniswap_v3" }, { from: "WETH", to: "USDC", dex: b.sell_dex || "uniswap_v3" }],
      start_balance_usd: 0, final_balance_usd: gross - fl - fees - gas, expected_repay_usd: (Number(b.borrow_amount_usd) || 25000) * 1.0005,
      flash_fee_usd: fl, dex_fees_usd: fees, gas_cost_usd: gas, gross_profit_usd: gross, net_profit_usd: +(gross - fl - fees - gas).toFixed(2),
      profit_pct: +(((gross - fl - fees - gas) / (Number(b.borrow_amount_usd) || 25000)) * 100).toFixed(4), status: "success",
      failure_reason: null, created_at: new Date().toISOString(),
      note: "DEMO RESULT. Fabricated sample figures for interface testing only; not a real market evaluation.",
    };
  },
};


// ---- wallet / gas / audit demo handlers. Everything labelled demo:true and
// clearly sample-shaped: empty where a real deployment would read the chain.
const walletDemo = {
  "/api/wallet/overview": () => ({ contract_configured: false, contracts: { base: "", arbitrum: "" },
    realized_profit_usd: 0, withdrawn_profit_usd: 0, available_withdrawable_usd: 0, demo: true,
    note: "DEMO: no executor contract deployed; on-chain figures activate after Phase 4 deployment." }),
  "/api/wallet/balances": () => ({ network: "base", contract_address: null, configured: false, tokens: [], errors: [], demo: true,
    note: "DEMO: balances read live from the chain once the executor contract is deployed." }),
  "/api/wallet/gas": () => ({ network: "base", executor_address: null, configured: false, demo: true,
    note: "DEMO: gas monitoring activates when the gas wallet is configured." }),
  "/api/wallet/gas-wallets": () => ({ wallets: ["base", "arbitrum"].map((n) => ({
    network: n, network_name: n === "base" ? "Base" : "Arbitrum One", chain_id: n === "base" ? 8453 : 42161,
    wallet_address: null, configured: false, native_symbol: "ETH", native_balance: null, usd_estimate: null,
    min_reserve: 0.005, warning_threshold: 0.01, low_balance_alert: false, demo: true,
    note: "DEMO: set GAS_WALLET_BASE / GAS_WALLET_ARBITRUM in the backend environment to activate." })) }),
  "/api/wallet/gas-deposits": () => ({ deposits: [], demo: true, note: "DEMO: no recorded deposits." }),
  "/api/wallet/withdrawals": () => ({ withdrawals: [], demo: true, note: "DEMO: no recorded withdrawals." }),
  "/api/wallet/settings": () => ({ withdrawals_require_confirmation: true, withdrawal_token_allowlist: ["USDC", "USDT", "WETH", "WBTC"],
    min_gas_reserve_native: 0.005, low_gas_warning_threshold: 0.01, demo: true }),
  "/api/wallet/reconcile": () => ({ network: "base", possible: false, demo: true,
    note: "DEMO: reconciliation runs after Phase 4 deployment; DB-side cross-checks always run." }),
  "/api/audit/financial": () => ({ events: [], demo: true, note: "DEMO: audit trail fills as financial actions happen." }),
  "/api/gas/analytics": () => ({ daily: [], by_network: [], failed_transactions: [], demo: true,
    note: "DEMO: gas analytics fill from real settled transactions." }),
};

export function demoData(path, opts = {}) {
  const base = path.split("?")[0];
  if (walletDemo[base]) return walletDemo[base](opts);
  if (gen[base]) return gen[base](opts);
  const m = base.match(/^\/api\/opportunities\/(.+)$/);
  if (m) { const o = [...opportunities2, ...opportunities3].find((x) => x.id === m[1]); if (o) return o; }
  const m2 = base.match(/^\/api\/simulations\/(.+)$/);
  if (m2) { const s = sims.find((x) => x.id === m2[1]); if (s) return s; }
  const m3 = base.match(/^\/api\/transactions\/(.+)$/);
  if (m3) { const t = txs.find((x) => x.id === m3[1]); if (t) return t; }
  return { demo: true, empty: true, note: "No demo data wired for " + base };
}
