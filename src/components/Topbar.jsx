import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { useLocation, useNavigate } from "react-router-dom";
import { NAV } from "./Sidebar";

const TITLES = { "/market": "Live Market", "/scanner": "Arbitrage Scanner", "/simulation": "Simulation Lab", "/routes": "Trading Routes", "/assets": "Coins & Assets", "/providers": "Flash Loan Providers", "/dexes": "DEX Management", "/transactions": "Transactions History", "/analytics": "Profit & Analytics", "/networks": "Network Monitor", "/controls": "Bot Controls", "/logs": "System Logs", "/settings": "Settings", "/wallet": "Wallet & Balances", "/withdrawals": "Withdrawal Management", "/gas-wallet": "Gas Wallet Management", "/audit": "Financial Audit Trail", "/gas-analytics": "Gas Expenditure Analytics" };
const SEV = { info: "info", success: "ok", warning: "warn", critical: "err" };

export default function Topbar({ onMenu }) {
  const { demo, socketStatus, notifications, unread, markAllRead, markRead } = useApp();
  const loc = useLocation();
  const nav = useNavigate();
  const [openN, setOpenN] = useState(false);
  const [q, setQ] = useState("");
  const boxRef = useRef(null);
  const statusLabel = demo ? "DEMO MODE" : socketStatus === "live" ? "LIVE FEED" : socketStatus === "connecting" ? "CONNECTING" : "POLLING";
  const hits = q.trim() ? NAV.filter(([, label]) => label.toLowerCase().includes(q.trim().toLowerCase())) : [];
  useEffect(() => {
    const close = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setQ(""); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <header className="topbar">
      <button className="btn sm menu-btn" id="menu-btn" aria-label="Open menu" onClick={onMenu}>☰</button>
      <span className="title">{TITLES[loc.pathname] || "Overview"}</span>
      <div className="search" ref={boxRef}>
        <span className="s-ico">⌕</span>
        <input placeholder="Search pages…" value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) { nav(hits[0][0]); setQ(""); } }} />
        {q.trim() !== "" && (
          <div className="search-pop">
            {hits.length === 0 && <div className="search-item muted">No page matches “{q}”</div>}
            {hits.map(([to, label, ico]) => (
              <div key={to} className="search-item" onClick={() => { nav(to); setQ(""); }}>
                <span className="ico">{ico}</span>{label}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="spacer" />
      <span className={"badge " + (demo ? "warn" : socketStatus === "live" ? "ok" : "info")}>{statusLabel}</span>
      <div className="notif-dot" style={{ position: "relative" }}>
        <button className="btn sm" onClick={() => { setOpenN(!openN); if (!openN) markAllRead(); }}>🔔{unread > 0 && <span className="count">{unread}</span>}</button>
        {openN && (
          <div className="card" style={{ position: "absolute", right: 8, top: 44, width: 320, maxHeight: 400, overflowY: "auto", zIndex: 70, boxShadow: "0 12px 30px rgba(0,0,0,.5)" }}>
            <h3>Notifications</h3>
            {notifications.length === 0 && <div className="empty">No notifications.</div>}
            {notifications.map((n) => (
              <div key={n.id} onClick={() => markRead(n.id)} style={{ padding: "8px 4px", borderBottom: "1px solid var(--border-soft)", cursor: "pointer", opacity: n.read ? .6 : 1 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span className={"badge " + (SEV[n.severity] || "info")}>{n.severity}</span>
                  <b style={{ fontSize: 12.5 }}>{n.title}</b>
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 3 }}>{n.body}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
