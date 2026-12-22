import React, { useEffect, useState } from "react";
import { api, apiPut, isDemo, getApiBase, setApiBase, getAdminToken, setAdminToken, setDemoMode } from "../services/api";
import Page from "../components/Page";
import { Loading, ErrorBox } from "../components/ui";
import useFetch from "../hooks/useFetch";

export default function Settings() {
  const remote = useFetch("/api/settings");
  const [apiUrl, setApiUrl] = useState(getApiBase());
  const [token, setToken] = useState(getAdminToken());
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState(null);
  const [demo, setDemoLocal] = useState(isDemo());

  useEffect(() => { if (remote.data?.settings) setS(remote.data.settings); }, [remote.data]);

  async function saveConnection() {
    setApiBase(apiUrl);
    if (apiUrl) { setDemoMode(false); setDemoLocal(false); }
    window.location.reload();
  }
  async function save() {
    setMsg(null);
    try {
      await apiPut("/api/settings", s);
      setMsg("Saved on the backend.");
    } catch (e) { setMsg(String(e.message || e)); }
  }
  if (remote.loading && !s) return <Page><Loading /></Page>;
  if (remote.error && !s) return <Page><ErrorBox error={remote.error} retry={remote.reload} /></Page>;

  const F = ({ k, label, type }) => (
    <div className="fld-row"><label className="fld">{label}</label>
      <input type={type || "text"} value={s[k] ?? ""} onChange={(e) => setS({ ...s, [k]: type === "number" ? Number(e.target.value) : e.target.value })} /></div>
  );
  return (
    <Page note="Backend validation is the real gate for anything that affects trading. These inputs are convenience only until the backend confirms them.">
      <div className="grid cols-2">
        <div className="card">
          <h3>Backend connection</h3>
          <div className="fld-row"><label className="fld">Backend API URL (HTTPS)</label><input value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} placeholder="https://arb-bot-api-shgp.onrender.com" /></div>
          <div className="fld-row"><label className="fld">Admin token (sent as X-Admin-Token; stored only in this browser)</label><input type="password" value={token} onChange={(e) => setAdminToken(e.target.value)} onBlur={() => setToken(getAdminToken())} placeholder="paste your ADMIN_API_TOKEN" /></div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
            <button className="btn primary" onClick={saveConnection}>Save &amp; connect</button>
            <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 13 }}>
              <input type="checkbox" style={{ width: "auto" }} checked={demo} onChange={(e) => { setDemoMode(e.target.checked); setDemoLocal(e.target.checked); }} /> Demo mode (sample data, clearly labelled)
            </label>
          </div>
          <div className="muted" style={{ fontSize: 12 }}>Saving the URL switches the dashboard from demo mode to the real backend. No secrets are ever written into the repository or bundled code.</div>
          {msg && <div className="muted" style={{ fontSize: 12.5, marginTop: 8 }}>{msg}</div>}
        </div>
        <div className="card">
          <h3>Trading guardrails <span className="tag tag-demo">{remote.data?.demo ? "demo values" : "backend values"}</span></h3>
          {s && (
            <>
              <div className="grid cols-2" style={{ gap: 10 }}>
                <div className="fld-row"><label className="fld">Default network</label><select value={s.default_network} onChange={(e) => setS({ ...s, default_network: e.target.value })}><option value="base">Base</option><option value="arbitrum">Arbitrum</option></select></div>
                <div className="fld-row"><label className="fld">Default mode</label><select value={s.execution_mode} onChange={(e) => setS({ ...s, execution_mode: e.target.value })}><option value="simulation">Simulation</option><option value="live" disabled>Live (admin-only)</option></select></div>
                <F k="min_profit_usd" label="Minimum profit (USD)" type="number" />
                <F k="max_borrow_usd" label="Max borrowing (USD)" type="number" />
                <F k="max_gas_cost_usd" label="Max gas cost (USD)" type="number" />
                <F k="max_slippage_bps" label="Max slippage (bps)" type="number" />
                <F k="min_liquidity_usd" label="Min liquidity (USD)" type="number" />
                <div className="fld-row"><label className="fld">Auto-simulation</label><select value={s.auto_simulate ? "on" : "off"} onChange={(e) => setS({ ...s, auto_simulate: e.target.value === "on" })}><option value="off">Off</option><option value="on">On</option></select></div>
              </div>
              <button className="btn primary" onClick={save}>Save settings to backend</button>
            </>
          )}
        </div>
      </div>
    </Page>
  );
}
