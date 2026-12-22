import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Overview from "./pages/Overview";
import LiveMarket from "./pages/LiveMarket";
import ArbitrageScanner from "./pages/ArbitrageScanner";
import SimulationLab from "./pages/SimulationLab";
import TradingRoutes from "./pages/TradingRoutes";
import Assets from "./pages/Assets";
import Providers from "./pages/Providers";
import DexManagement from "./pages/DexManagement";
import Transactions from "./pages/Transactions";
import Analytics from "./pages/Analytics";
import NetworkMonitor from "./pages/NetworkMonitor";
import BotControls from "./pages/BotControls";
import Logs from "./pages/Logs";
import Settings from "./pages/Settings";

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <div className="app">
      <Sidebar collapsed={collapsed} open={open} onClose={() => setOpen(false)} />
      <div className={"main" + (collapsed ? " collapsed" : "")}>
        <Topbar onMenu={() => setOpen(!open)} />
        <main className="content">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/market" element={<LiveMarket />} />
            <Route path="/scanner" element={<ArbitrageScanner />} />
            <Route path="/simulation" element={<SimulationLab />} />
            <Route path="/routes" element={<TradingRoutes />} />
            <Route path="/assets" element={<Assets />} />
            <Route path="/providers" element={<Providers />} />
            <Route path="/dexes" element={<DexManagement />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/networks" element={<NetworkMonitor />} />
            <Route path="/controls" element={<BotControls />} />
            <Route path="/logs" element={<Logs />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Overview />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
