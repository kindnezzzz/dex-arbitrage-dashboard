import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { useLocation } from "react-router-dom";

const TITLES = { "/market": "Live Market", "/scanner": "Arbitrage Scanner", "/simulation": "Simulation Lab", "/routes": "Trading Routes", "/assets": "Coins & Assets", "/providers": "Flash Loan Providers", "/dexes": "DEX Management", "/transactions": "Transactions History", "/analytics": "Profit & Analytics", "/networks": "Network Monitor", "/controls": "Bot Controls", "/logs": "System Logs", "/settings": "Settings" };
const SEV = { info: "info", success: "ok", warning: "warn", critical: "err" };

export default function Topbar({ onMenu }) {
  const { demo, socketStatus, notifications, unread, markAllRead, markRead } = useApp();
  const loc = useLocation();
  const [openN, setOpenN] = useState(false);
  const statusLabel = demo ? "DEMO MODE" : socketStatus === "live" ? "LIVE FEED" : socketStatus === "connecting" ? "CONNECTING" : "POLLING";
  return (
    <header className="topbar">
      <button className="btn sm" style={{ display: "none" }} id="menu-btn" onClick={onMenu}>☰</button>
      <span style={{ display: "inline" }} className="title">{TITLES[loc.pathname] || "Overview"}</span>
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
