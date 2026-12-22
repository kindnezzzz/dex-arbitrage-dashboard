import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { isDemo, setDemoMode, getApiBase } from "../services/api";
import { demoNotifications } from "../services/demoData";
import { connectSocket } from "../services/websocket";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [demo, setDemo] = useState(isDemo());
  const [apiBase, setApiBaseState] = useState(getApiBase());
  const [socketStatus, setSocketStatus] = useState(isDemo() ? "demo" : "connecting");
  const [notifications, setNotifications] = useState(demoNotifications.map((n) => ({ ...n })));
  const [open, setOpen] = useState(false); // mobile sidebar

  const push = (n) => setNotifications((prev) => [{ id: "n" + Date.now(), at: new Date().toISOString(), read: false, ...n }, ...prev].slice(0, 40));

  useEffect(() => {
    const off = connectSocket(
      (msg) => { if (msg && msg.type && msg.severity) push(msg); },
      setSocketStatus
    );
    return off;
  }, [apiBase, demo]);

  const value = useMemo(() => ({
    demo, socketStatus, apiBase, notifications,
    unread: notifications.filter((n) => !n.read).length,
    push,
    markAllRead: () => setNotifications((p) => p.map((n) => ({ ...n, read: true }))),
    markRead: (id) => setNotifications((p) => p.map((n) => (n.id === id ? { ...n, read: true } : n))),
    connectBackend: (url) => { setApiBaseState(url); setDemoMode(!url); setDemo(!url); },
    toggleDemo: (on) => { setDemoMode(on); setDemo(on); },
  }), [demo, socketStatus, apiBase, notifications]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
