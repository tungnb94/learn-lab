// Tests for the macro desk tooling: the live resolver on history with known outcomes, and the builder's time and
// blindness checks on deliberately broken cases.   node tools/macro-data/test.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, readFred, buildSeries } from "./lib.mjs";
import { evaluate, earlyHit } from "./resolve-live.mjs";

let fail = 0, pass = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("✗", msg); } };
const at = (id, d) => readFred(id).find(r => r[0] === d)[1];
const T = "2026-12-14";
const q = (o, c) => Object.assign({ id: "t", opened: "2020-01-01", resolveBy: "2020-12-31" }, o, { criterion: c });

// --- as-of cut happens before resampling: a weekly or monthly point never contains days after T
{
  const w = buildSeries({ fred: "DGS10", freq: "W" }, { from: "2020-03-01", to: "2020-03-18" });   // a Wednesday
  ok(w[w.length - 1][0] === "2020-03-18" && w[w.length - 1][1] === at("DGS10", "2020-03-18"), "weekly series ends on the as-of day, not on that week's Friday");
  const m = buildSeries({ fred: "VIXCLS", agg: "max" }, { from: "2020-03-01", to: "2020-03-10" });
  ok(m.length === 1 && m[0][1] < 60, "a partial month is built only from days up to the as-of date (VIX max to 10 Mar 2020 is below the 16 Mar peak)");
}

// --- resolver on known history
let r = evaluate(q({ opened: "2026-12-01", resolveBy: "2026-12-11" }, { type: "level", series: "DFF", op: ">=", value: 4.10 }), readFred, T);
ok(r && r.outcome === 1 && r.value === 4.14, "level: EFFR after the Dec-2026 hike ≥ 4.10 → yes, 4.14");
const spxPeak = at("SP500", "2020-02-19");
r = evaluate(q({ opened: "2020-02-19", resolveBy: "2020-03-31" }, { type: "drawdown", series: "SP500", base: spxPeak, op: "<=", value: -30 }), readFred, T);
ok(r && r.outcome === 1 && r.date === "2020-03-23" && Math.abs(r.value + 33.9) < 0.2, `drawdown: COVID low −33.9% on 2020-03-23 (got ${r && r.value} ${r && r.date})`);
r = evaluate(q({ opened: "2020-02-19", resolveBy: "2020-03-31" }, { type: "drawdown", series: "SP500", base: spxPeak, op: "<=", value: -40 }), readFred, T);
ok(r && r.outcome === 0, "drawdown: −40% not reached → no");
r = evaluate(q({ opened: "2020-02-01", resolveBy: "2020-04-30" }, { type: "max", series: "VIXCLS", op: ">=", value: 80 }), readFred, T);
ok(r && r.outcome === 1 && r.value > 82, "max: VIX ≥ 80 in March 2020 → yes");
r = evaluate(q({ opened: "2020-02-01", resolveBy: "2020-04-30" }, { type: "max", series: "VIXCLS", op: ">=", value: 90 }), readFred, T);
ok(r && r.outcome === 0, "max: VIX ≥ 90 → no");
ok(earlyHit(q({ opened: "2020-02-01", resolveBy: "2030-01-01" }, { type: "max", series: "VIXCLS", op: ">=", value: 80 }), readFred)?.outcome === 1, "early hit settles yes before the deadline");
ok(evaluate(q({ opened: "2026-12-01", resolveBy: "2027-03-01" }, { type: "max", series: "VIXCLS", op: ">=", value: 80 }), readFred, T) === null, "future deadline → open");
r = evaluate(q({}, { type: "obs", series: "UNRATE", date: "2020-04-01", op: ">=", value: 14 }), readFred, T);
ok(r && r.outcome === 1, "obs: unemployment April 2020 ≥ 14% → yes");
ok(evaluate(q({}, { type: "obs", series: "UNRATE", date: "2030-04-01", op: ">=", value: 4 }), readFred, T) === null, "obs not yet published → open");
r = evaluate(q({}, { type: "obschange", series: "CPILFESL", date: "2022-06-01", date2: "2022-05-01", op: ">=", value: 0.3 }), readFred, T);
ok(r && r.outcome === 1, "obschange: core CPI June 2022 m/m ≥ 0.3% → yes");
const nb = at("NASDAQCOM", "2022-01-03"), sb = at("SP500", "2022-01-03");
r = evaluate(q({ opened: "2022-01-03", resolveBy: "2022-12-30" }, { type: "rel", series: "NASDAQCOM", base: nb, b: "SP500", bBase: sb, op: ">", value: 0 }), readFred, T);
ok(r && r.outcome === 0 && r.value < -10, `rel: Nasdaq lagged the S&P in 2022 (got ${r && r.value})`);
r = evaluate(q({ opened: "2022-01-03", resolveBy: "2022-12-31" }, { type: "level", series: "DGS10", op: ">", value: 3.5 }), readFred, T);
ok(r && r.outcome === 1 && r.date === "2022-12-30", "level uses the last value on or before a weekend deadline");

// --- builder refuses broken cases
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mf-test-")), src = path.join(tmp, "src"), out = path.join(tmp, "out");
fs.mkdirSync(path.join(src, "cases"), { recursive: true });
const good = fs.readFileSync(path.join(ROOT, "content", "macro-flows", "cases", "em-sudden-stop.mjs"), "utf8");
function build(body) {
  fs.rmSync(path.join(src, "cases"), { recursive: true, force: true }); fs.mkdirSync(path.join(src, "cases"));
  fs.writeFileSync(path.join(src, "cases", "x.mjs"), body);
  try { execFileSync("node", [path.join(ROOT, "tools", "macro-data", "build.mjs"), "--check"], { env: Object.assign({}, process.env, { MF_SRC: src, MF_OUT: out }), stdio: "pipe" }); return ""; }
  catch (e) { return String(e.stderr || e.stdout || e.message); }
}
ok(build(good) === "", "the real case builds");
ok(/shows a year/.test(build(good.replace("It is the last day of month", "It is April 2018, the last day of month"))), "blind: a year in the brief is refused");
ok(/names "lira"/.test(build(good.replace("Local currency per US dollar", "Lira per US dollar"))), "blind: a forbidden name in a series label is refused");
ok(/names "Turkey"/.test(build(good.replace("A major rating agency", "Turkey's rating agency"))), "blind: a country name in the news is refused");
ok(/hypotheses/.test(build(good.replace(/hypotheses: \[[\s\S]*?\n    \],\n    missedSignals/, "hypotheses: [],\n    missedSignals"))), "debrief without competing hypotheses is refused");
// look-ahead: a series spec that asks for data past T still shows nothing after T (the publication filter wins)
const ahead = good.replace('{ id: "fx", group: "Markets",', '{ id: "fx", to: "2018-12-31", group: "Markets",');
ok(build(ahead) === "", "a 'to' beyond T is silently cut at T");
execFileSync("node", [path.join(ROOT, "tools", "macro-data", "build.mjs")], { env: Object.assign({}, process.env, { MF_SRC: src, MF_OUT: out }), stdio: "pipe" });
const built = fs.readFileSync(path.join(out, "cases", "mf-case-em-sudden-stop.js"), "utf8");
const lab = {}; new Function("LAB", built)({ cases: a => { lab.c = a[0]; } });
const fx = lab.c.series.find(s => s.id === "fx"), cpi = lab.c.series.find(s => s.id === "cpi");
ok(Math.max(...fx.points.map(p => p[0])) === 0, "market data stop at t0");
ok(Math.max(...cpi.points.map(p => p[0])) === -1, "monthly macro data with a one-month lag stop at t−1");
ok(lab.c.asOf === null && !/2018/.test(JSON.stringify(lab.c.series)) , "blind output carries no dates");
fs.rmSync(tmp, { recursive: true, force: true });

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
