// Settle live forecast questions whose rule is numeric, from fresh FRED data.
//
//   node tools/macro-data/resolve-live.mjs          fetch, settle what is due, write data/macro-flows/resolutions.js
//   node tools/macro-data/resolve-live.mjs --dry    show what would be settled, write nothing
//
// A question is settled only when the data cover its deadline (daily/weekly series: an observation on or after resolveBy
// exists, so the "last value on or before" is final; monthly observations: the dated observation is published).
// Manual questions are settled by you in the app. Outcomes are public facts, so resolutions.js is committed; your
// probabilities are not (they live on your devices and the helper).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { ROOT, readFred, writeJS } from "./lib.mjs";

export function evaluate(q, get, today) {
  const c = q.criterion; if (!c || c.type === "manual") return null;
  const rows = get(c.series), inWin = rows.filter(([d]) => d >= q.opened && d <= q.resolveBy);   // the window includes the opening day, as the question texts say
  const lastOnOrBefore = (rs, date) => { let v = null; for (const r of rs) if (r[0] <= date) v = r; else break; return v; };
  const covered = rs => rs.some(([d]) => d >= q.resolveBy) || (today > q.resolveBy && rs.length && rs[rs.length - 1][0] >= q.resolveBy.slice(0, 8) + "01" && daysBetween(rs[rs.length - 1][0], q.resolveBy) <= 4);
  const cmp = (x, op, v) => op === ">" ? x > v : op === ">=" ? x >= v : op === "<" ? x < v : x <= v;
  let value, date;
  if (["level", "max", "min", "drawdown", "change", "rel"].includes(c.type)) {
    if (today <= q.resolveBy || !covered(rows)) return null;
    if (c.type === "level" || c.type === "change") { const r = lastOnOrBefore(rows, q.resolveBy); if (!r) return null; value = c.type === "level" ? r[1] : (r[1] / c.base - 1) * 100; date = r[0]; }
    else if (c.type === "max") { if (!inWin.length) return null; const r = inWin.reduce((a, b) => b[1] > a[1] ? b : a); value = r[1]; date = r[0]; }
    else if (c.type === "min") { if (!inWin.length) return null; const r = inWin.reduce((a, b) => b[1] < a[1] ? b : a); value = r[1]; date = r[0]; }
    else if (c.type === "drawdown") { if (!inWin.length) return null; const r = inWin.reduce((a, b) => b[1] < a[1] ? b : a); value = (r[1] / c.base - 1) * 100; date = r[0]; }
    else { const rb = get(c.b); if (!covered(rb)) return null; const a = lastOnOrBefore(rows, q.resolveBy), b = lastOnOrBefore(rb, q.resolveBy); if (!a || !b) return null; value = ((a[1] / c.base) - (b[1] / c.bBase)) * 100; date = a[0]; }
  } else if (c.type === "obs") { const r = rows.find(([d]) => d === c.date); if (!r) return null; value = r[1]; date = r[0]; }
  else if (c.type === "obschange") { const a = rows.find(([d]) => d === c.date), b = rows.find(([d]) => d === c.date2); if (!a || !b) return null; value = (a[1] / b[1] - 1) * 100; date = a[0]; }
  else return null;
  // A hit for max/min/drawdown can settle "yes" before the deadline once it has happened
  return { outcome: cmp(value, c.op, c.value) ? 1 : 0, value: +value.toFixed(4), date, settledOn: today };
}
// Early "yes" for path-dependent rules: the threshold has already been crossed inside the window.
export function earlyHit(q, get) {
  const c = q.criterion; if (!["max", "min", "drawdown"].includes(c.type)) return null;
  const cmp = (x, op, v) => op === ">" ? x > v : op === ">=" ? x >= v : op === "<" ? x < v : x <= v;
  for (const [d, v] of get(c.series)) { if (d < q.opened || d > q.resolveBy) continue; const x = c.type === "drawdown" ? (v / c.base - 1) * 100 : v; if (cmp(x, c.op, c.value)) return { outcome: 1, value: +x.toFixed(4), date: d }; }
  return null;
}
const daysBetween = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) / 864e5;

const isMain = import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const DRY = process.argv.includes("--dry"), today = new Date().toISOString().slice(0, 10);
  const live = (await import(pathToFileURL(path.join(ROOT, "content", "macro-flows", "live.mjs")).href)).default;
  const outFile = path.join(ROOT, "data", "macro-flows", "resolutions.js");
  const old = {}; if (fs.existsSync(outFile)) { const src = fs.readFileSync(outFile, "utf8"); new Function("LAB", src)({ liveRes: m => Object.assign(old, m) }); }
  const ids = [...new Set(live.filter(q => q.criterion.type !== "manual" && !old[q.id] && q.opened < today).flatMap(q => [q.criterion.series, q.criterion.b].filter(Boolean)))];
  if (ids.length) execFileSync("python", [path.join(ROOT, "tools", "macro-data", "fetch.py"), "--force", ...ids], { stdio: "inherit" });
  const res = Object.assign({}, old); let n = 0;
  for (const q of live) {
    if (old[q.id] || q.criterion.type === "manual") continue;
    const r = evaluate(q, readFred, today) || earlyHit(q, readFred);
    if (r) { res[q.id] = Object.assign({ settledOn: today }, r); n++; console.log(`${q.id}: ${r.outcome ? "YES" : "NO"} (value ${r.value} on ${r.date})`); }
    else console.log(`${q.id}: open${q.resolveBy < today ? " (waiting for data)" : ""}`);
  }
  if (!DRY && n) {
    writeJS(outFile, "LAB.liveRes", res);
    const idxPath = path.join(ROOT, "data", "index.js"); let idx = fs.readFileSync(idxPath, "utf8");
    if (!idx.includes('"macro-flows/resolutions.js"')) { idx = idx.replace(/\n\];\s*$/, `,\n  "macro-flows/resolutions.js"\n];\n`); fs.writeFileSync(idxPath, idx); }
  }
  console.log(`${n} newly settled${DRY ? " (dry run)" : ""}.`);
}
