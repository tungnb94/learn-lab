// Build the macro desk: case files and live questions from content/macro-flows/ into data/macro-flows/.
//
//   node tools/macro-data/build.mjs            build everything
//   node tools/macro-data/build.mjs --check    build in memory and run the checks only (no files written)
//
// The point of the builder is discipline about time. A case is "as of" a date T:
//  - every data point shown in the brief must have been published by T (date + publication lag <= T);
//  - later layers may show data up to their own date, the outcome up to the horizon;
//  - blind cases are re-dated to t-k months, and their visible text may not name a year, a country,
//    a currency or a person from the case's forbid list.
// Data comes only from public sources (FRED/ALFRED CSV, cached in local/macro-data/, which is git-ignored).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, buildSeries, monthDiff, addMonths, addDays, writeJS } from "./lib.mjs";

const SRC = process.env.MF_SRC || path.join(ROOT, "content", "macro-flows");   // MF_SRC / MF_OUT: only for tests
const OUT = process.env.MF_OUT || path.join(ROOT, "data", "macro-flows");
const CHECK = process.argv.includes("--check");
const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

// Text that a blind case may never show before the outcome.
const GENERIC_FORBID = ["Turkey", "Turkish", "Türkiye", "lira", "Argentina", "peso", "Brazil", "rand", "South Africa", "Indonesia", "rupiah", "rupee", "India",
  "Russia", "rouble", "ruble", "China", "yuan", "renminbi", "Mexico", "Thailand", "baht", "Korea", "Erdogan", "Erdoğan", "Fed", "Federal Reserve", "Powell", "Yellen", "Bernanke", "Trump", "Obama", "Biden"];
const YEAR = /\b(18|19|20)\d{2}\b/;
const stripHtml = s => String(s || "").replace(/<[^>]+>/g, " ");

function visibleTextBeforeOutcome(c) {
  const bits = [["brief", c.brief], ["role", c.role], ["voi", c.voi && c.voi.prompt], ["action", c.action && c.action.prompt]];
  (c.priced || []).forEach((p, i) => bits.push([`priced[${i}]`, p]));
  (c.news || []).forEach((n, i) => bits.push([`news[${i}]`, n.html]));
  (c.missing || []).forEach((m, i) => bits.push([`missing[${i}]`, m]));
  (c.predictions || []).forEach(p => bits.push([`prediction ${p.id}`, p.prompt]));
  (c.layers || []).forEach((l, i) => { bits.push([`layer[${i}].title`, l.title], [`layer[${i}]`, l.html], [`layer[${i}].ask`, l.ask]); (l.series || []).forEach(s => bits.push([`layer[${i}] series ${s.id}`, s.label + " " + (s.note || "")])); });
  (c.series || []).forEach(s => bits.push([`series ${s.id}`, s.label + " " + (s.unit || "") + " " + (s.note || "") + " " + (s.source || "")]));
  return bits;
}

function seriesFor(c, spec, upTo, where, base) {
  const lag = spec.lag || 0;
  const s = Object.assign({}, spec);
  if (s.transform === "index" && !s.base) s.base = base;
  let pts;
  try { pts = buildSeries(s, { from: c.from, to: upTo }); } catch (e) { err(where, e.message); return null; }
  // publication discipline: a monthly point dated YYYY-MM-01 describes that month; it is known lag months after the month ends
  pts = pts.filter(([d]) => {
    const known = (spec.freq || "M") === "M" ? addMonths(d, 1 + lag) : addDays(d, lag * 30);
    return addDays(known, -1) <= upTo;
  });
  if (!pts.length) err(where, `series ${spec.id} has no points up to ${upTo}`);
  return pts;
}

function relabel(c, pts) {   // blind cases: dates become month offsets from T (t0 = the month T falls in, or the last complete month)
  if (c.mode !== "blind") return pts;
  return pts.map(([d, v]) => [monthDiff(c.asOf.slice(0, 7) + "-01", d.slice(0, 7) + "-01"), v]);
}

function buildCase(file) {
  return import(pathToFileURL(file).href + "?t=" + Date.now()).then(mod => {
    const c = structuredClone(mod.default), where = c.id || path.basename(file);
    for (const k of ["id", "mode", "asOf", "horizon", "title", "brief", "predictions", "outcome", "debrief", "sources"]) if (c[k] == null) err(where, `missing ${k}`);
    if (!/^mf-case-[a-z0-9-]+$/.test(c.id || "")) err(where, "id must look like mf-case-…");
    if (!["dated", "blind"].includes(c.mode)) err(where, "mode must be dated or blind");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.asOf || "")) err(where, "asOf must be YYYY-MM-DD");
    const end = c.outcome && c.outcome.until;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(end || "")) err(where, "outcome.until must be YYYY-MM-DD");
    // brief series: up to T
    const bases = {};
    const out = { id: c.id, mode: c.mode, asOf: c.mode === "blind" ? null : c.asOf, horizon: c.horizon, title: c.title, reveal: c.reveal || null, minutes: c.minutes || 45, tags: c.tags || [],
      module: c.module || null, role: c.role || "", brief: c.brief, priced: c.priced || [], news: c.news || [], missing: c.missing || [], voi: c.voi || null, action: c.action || null,
      predictions: (c.predictions || []).map(p => ({ id: p.id, prompt: p.prompt, outcome: p.outcome, note: p.note || "" })),
      series: [], layers: [], outcome: null, debrief: c.debrief, rubric: c.rubric || null, sources: c.sources || [], socratic: c.socratic || "" };
    for (const s of c.series || []) {
      const first = buildSeries(Object.assign({}, s), { from: c.from, to: c.asOf })[0];
      bases[s.id] = s.base || (first && first[0]);
      const pts = seriesFor(c, s, c.asOf, `${where} series ${s.id}`, bases[s.id]);
      if (pts) out.series.push({ id: s.id, label: s.label, unit: s.unit || "", note: s.note || "", source: s.source || `FRED ${[].concat(s.fred).join(", ")}`, group: s.group || "", points: relabel(c, pts) });
    }
    const extend = (list, upTo, where2, hindsight) => (list || []).map(ref => {
      let spec = typeof ref === "string" ? (c.series || []).find(s => s.id === ref) : ref;
      if (spec && hindsight) spec = Object.assign({}, spec, { lag: 0 });   // the outcome looks back: show data as later published
      if (!spec) { err(where2, `unknown series ${ref}`); return null; }
      const pts = seriesFor(c, spec, upTo, `${where2} ${spec.id}`, bases[spec.id]);
      return pts && { id: spec.id, label: spec.label, unit: spec.unit || "", note: spec.note || "", source: spec.source || `FRED ${[].concat(spec.fred).join(", ")}`, group: spec.group || "", points: relabel(c, pts) };
    }).filter(Boolean);
    let prev = c.asOf;
    (c.layers || []).forEach((l, i) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(l.until || "") || l.until <= prev) err(where, `layer ${i}: until must be a date after the previous step`);
      out.layers.push({ title: l.title, when: c.mode === "blind" ? (l.whenBlind || l.when) : l.when, html: l.html, ask: l.ask || "", predictions: l.predictions || null, series: extend(l.series, l.until, `${where} layer ${i}`) });
      prev = l.until;
    });
    if (end && end <= prev) err(where, "outcome.until must be after the last layer");
    out.outcome = { html: c.outcome.html, when: c.outcome.when || "", series: extend(c.outcome.series, end, `${where} outcome`, true) };
    // checks
    if (!(c.predictions || []).length || c.predictions.length > 6) err(where, "1–6 predictions");
    for (const p of c.predictions || []) { if (![0, 1].includes(p.outcome)) err(where, `prediction ${p.id}: outcome must be 0 or 1`); if (!/^[a-z0-9-]+$/.test(p.id || "")) err(where, "prediction ids: a-z0-9-"); }
    const ones = (c.predictions || []).filter(p => p.outcome === 1).length;
    if ((c.predictions || []).length >= 4 && (ones === 0 || ones === c.predictions.length)) err(where, "predictions should not all resolve the same way");
    const d = c.debrief || {};
    if (!Array.isArray(d.hypotheses) || d.hypotheses.length < 2) err(where, "debrief needs ≥2 competing hypotheses");
    for (const h of d.hypotheses || []) if (!(h.for || []).length || !(h.against || []).length) err(where, `hypothesis "${(h.claim || "").slice(0, 40)}" needs evidence for and against`);
    for (const k of ["missedSignals", "traps", "baseRates"]) if (!(d[k] || []).length) err(where, `debrief.${k} is empty`);
    if (!(c.missing || []).length) err(where, "missing[] (what you do not have) is empty");
    if (!(c.priced || []).length) err(where, "priced[] (what the market is pricing) is empty");
    if (!c.action || !c.action.prompt) err(where, "action.prompt is required");
    if (c.mode === "blind") {
      const forbid = GENERIC_FORBID.concat(c.forbid || []);
      for (const [k, txt] of visibleTextBeforeOutcome(c)) {
        const t = stripHtml(txt);
        if (YEAR.test(t)) err(where, `blind case shows a year in ${k}: "${t.match(YEAR)[0]}"`);
        for (const w of forbid) if (new RegExp(`(^|[^\\p{L}])${w.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "iu").test(t)) err(where, `blind case names "${w.trim()}" in ${k}`);
      }
    }
    for (const s of out.series) { const last = s.points[s.points.length - 1]; if (c.mode === "dated" && last && last[0] > c.asOf) err(where, `series ${s.id} shows ${last[0]} after asOf`); }
    return out;
  });
}

function buildLive(items) {
  const out = [];
  for (const q of items) {
    const where = q.id || "live ?";
    if (!/^mf-live-[a-z0-9-]+$/.test(q.id || "")) err(where, "id must look like mf-live-…");
    for (const k of ["opened", "resolveBy"]) if (!/^\d{4}-\d{2}-\d{2}$/.test(q[k] || "")) err(where, `${k} must be YYYY-MM-DD`);
    if (q.resolveBy <= q.opened) err(where, "resolveBy must be after opened");
    for (const k of ["prompt", "criterion", "context", "priced", "topic"]) if (!q[k]) err(where, `missing ${k}`);
    const cr = q.criterion || {};
    if (!["level", "obs", "max", "min", "drawdown", "change", "obschange", "rel", "manual"].includes(cr.type)) err(where, "criterion.type: level|obs|max|min|drawdown|change|obschange|rel|manual");
    if (["drawdown", "change", "rel"].includes(cr.type) && typeof cr.base !== "number") err(where, `${cr.type} needs a numeric base`);
    if (cr.type === "rel" && (!cr.b || typeof cr.bBase !== "number")) err(where, "rel needs b and bBase");
    if (["obs", "obschange"].includes(cr.type) && !/^\d{4}-\d{2}-\d{2}$/.test(cr.date || "")) err(where, `${cr.type} needs date`);
    if (cr.type === "obschange" && !/^\d{4}-\d{2}-\d{2}$/.test(cr.date2 || "")) err(where, "obschange needs date2");
    if (cr.type !== "manual" && (!cr.series || ![">", "<", ">=", "<="].includes(cr.op) || typeof cr.value !== "number")) err(where, "numeric criterion needs series, op and value");
    if (!cr.text) err(where, "criterion.text (plain-language rule) is required");
    const series = (q.series || []).map(s => { let pts = []; try { pts = buildSeries(s, { from: s.from || addMonths(q.opened, -24), to: q.opened }); } catch (e) { err(where, e.message); } if (pts.length && pts[pts.length - 1][0] > q.opened) err(where, "series after opened"); return { id: s.id, label: s.label, unit: s.unit || "", source: s.source || `FRED ${[].concat(s.fred).join(", ")}`, points: pts }; });
    if (cr.type !== "manual" && cr.base) { /* base value is recorded so the question is self-contained */ }
    out.push({ id: q.id, topic: q.topic, opened: q.opened, resolveBy: q.resolveBy, prompt: q.prompt, context: q.context, priced: q.priced, criterion: cr, series, sources: q.sources || [], socratic: q.socratic || "" });
  }
  return out;
}

const caseDir = path.join(SRC, "cases");
const files = fs.existsSync(caseDir) ? fs.readdirSync(caseDir).filter(f => f.endsWith(".mjs")).sort() : [];
const cases = [];
for (const f of files) cases.push(await buildCase(path.join(caseDir, f)));
let live = [];
const liveFile = path.join(SRC, "live.mjs");
if (fs.existsSync(liveFile)) live = buildLive((await import(pathToFileURL(liveFile).href + "?t=" + Date.now())).default);
const ids = new Set();
for (const x of [...cases, ...live]) { if (ids.has(x.id)) err(x.id, "duplicate id"); ids.add(x.id); }

if (errors.length) { console.error(errors.map(e => "✗ " + e).join("\n")); console.error(`\n${errors.length} problem(s).`); process.exit(1); }
if (!CHECK) {
  for (const c of cases) writeJS(path.join(OUT, "cases", c.id + ".js"), "LAB.cases", [c]);
  if (live.length) writeJS(path.join(OUT, "live.js"), "LAB.live", live);
  // register generated files in the content manifest (data/index.js), like tools/pack-readings.mjs does
  const idxPath = path.join(ROOT, "data", "index.js");
  if (process.env.MF_OUT) { console.log("test build: manifest untouched"); } else {
  let idx = fs.readFileSync(idxPath, "utf8");
  const rels = ["macro-flows/subject.js", ...cases.map(c => `macro-flows/cases/${c.id}.js`), ...(live.length ? ["macro-flows/live.js"] : []), ...(fs.existsSync(path.join(OUT, "resolutions.js")) ? ["macro-flows/resolutions.js"] : [])];
  for (const rel of rels) if (!idx.includes(`"${rel}"`)) idx = idx.replace(/\n\];\s*$/, `,\n  "${rel}"\n];\n`);
  fs.writeFileSync(idxPath, idx);
  }
}
console.log(`${CHECK ? "checked" : "built"}: ${cases.length} case(s), ${live.length} live question(s).`);
for (const c of cases) console.log(`  ${c.id}  ${c.mode}  ${c.series.length} series, ${c.layers.length} layer(s), ${c.predictions.length} predictions`);
