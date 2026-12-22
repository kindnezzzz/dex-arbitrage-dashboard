# DEX Arbitrage Dashboard

React + Vite dashboard for the multi-chain DEX flash-loan arbitrage bot (Base + Arbitrum).
Simulation-first: live execution controls stay disabled until the backend and contracts are tested
and an administrator explicitly activates live mode.

## Run locally

    npm install
    npm run dev

## Deploy (GitHub Pages)

Pushes to `main` build with Vite and publish automatically through the GitHub Actions workflow
in `.github/workflows/deploy.yml` (Pages is served from the workflow artifact, so no branch
setup is needed). The Vite base path is `/dex-arbitrage-dashboard/`, matching this repository name.
Routing is hash-based, so deep links work on GitHub Pages.

## Connect the real backend

1. Open the dashboard and go to **Settings**.
2. Set **Backend API URL** to your HTTPS FastAPI service (for example `https://arb-bot-api-shgp.onrender.com`).
3. Paste the **admin token** for control actions (start/stop, mode changes, emergency stop). It is sent as the
   `X-Admin-Token` header and stored only in your browser; it is never committed or bundled.
4. Turn **Demo mode** off. Every page then reads from the live API and shows real data only.

Until a URL is set, the dashboard runs in demo mode: every page shows a DEMO banner and all figures are
clearly-labelled sample data. Demo mode never submits control actions or fakes results as real ones.

## Backend endpoints expected

GET /api/health, /api/status, /api/dashboard/overview, /api/market/prices, /api/market/assets,
/api/opportunities[/{id}], POST /api/simulations/run, GET /api/simulations[/{id}], /api/routes,
/api/providers, /api/assets, /api/dexes, /api/transactions[/{id}], /api/performance, /api/networks,
/api/logs, GET/PUT /api/settings, POST /api/bot/{start,stop,emergency-stop,mode}, WebSocket /ws.

## Configuration

`.env.example` documents `VITE_API_BASE_URL`; the Settings page can override it at runtime.
Never put private keys, seed phrases, RPC secrets or wallet credentials in this frontend.
