export const usd = (v, dp = 2) => {
  if (v === null || v === undefined || isNaN(Number(v))) return "—";
  const n = Number(v);
  const sign = n < 0 ? "-" : "";
  return sign + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });
};
export const pct = (v, dp = 2) => (v === null || v === undefined || isNaN(Number(v)) ? "—" : Number(v).toFixed(dp) + "%");
export const num = (v) => (v === null || v === undefined ? "—" : Number(v).toLocaleString("en-US"));
export const shortAddr = (a) => (a ? a.slice(0, 6) + "…" + a.slice(-4) : "—");
export const when = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d) ? "—" : d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
};
export const ago = (iso) => {
  if (!iso) return "—";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (isNaN(s)) return "—";
  if (s < 60) return s + "s ago";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  return Math.floor(s / 86400) + "d ago";
};
export const csv = (rows) => {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
};
export const downloadCsv = (name, rows) => {
  const blob = new Blob([csv(rows)], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
};
export const short = shortAddr;
export const fmtUsd = usd;
