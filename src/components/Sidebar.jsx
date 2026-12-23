import React from "react";
import { NavLink } from "react-router-dom";

export const NAV = [
  ["/", "Overview", "▦"], ["/market", "Live Market", "⟩"], ["/scanner", "Arbitrage Scanner", "⇄"],
  ["/simulation", "Simulation Lab", "⚗"], ["/routes", "Trading Routes", "⤳"], ["/assets", "Coins & Assets", "◎"],
  ["/providers", "Flash Loan Providers", "⚡"], ["/dexes", "DEX Management", "◆"], ["/transactions", "Transactions History", "⌛"],
  ["/analytics", "Profit & Analytics", "▲"], ["/networks", "Network Monitor", "◉"], ["/wallet", "Wallet & Balances", "◈"], ["/withdrawals", "Withdrawal Management", "⇪"],
  ["/gas-wallet", "Gas Wallet Management", "⛽"], ["/audit", "Financial Audit Trail", "✓"],
  ["/gas-analytics", "Gas Expenditure Analytics", "∑"], ["/controls", "Bot Controls", "⏻"],
  ["/logs", "System Logs", "≡"], ["/settings", "Settings", "⚙"],
];

export default function Sidebar({ collapsed, onToggle, open, onClose }) {
  return (
    <nav className={"sidebar" + (collapsed ? " collapsed" : "") + (open ? " open" : "")}>
      <div className="brand"><span className="logo">₮</span><span className="nav-label">ARB TERMINAL</span></div>
      {NAV.map(([to, label, ico]) => (
        <NavLink key={to} to={to} end={to === "/"} title={label} className={({ isActive }) => "nav-item" + (isActive ? " active" : "")} onClick={onClose}>
          <span className="ico">{ico}</span><span className="nav-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
