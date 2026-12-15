// Shared helpers for the macro desk builders: read cached FRED CSVs, resample, transform, and date arithmetic.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const CACHE = path.join(ROOT, "local", "macro-data");

const memo = new Map();
// Rows [[YYYY-MM-DD, number]] for a FRED id (fetched into the git-ignored cache on first use).
export function readFred(id, { fetch = true } = {}) {
  if (memo.has(id)) return memo.get(id);
  const p = path.join(CACHE, id + ".csv");
  if (!fs.existsSync(p)) {
    if (!fetch) throw new Error(`${id}: not in local/macro-data (run python tools/macro-data/fetch.py ${id})`);
    // ids starting VN_ are Vietnam series from public sources other than FRED (see fetch-vn.py)
    execFileSync("python", [path.join(ROOT, "tools", "macro-data", id.startsWith("VN_") ? "fetch-vn.py" : "fetch.py"), id], { stdio: "inherit" });
  }
  const rows = fs.readFileSync(p, "utf8").trim().split(/\r?\n/).slice(1)
    .map(l => l.split(",")).filter(r => r[1] !== "." && r[1] !== "" && isFinite(+r[1])).map(r => [r[0], +r[1]]);
  memo.set(id, rows);
  return rows;
}

export const ym = d => d.slice(0, 7);
export function addMonths(date, k) {   // "YYYY-MM-DD" + k months, day clamped to 1 for month keys
  const [y, m] = date.split("-").map(Number); const t = y * 12 + (m - 1) + k;
  return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, "0")}-01`;
}
export const monthDiff = (a, b) => { const [y1, m1] = a.split("-").map(Number), [y2, m2] = b.split("-").map(Number); return (y2 - y1) * 12 + (m2 - m1); };
export function addDays(date, k) { const d = new Date(date + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); }

// Monthly resample: one value per calendar month, dated YYYY-MM-01 (agg: mean (default), last, sum, min, max or median of the month).
export function monthly(rows, agg = "mean") {
  const by = new Map();
  for (const [d, v] of rows) { const k = ym(d) + "-01"; if (!by.has(k)) by.set(k, []); by.get(k).push(v); }
  return [...by.entries()].sort().map(([k, vs]) => [k, agg === "last" ? vs[vs.length - 1] : agg === "sum" ? vs.reduce((a, b) => a + b, 0) : agg === "min" ? Math.min(...vs) : agg === "max" ? Math.max(...vs) : agg === "median" ? [...vs].sort((a, b) => a - b)[Math.floor(vs.length / 2)] : vs.reduce((a, b) => a + b, 0) / vs.length]);
}
export function weekly(rows) {   // last observation of each ISO week, dated by that observation
  const out = []; let key = null;
  for (const r of rows) { const d = new Date(r[0] + "T00:00:00Z"); const mon = new Date(d); mon.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); const k = mon.toISOString().slice(0, 10); if (k === key) out[out.length - 1] = r; else { out.push(r); key = k; } }
  return out;
}

// Build one series from a spec:
//   { fred: "ID" | ["A","B"], combine: "a-b"|"a/b"|"a+b", freq: "M"|"W"|"D", agg: "mean"|"last"|"sum"|"min"|"max"|"median",
//     transform: "level"|"index"|"yoy"|"sum12"|"real" , base: "YYYY-MM-DD" (index base, default first point),
//     scale: number, from, to, lag: months of publication lag (monthly macro data), digits }
export function buildSeries(spec, { from, to }) {
  const ids = Array.isArray(spec.fred) ? spec.fred : [spec.fred];
  const lo = spec.from || from, hi = spec.to || to;
  // cut at the as-of date BEFORE resampling, so a weekly or monthly point never contains later days
  let parts = ids.map(id => hi ? readFred(id).filter(r => r[0] <= hi) : readFred(id));
  const freq = spec.freq || "M";
  parts = parts.map(r => freq === "M" ? monthly(r, spec.agg) : freq === "W" ? weekly(r) : r);
  let rows;
  if (parts.length === 1) rows = parts[0];
  else {
    const maps = parts.map(r => new Map(r)), keys = parts[0].map(r => r[0]).filter(k => maps.every(m => m.has(k)));
    const op = spec.combine || "a-b";
    rows = keys.map(k => { const a = maps[0].get(k), b = maps[1].get(k); return [k, op === "a-b" ? a - b : op === "a+b" ? a + b : a / b]; });
  }
  if (spec.transform === "yoy") { const m = new Map(rows); rows = rows.map(([d, v]) => { const p = m.get(addMonths(d, -12)); return p ? [d, (v / p - 1) * 100] : null; }).filter(Boolean); }
  if (spec.transform === "sum12") rows = rows.map((r, i) => i >= 11 ? [r[0], rows.slice(i - 11, i + 1).reduce((a, x) => a + x[1], 0)] : null).filter(Boolean);
  rows = rows.filter(([d]) => (!lo || d >= lo) && (!hi || d <= hi));
  if (spec.transform === "index") { const b = spec.base ? rows.find(r => r[0] >= spec.base) : rows[0]; if (!b) throw new Error("index base missing for " + ids); rows = rows.map(([d, v]) => [d, v / b[1] * 100]); }
  const sc = spec.scale || 1, dg = spec.digits == null ? 2 : spec.digits;
  return rows.map(([d, v]) => [d, +(v * sc).toFixed(dg)]);
}

export function writeJS(file, call, payload) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `// Generated by tools/macro-data/build.mjs — edit the source in content/macro-flows/, not this file.\n${call}(${JSON.stringify(payload, null, 1)});\n`);
}
