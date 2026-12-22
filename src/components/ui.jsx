import React, { useState } from "react";
import { usd } from "../services/formatters";

export function StatCard({ label, value, tag, kind }) {
  return (
    <div className="stat">
      <div className="label" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>{label}</span>
        {tag && <span className={"tag " + (tag === "SIM" ? "tag-sim" : tag === "LIVE" ? "tag-live" : "tag-demo")}>{tag}</span>}
      </div>
      <div className={"value " + (kind || "")}>{value}</div>
    </div>
  );
}

export function ChartCard({ title, sub, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {sub && <div className="sub" style={{ marginBottom: 8 }}>{sub}</div>}
      <div style={{ width: "100%", height: 240 }}>{children}</div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const s = String(status || "").toLowerCase();
  const cls = ["success", "confirmed", "ok", "available", "live", "fresh"].some((k) => s.includes(k)) ? "ok"
    : ["fail", "error", "revert", "critical", "down"].some((k) => s.includes(k)) ? "err"
    : ["pending", "stale", "warn", "suspended", "disabled", "unknown", "unverified", "not-", "demo"].some((k) => s.includes(k)) ? "warn"
    : s ? "info" : "neutral";
  return <span className={"badge " + cls}>{status || "—"}</span>;
}

export function DataTable({ columns, rows, empty, onRow, initialSort }) {
  const [sort, setSort] = useState(initialSort || null);
  if (!rows || !rows.length) return <div className="empty">{empty || "Nothing here yet."}</div>;
  let list = rows;
  if (sort) {
    list = [...rows].sort((a, b) => {
      const av = a[sort.key], bv = b[sort.key];
      if (typeof av === "number" && typeof bv === "number") return sort.dir === "asc" ? av - bv : bv - av;
      return sort.dir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
  }
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead><tr>
          {columns.map((c) => (
            <th key={c.key} onClick={() => setSort((p) => (p && p.key === c.key ? { key: c.key, dir: p.dir === "asc" ? "desc" : "asc" } : { key: c.key, dir: "desc" }))}>{c.label}</th>
          ))}
        </tr></thead>
        <tbody>
          {list.map((r, i) => (
            <tr key={r.id || i} onClick={onRow ? () => onRow(r) : undefined} style={onRow ? { cursor: "pointer" } : undefined}>
              {columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : (r[c.key] ?? "—")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  if (!title) return null;
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button className="btn sm" onClick={onClose}>Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Loading() { return <div className="loading"><span className="spin" /></div>; }
export function ErrorBox({ error, retry }) {
  return (
    <div className="card" style={{ borderColor: "#7f1d1d" }}>
      <div className="neg" style={{ fontWeight: 600, marginBottom: 6 }}>Could not load data</div>
      <div className="muted" style={{ fontSize: 13 }}>{String(error?.message || error)}</div>
      {retry && <button className="btn sm" style={{ marginTop: 10 }} onClick={retry}>Retry</button>}
    </div>
  );
}
export function Money({ v, tag }) { return <span>{usd(v)} {tag && <span className={"tag " + (tag === "SIM" ? "tag-sim" : "tag-live")}>{tag}</span>}</span>; }
