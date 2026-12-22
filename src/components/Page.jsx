import React from "react";
import { useApp } from "../context/AppContext";

// Shared page frame: demo banner, refresh on poll ticks.
export default function Page({ children, note }) {
  const { demo } = useApp();
  return (
    <>
      {demo && <div className="banner"><span>DEMO MODE</span><span className="muted">All figures below are clearly-labelled sample data. Set the backend API URL in Settings to see real data.</span></div>}
      {note && <div className="muted" style={{ fontSize: 12, marginBottom: 12 }}>{note}</div>}
      {children}
    </>
  );
}
