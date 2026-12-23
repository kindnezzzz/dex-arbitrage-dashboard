import React, { useMemo, useState } from "react";
import Page from "../components/Page";
import { DataTable, Loading, ErrorBox, StatusBadge, Modal } from "../components/ui";
import useFetch from "../hooks/useFetch";
import { usd, ago, when } from "../services/formatters";

const TABS = [["all", "All"], ["paper", "Paper trades"], ["simulation", "Simulations"], ["submitted", "Submitted"], ["confirmed", "Confirmed"], ["failed", "Failed"], ["reverted", "Reverted"]];

export default function Transactions() {
  const { data, error, loading, reload } = useFetch("/api/transactions");
  const [tab, setTab] = useState("all");
  const [sel, setSel] = useState(null);
  const txs = data?.transactions || [];
  const list = useMemo(() => (tab === "all" ? txs : txs.filter((t) => t.status === tab)), [txs, tab]);
  if (loading) return <Page><Loading /></Page>;
  if (error) return <Page><ErrorBox error={error} retry={reload} /></Page>;

  const cols = [
    { key: "id", label: "ID" },
    { key: "hash", label: "Hash", render: (r) => (r.hash ? <span className="mono">{r.hash.slice(0, 10)}…</span> : <span className="muted">none (simulation)</span>) },
    { key: "created_at", label: "When", render: (r) => when(r.created_at) },
    { key: "network", label: "Network" }, { key: "strategy", label: "Strategy" }, { key: "provider", label: "Provider" },
    { key: "borrow_amount_usd", label: "Borrow", render: (r) => usd(r.borrow_amount_usd, 0) },
    { key: "route", label: "Route" },
    { key: "net_profit_usd", label: "Net", render: (r) => (r.net_profit_usd == null ? "—" : <span className="pos">{usd(r.net_profit_usd)}</span>) },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "link", label: "Explorer", render: (r) => (r.explorer_url ? <a href={r.explorer_url} target="_blank" rel="noreferrer">View</a> : <span className="muted">—</span>) },
  ];
  return (
    <Page note={data.note}>
      <div className="tabs">{TABS.map(([k, l]) => <button key={k} className={"tab" + (tab === k ? " active" : "")} onClick={() => setTab(k)}>{l}</button>)}</div>
      <DataTable rows={list} columns={cols} onRow={setSel} empty="No transactions in this category yet." />
      {sel && (
        <Modal title={"Transaction " + sel.id} onClose={() => setSel(null)}>
          <div className="grid cols-2" style={{ gap: 8 }}>
            <div><span className="muted">Status</span><div><StatusBadge status={sel.status} /></div></div>
            <div><span className="muted">Network</span><div>{sel.network}</div></div>
            <div><span className="muted">Hash</span><div className="mono">{sel.hash || "none (simulation: no fake hash created)"}</div></div>
            <div><span className="muted">Provider</span><div>{sel.provider}</div></div>
            <div><span className="muted">Borrowed</span><div>{usd(sel.borrow_amount_usd, 0)} {sel.borrow_asset}</div></div>
            <div><span className="muted">Route</span><div>{sel.route}</div></div>
            <div><span className="muted">Gas used / cost</span><div>{sel.gas_used ?? "—"} / {usd(sel.gas_cost_usd)}</div></div>
            <div><span className="muted">Net profit</span><div>{sel.net_profit_usd == null ? "—" : usd(sel.net_profit_usd)}</div></div>
          </div>
          {(sel.status === "simulation" || sel.status === "paper") && <div className="banner" style={{ marginTop: 12 }}>{sel.status === "paper" ? "PAPER TRADE: a record of what the bot would have executed with live prices. No transaction was sent on-chain." : "This is a simulated record. Simulated runs never create hashes or on-chain activity."}</div>}
        </Modal>
      )}
    </Page>
  );
}
