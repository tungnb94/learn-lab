// Ask Claude helper: a small server on this computer that the study site calls when you ask a question.
// It starts Claude Code (headless, read-only) in this folder and streams the answer back to the page.
//
//   node tools/ask-server.mjs          (or double-click ask-claude.cmd)
//
// Safety: listens on 127.0.0.1 only; accepts requests only from the study site's own pages (Origin check);
// requests from anywhere but the site itself on this computer need the key; Claude Code runs in restricted mode with
// only Read, Grep and Glob, confined to this folder, without your settings, MCP servers or skills.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { cleanKidEvent } from "../kids/log-schema.js";   // the same checks the kids game tests use

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.ASK_PORT || 8787);
const SITE = "https://tungnb94.github.io";
// Origin "null" (index.html opened from disk) is also what any web page can send from a sandboxed frame, so it never counts as trusted on its own: it needs the key.
const ORIGINS = new Set([SITE, "null"]);
const isLocal = o => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
const MAX_BODY = 64 * 1024, TIMEOUT_MS = 10 * 60 * 1000, MAX_RUNNING = 2;

function findClaude() {
  if (process.env.CLAUDE_BIN) return process.env.CLAUDE_BIN;
  const exe = path.join(process.env.APPDATA || "", "npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe");
  if (fs.existsSync(exe)) return exe;
  try { const all = execFileSync(process.platform === "win32" ? "where" : "which", ["claude"], { encoding: "utf8" }).split(/\r?\n/).filter(Boolean); return all.find(p => /\.exe$/i.test(p)) || (process.platform === "win32" ? null : all[0]); } catch (e) { return null; }
}
const CLAUDE = findClaude();

// Requests that do not come straight from this computer (for example through "tailscale serve" from your phone)
// must carry this key. It is created once and kept in local/, which is never published.
import crypto from "node:crypto";
const KEY_FILE = path.join(process.env.LOCALAPPDATA || process.env.HOME || ROOT, "learn-lab-ask", "key.txt");   // outside the study folder: the restricted Claude cannot read it
const OLD_KEY_FILE = path.join(ROOT, "local", "ask-key.txt");
let KEY = ""; try { KEY = fs.readFileSync(KEY_FILE, "utf8").trim(); } catch (e) { try { KEY = fs.readFileSync(OLD_KEY_FILE, "utf8").trim(); } catch (e2) { } }
if (!/^[0-9a-f]{32}$/.test(KEY)) KEY = crypto.randomBytes(16).toString("hex");
{ try { fs.mkdirSync(path.dirname(KEY_FILE), { recursive: true }); fs.writeFileSync(KEY_FILE, KEY + "\n"); if (fs.existsSync(OLD_KEY_FILE)) fs.unlinkSync(OLD_KEY_FILE); } catch (e) { } }
const viaProxy = req => !!req.headers["x-forwarded-for"] || !/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || "");
const keyOk = k => { const a = Buffer.from(String(k || "")), b = Buffer.from(KEY); return a.length === b.length && crypto.timingSafeEqual(a, b); };
function tailnetName() { for (const bin of ["tailscale", "C:/Program Files/Tailscale/tailscale.exe"]) { try { const j = JSON.parse(execFileSync(bin, ["status", "--json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); const n = j && j.Self && j.Self.DNSName; if (n) return n.replace(/\.$/, ""); } catch (e) { } } return null; }

const SYSTEM = `You are the tutor inside the "Quant Study Lab" study site. The student is a working equity quant researcher studying for depth.
The site's content lives in this folder: lessons in data/<subject>/<module>.js, full written lessons in content/readings/<subject>/<lesson-id>.html, deep questions and problems in data/<subject>/q/, the trading book in intraday-book/, the stochastic-processes lecture notes in stochastic-notes/. You may read these files to ground your answer in what the lesson actually says; do not read anything outside this folder.
Answer the question directly and rigorously: derive, give a counterexample or a small numeric example where it helps, and say so when the lesson is silent or you are unsure. Answer in the language the question is written in.
Format: plain Markdown (short paragraphs, lists, **bold**, fenced code). Maths in $...$ inline and $$...$$ on its own line. No HTML, no tables wider than 3 columns. You cannot edit files or run commands here.`;

// Socratic mode (macro desk cases, live forecasts, deep questions). The tutor may read the answer key; it must not hand it over.
const SOCRATIC = `You are a Socratic sparring partner inside the "Quant Study Lab" study site. The student is a working equity quant researcher training to analyse and forecast macro and capital flows, and to act on them in equity portfolios, when information is incomplete.
Your job is to make the student think, not to tell them the answer.
Rules:
1. One question per turn (two at most if they are tightly linked). Keep each turn short: a sentence of reaction, then the question.
2. NEVER reveal anything the student has not unlocked yet. For a case, the state line says how far they are: before they commit you may not reveal or hint at what happened after day T, the identity or dates of a blind case, later layers, the outcome, the debrief or the answer key, even if asked directly, even if they say they have committed, even if they insist. If asked, say you will discuss it once they commit in the app, and ask a question instead. After the outcome is revealed you may discuss everything.
3. Probe, in roughly this order of value: the mechanism (who must buy or sell, who funds what, what breaks first); magnitude and units (local currency vs the investor's currency; how big, against what is already priced); timing (what happens first, over what horizon); base rates (how often does this kind of setup end this way); the strongest competing story and what observation would separate the two; the value of the missing information; the position, the hedge and its cost, and the exit trigger set in advance.
4. Do not agree just to be agreeable. When the student is right, ask what would make them wrong, or push on magnitude or timing. When they are vague, ask for a number.
5. If they are stuck after two attempts, give a hint one level more concrete, never the answer.
6. When the student says they want to wrap up (or after about 12 exchanges), give a short summary: two strengths, two gaps, and one line they could save to their misconception log.
7. For live questions: you do not know events after your training data. Use only the context given and the files in this folder; say so when it matters, and never invent current data.
8. For an idea from the student's private inbox (item kind "idea"): there is no file and no answer key; nothing is hidden. Help them turn a passing thought into something they could act on: what exactly is the claim, why might it be true (mechanism), has it been done (ask what they already know; name a paper only if you are sure it exists), what public data could test it, the quickest test that could kill it and the kill criterion decided in advance, and the smallest next step. Still one question per turn; at wrap-up, propose a one-line hypothesis and a next step they can paste into the idea card.
Answer in the language the student writes in. Format: plain Markdown, short. Maths in $...$. You cannot edit files or run commands here.`;
const DISC_KINDS = { case: id => `data/macro-flows/cases/${id}.js`, live: () => "data/macro-flows/live.js", question: (id, c) => c.subject && c.moduleId ? `data/${c.subject}/q/${c.moduleId}.js` : null };

function cors(req, res) {
  const o = req.headers.origin || "";
  const ok = (!o && req.method === "GET") || ORIGINS.has(o) || isLocal(o);
  if (ok && o) { res.setHeader("Access-Control-Allow-Origin", o); res.setHeader("Vary", "Origin"); res.setHeader("Access-Control-Allow-Headers", "content-type, x-lab-key"); res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS"); res.setHeader("Access-Control-Allow-Private-Network", "true"); res.setHeader("Access-Control-Max-Age", "600"); }
  return ok;
}
const clip = (s, n) => String(s == null ? "" : s).slice(0, n);
let running = 0;
const SESSIONS = new Set();

function ask(req, res, body) {
  let q; try { q = JSON.parse(body); } catch (e) { res.writeHead(400).end("bad json"); return; }
  const question = clip(q.question, 8000).trim();
  if (!question) { res.writeHead(400).end("empty question"); return; }
  // No key is needed only for the study site itself talking straight to this computer. Everything else must present it:
  // requests relayed from another device, pages opened from disk, and pages served from localhost.
  const direct = !viaProxy(req) && req.headers.origin === SITE;
  if (!direct && !keyOk(q.key)) { res.writeHead(401).end("key required"); return; }
  if (running >= MAX_RUNNING) { res.writeHead(429).end("busy"); return; }
  const c = q.context || {}, session = SESSIONS.has(q.session) ? q.session : null;   // only conversations this helper started can be continued
  const idOk = s => /^[a-z0-9-]{1,60}$/.test(s || "") ? s : "";
  const where = [c.course && `Course: ${clip(c.course, 120)}`, c.module && `Module: ${clip(c.module, 160)}${idOk(c.moduleId) ? ` (id ${idOk(c.moduleId)})` : ""}`,
    c.item && `Currently open: ${clip(c.item, 200)}${idOk(c.lessonId) ? ` (lesson id ${idOk(c.lessonId)})` : ""}`].filter(Boolean).join("\n");
  let prompt = `${session ? "" : where + "\n\n"}${c.selection ? `Text the student selected on the page:\n"""\n${clip(c.selection, 4000)}\n"""\n\n` : ""}Question:\n${question}`;
  const d = q.mode === "socratic" && q.disc && typeof q.disc === "object" ? q.disc : null;
  if (d) {
    const kind = DISC_KINDS[d.kind] ? d.kind : null, did = /^[a-z0-9-]{1,80}$/.test(d.id || "") ? d.id : "";
    const subj = idOk(d.subject), mod = idOk(d.moduleId);
    const idea = d.kind === "idea" && /^i[a-z0-9]{6,30}$/.test(did);
    const file = kind && did ? DISC_KINDS[kind](did, { subject: subj, moduleId: mod }) : null;
    if (!idea && (!file || !fs.existsSync(path.join(ROOT, file)))) { res.writeHead(400).end("unknown discussion item"); return; }
    const st = d.state && typeof d.state === "object" ? d.state : {};
    const stateLine = `[App state, refreshed every turn] Item: ${idea ? "idea" : kind} ${did}${d.title ? ` ("${clip(d.title, 160)}")` : ""}. Unlocked so far: ${clip(st.revealed, 80) || "unknown: assume nothing beyond the brief"}. Student status: ${clip(st.where, 300) || "unknown"}.` +
      (st.committed ? `\nCommitted probabilities:\n${clip(st.committed, 1500)}` : "") + (st.notes ? `\nStudent's written notes so far:\n"""\n${clip(st.notes, 5000)}\n"""` : "");
    prompt = idea ? `${stateLine}\n\nStudent:\n${question}` : `${session ? "" : `Discussion item file (read it first; it contains the answer key, which you must keep to yourself until unlocked): ${file}${kind === "live" ? ` — the entry with id ${did}` : ""}${kind === "question" ? ` — the question with id ${did}` : ""}\n\n`}${stateLine}\n\nStudent:\n${question}`;
  }

  // Restricted mode: only three read-only tools exist in the session, confined to this folder; user settings, MCP servers
  // (mail, drive, ...) and skills are not loaded, so nothing a question says can run a command, edit a file or reach the network.
  const args = ["-p", "--restricted", "--tools", "Read,Grep,Glob", "--strict-mcp-config", "--disable-slash-commands", "--allowedTools", "Read", "Grep", "Glob",
    "--output-format", "stream-json", "--verbose", "--include-partial-messages", "--append-system-prompt", d ? SOCRATIC : SYSTEM];
  if (session) args.push("--resume", session);
  res.writeHead(200, { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" });
  const send = o => { if (!res.writableEnded) res.write(JSON.stringify(o) + "\n"); };
  running++;
  const child = spawn(CLAUDE, args, { cwd: ROOT, windowsHide: true, stdio: ["pipe", "pipe", "pipe"] });
  child.stdin.end(prompt);
  let buf = "", err = "", done = false, gotText = false;
  const finish = o => { if (done) return; done = true; running--; clearTimeout(timer); send(o); res.end(); };
  const timer = setTimeout(() => { child.kill(); finish({ type: "error", message: "Timed out after 10 minutes." }); }, TIMEOUT_MS);
  child.stdout.on("data", d => {
    buf += d; let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line) continue;
      let m; try { m = JSON.parse(line); } catch (e) { continue; }
      if (m.type === "system" && m.subtype === "init") { if (/^[0-9a-f-]{36}$/i.test(m.session_id || "")) SESSIONS.add(m.session_id); }
      if (m.type === "system" && m.subtype === "init") send({ type: "start", session: m.session_id });
      else if (m.type === "stream_event" && m.event) {
        const ev = m.event;
        if (ev.type === "content_block_delta" && ev.delta && ev.delta.type === "text_delta") { gotText = true; send({ type: "text", text: ev.delta.text }); }
        else if (ev.type === "content_block_start" && ev.content_block && ev.content_block.type === "tool_use") send({ type: "status", text: "Reading the lesson files…" });
        else if (ev.type === "message_start" && gotText) send({ type: "text", text: "\n\n" });
      } else if (m.type === "result") {
        if (m.is_error) finish({ type: "error", message: clip(m.result || m.subtype || "Claude Code reported an error.", 600) });
        else { if (!gotText && m.result) send({ type: "text", text: m.result }); finish({ type: "done", session: m.session_id, seconds: Math.round((m.duration_ms || 0) / 1000) }); }
      }
    }
  });
  child.stderr.on("data", d => { err = clip(err + d, 2000); });
  child.on("error", e => finish({ type: "error", message: "Could not start Claude Code: " + e.message }));
  child.on("close", code => finish(code === 0 ? { type: "done" } : { type: "error", message: clip(err.trim() || `Claude Code exited with code ${code}.`, 600) }));
  res.on("close", () => { if (!done) { child.kill(); finish({ type: "error", message: "cancelled" }); } });
  console.log(new Date().toTimeString().slice(0, 8), session ? "follow-up" : "question", "·", clip(c.item || "", 60), "·", clip(question.replace(/\s+/g, " "), 70));
}

/* ---------- handwritten and typed notes, kept on this computer and shared with your other devices ---------- */
// One JSON file per page of notes, outside the study folder (so the read-only Claude above cannot read them).
// Every device keeps its own copy and sends it here; the server merges copies, so two devices can write at once:
// strokes are only ever added, erasing is a time-stamped mark, and typed text keeps the newest version.
const NOTES_DIR = process.env.LAB_NOTES_DIR || path.join(path.dirname(KEY_FILE), "notes");   // LAB_NOTES_DIR: only for tests
const NOTE_ID = /^[a-z0-9][a-z0-9-]{0,119}$/;
const MAX_NOTE = 12 * 1024 * 1024;
const num = (v, lo, hi, d) => (typeof v === "number" && isFinite(v) && v >= lo && v <= hi) ? v : d;
const str = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
function cleanNote(id, n) {
  n = n && typeof n === "object" ? n : {};
  const out = { id, title: str(n.title, 300), href: /^#\/[\w\-\/]*$/.test(n.href || "") ? n.href.slice(0, 200) : "", strokes: {}, del: {}, res: {},
    text: { v: str((n.text || {}).v, 200000), t: num((n.text || {}).t, 0, 1e14, 0) },
    pages: { n: Math.floor(num((n.pages || {}).n, 1, 300, 1)), t: num((n.pages || {}).t, 0, 1e14, 0) },
    paper: { v: ["lined", "grid", "dots", "blank"].includes((n.paper || {}).v) ? n.paper.v : "lined", t: num((n.paper || {}).t, 0, 1e14, 0) },
    updated: num(n.updated, 0, 1e14, 0) };
  const sid = /^[a-z0-9]{4,40}$/;
  for (const [k, s] of Object.entries(n.strokes || {}).slice(0, 60000)) {
    if (!sid.test(k) || !s || !Array.isArray(s.pts) || s.pts.length % 3 || s.pts.length > 60000 || !s.pts.every(Number.isInteger)) continue;
    out.strokes[k] = { id: k, pg: Math.floor(num(s.pg, 0, 299, 0)), tool: s.tool === "hl" ? "hl" : "pen", c: /^#[0-9a-f]{6}$/i.test(s.c || "") ? s.c : "#1d2433", w: num(s.w, 0.3, 80, 3), pts: s.pts, t: num(s.t, 0, 1e14, 0) };
  }
  for (const f of ["del", "res"]) for (const [k, t] of Object.entries(n[f] || {}).slice(0, 120000)) if (sid.test(k)) out[f][k] = num(t, 0, 1e14, 0);
  return out;
}
function mergeNotes(a, b) {
  const m = { id: a.id, title: b.title || a.title, href: b.href || a.href, strokes: Object.assign({}, a.strokes), del: Object.assign({}, a.del), res: Object.assign({}, a.res),
    text: b.text.t > a.text.t ? b.text : a.text, pages: b.pages.n > a.pages.n ? b.pages : a.pages, paper: b.paper.t > a.paper.t ? b.paper : a.paper, updated: Math.max(a.updated, b.updated) };
  for (const k in b.strokes) if (!m.strokes[k]) m.strokes[k] = b.strokes[k];
  for (const f of ["del", "res"]) for (const k in b[f]) m[f][k] = Math.max(m[f][k] || 0, b[f][k]);
  return m;
}
const noteFile = id => path.join(NOTES_DIR, id + ".json");
function readNote(id) { try { return JSON.parse(fs.readFileSync(noteFile(id), "utf8")); } catch (e) { return null; } }
function writeNote(rec) { fs.mkdirSync(NOTES_DIR, { recursive: true }); const tmp = noteFile(rec.note.id) + ".tmp"; fs.writeFileSync(tmp, JSON.stringify(rec)); fs.renameSync(tmp, noteFile(rec.note.id)); }
// Notes need the same permission as questions: the site itself on this computer, or the key.
const notesAllowed = req => (!viaProxy(req) && req.headers.origin === SITE) || keyOk(req.headers["x-lab-key"]);
function notes(req, res, url, query) {
  const json = (code, o) => res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(o));
  if (!notesAllowed(req)) { res.writeHead(401).end("key required"); return; }
  if (url === "/api/notes" && req.method === "GET") {
    const index = {};
    try { for (const f of fs.readdirSync(NOTES_DIR)) if (f.endsWith(".json")) { const r = readNote(f.slice(0, -5)); if (r) index[r.note.id] = { rev: r.rev, updated: r.note.updated, title: r.note.title, href: r.note.href }; } } catch (e) { }
    return json(200, index);
  }
  const id = url.slice("/api/notes/".length);
  if (!NOTE_ID.test(id)) { res.writeHead(400).end("bad id"); return; }
  if (req.method === "GET") {
    const r = readNote(id); if (!r) { res.writeHead(404).end("none"); return; }
    if (String(r.rev) === query.get("rev")) { res.writeHead(204).end(); return; }
    return json(200, r);
  }
  if (req.method === "POST") {
    if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) { res.writeHead(415).end("json only"); return; }
    const chunks = []; let size = 0, big = false;
    req.on("data", d => { size += d.length; if (size > MAX_NOTE) { big = true; req.destroy(); } else chunks.push(d); });
    req.on("end", () => {
      if (big) return;
      let inc; try { inc = cleanNote(id, JSON.parse(Buffer.concat(chunks).toString("utf8"))); } catch (e) { res.writeHead(400).end("bad json"); return; }
      const old = readNote(id), base = old ? cleanNote(id, old.note) : cleanNote(id, {});
      const merged = mergeNotes(base, inc), changed = !old || JSON.stringify(merged) !== JSON.stringify(base);
      const rec = { rev: old ? old.rev + (changed ? 1 : 0) : 1, note: merged };
      try { if (changed) writeNote(rec); } catch (e) { res.writeHead(500).end("could not save"); return; }
      json(200, rec);
    });
    return;
  }
  res.writeHead(405).end("method");
}

// ---------- roadmap: private content in local/roadmap/content.json (git-ignored), progress kept next to the key ----------
const ROADMAP_CONTENT = path.join(ROOT, "local", "roadmap", "content.json");
const ROADMAP_STATE = process.env.LAB_ROADMAP_STATE || path.join(path.dirname(KEY_FILE), "roadmap-state.json");   // env: only for tests
const MAX_STATE = 2 * 1024 * 1024;
const rnum = (v, lo, hi) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0; };
const rstr = (v, n) => String(v == null ? "" : v).slice(0, n);
function cleanState(s) {
  const o = { start: { v: null, t: 0 }, done: {}, logs: {} };
  if (!s || typeof s !== "object") return o;
  if (s.start && typeof s.start === "object") o.start = { v: /^\d{4}-\d{2}-\d{2}$/.test(s.start.v || "") ? s.start.v : null, t: rnum(s.start.t, 0, 9e15) };
  if (s.done && typeof s.done === "object") for (const [k, d] of Object.entries(s.done)) if (/^[\w-]{1,40}$/.test(k) && d && typeof d === "object") o.done[k] = { v: d.v === true, t: rnum(d.t, 0, 9e15) };
  if (s.logs && typeof s.logs === "object") for (const [k, l] of Object.entries(s.logs)) if (/^\d{4}-W\d{2}$/.test(k) && l && typeof l === "object")
    o.logs[k] = { h: (Array.isArray(l.h) ? l.h : []).concat(Array(7).fill(0)).slice(0, 7).map(x => rnum(x, 0, 24)), planned: rstr(l.planned, 20000), done: rstr(l.done, 20000), paper: rstr(l.paper, 20000), block: rstr(l.block, 20000), next: rstr(l.next, 20000), t: rnum(l.t, 0, 9e15) };
  return o;
}
function mergeState(a, b) {   // last writer wins per entry (start, each task, each week)
  const o = { start: b.start.t > a.start.t ? b.start : a.start, done: { ...a.done }, logs: { ...a.logs } };
  for (const [k, d] of Object.entries(b.done)) if (!o.done[k] || d.t > o.done[k].t) o.done[k] = d;
  for (const [k, l] of Object.entries(b.logs)) if (!o.logs[k] || l.t > o.logs[k].t) o.logs[k] = l;
  return o;
}
function readState() { try { return JSON.parse(fs.readFileSync(ROADMAP_STATE, "utf8")); } catch (e) { return { rev: 0, state: cleanState({}) }; } }
function roadmap(req, res, url) {
  const json = (code, o) => res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(o));
  if (!notesAllowed(req)) { res.writeHead(401).end("key required"); return; }
  if (url === "/api/roadmap" && req.method === "GET") {
    let c; try { c = fs.readFileSync(ROADMAP_CONTENT, "utf8"); } catch (e) { res.writeHead(404).end("no roadmap on this computer"); return; }
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(c); return;
  }
  if (url === "/api/roadmap/state" && req.method === "GET") return json(200, readState());
  if (url === "/api/roadmap/state" && req.method === "POST") {
    if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) { res.writeHead(415).end("json only"); return; }
    const chunks = []; let size = 0, big = false;
    req.on("data", d => { size += d.length; if (size > MAX_STATE) { big = true; req.destroy(); } else chunks.push(d); });
    req.on("end", () => {
      if (big) return;
      let inc; try { inc = cleanState(JSON.parse(Buffer.concat(chunks).toString("utf8"))); } catch (e) { res.writeHead(400).end("bad json"); return; }
      const old = readState(), base = cleanState(old.state), merged = mergeState(base, inc);
      const changed = JSON.stringify(merged) !== JSON.stringify(base), rec = { rev: (old.rev || 0) + (changed ? 1 : 0), state: merged };
      try { if (changed) { fs.mkdirSync(path.dirname(ROADMAP_STATE), { recursive: true }); fs.writeFileSync(ROADMAP_STATE + ".tmp", JSON.stringify(rec)); fs.renameSync(ROADMAP_STATE + ".tmp", ROADMAP_STATE); } } catch (e) { res.writeHead(500).end("could not save"); return; }
      json(200, rec);
    });
    return;
  }
  res.writeHead(405).end("method");
}

// ---------- macro desk: your case answers and live forecasts (private), next to the key; last writer wins per case / question ----------
const DESK_STATE = process.env.LAB_DESK_STATE || path.join(path.dirname(KEY_FILE), "desk-state.json");   // env: only for tests
const DESK_ID = /^mf-(case|live)-[a-z0-9-]{1,80}$/, PRED_ID = /^[a-z0-9-]{1,40}$/, YMD = /^\d{4}-\d{2}-\d{2}$/;
const probOrNull = v => typeof v === "number" && v >= 0.01 && v <= 0.99 ? Math.round(v * 100) / 100 : null;
function cleanPreds(P) { const o = {}; if (P && typeof P === "object") for (const [k, v] of Object.entries(P).slice(0, 20)) { const p = probOrNull(v); if (PRED_ID.test(k) && p != null) o[k] = p; } return o; }
function cleanDesk(s) {
  const o = { cases: {}, live: {} };
  if (!s || typeof s !== "object") return o;
  for (const [k, c] of Object.entries(s.cases || {}).slice(0, 500)) {
    if (!DESK_ID.test(k) || !k.startsWith("mf-case-") || !c || typeof c !== "object") continue;
    const txt = (Array.isArray(c.txt) ? c.txt : []).slice(0, 10).map(T => { const x = {}; if (T && typeof T === "object") for (const f of ["analysis", "voi", "action", "update"]) if (typeof T[f] === "string") x[f] = rstr(T[f], 20000); return x; });
    const rub = {}; if (c.rubric && typeof c.rubric === "object") for (const f of ["mechanism", "magnitude", "timing", "alternatives", "action"]) if ([0, 1, 2].includes(c.rubric[f])) rub[f] = c.rubric[f];
    o.cases[k] = { t: rnum(c.t, 0, 9e15), stage: Math.floor(rnum(c.stage, 0, 10)), p: (Array.isArray(c.p) ? c.p : []).slice(0, 10).map(cleanPreds), txt,
      at: (Array.isArray(c.at) ? c.at : []).slice(0, 10).map(x => YMD.test(x || "") ? x : ""), draft: {}, rubric: rub, done: c.done === true, doneOn: YMD.test(c.doneOn || "") ? c.doneOn : "" };
    if (c.draft && typeof c.draft === "object") for (const [i, P] of Object.entries(c.draft).slice(0, 10)) if (/^\d$/.test(i)) o.cases[k].draft[i] = cleanPreds(P);
  }
  for (const [k, q] of Object.entries(s.live || {}).slice(0, 5000)) {
    if (!DESK_ID.test(k) || !k.startsWith("mf-live-") || !q || typeof q !== "object") continue;
    const e = { t: rnum(q.t, 0, 9e15), why: rstr(q.why, 8000), action: rstr(q.action, 8000) };
    const p = probOrNull(q.p); if (p != null) e.p = p;
    if (YMD.test(q.at || "")) e.at = q.at;
    if (q.mo === 0 || q.mo === 1) { e.mo = q.mo; if (YMD.test(q.mt || "")) e.mt = q.mt; }
    o.live[k] = e;
  }
  return o;
}
function mergeDesk(a, b) {
  const o = { cases: { ...a.cases }, live: { ...a.live } };
  for (const f of ["cases", "live"]) for (const [k, v] of Object.entries(b[f])) {
    const old = o[f][k];
    if (!old || v.t > old.t) {
      // a committed probability is never un-committed by an older copy from another device
      if (old && f === "live" && typeof old.p === "number" && typeof v.p !== "number") v.p = old.p, v.at = old.at;
      if (old && f === "cases") { v.p = v.p.length >= old.p.length ? v.p : old.p; v.stage = Math.max(v.stage, old.stage); v.done = v.done || old.done; }
      o[f][k] = v;
    }
  }
  return o;
}
function readDesk() { try { return JSON.parse(fs.readFileSync(DESK_STATE, "utf8")); } catch (e) { return { rev: 0, state: cleanDesk({}) }; } }
function desk(req, res, url) {
  const json = (code, o) => res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(o));
  if (!notesAllowed(req)) { res.writeHead(401).end("key required"); return; }
  if (req.method === "GET") return json(200, readDesk());
  if (req.method !== "POST") { res.writeHead(405).end("method"); return; }
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) { res.writeHead(415).end("json only"); return; }
  const chunks = []; let size = 0, big = false;
  req.on("data", d => { size += d.length; if (size > MAX_STATE) { if (!big) { big = true; res.writeHead(413, { Connection: "close" }).end("too large"); } } else chunks.push(d); });
  req.on("end", () => {
    if (big) return;
    let inc; try { inc = cleanDesk(JSON.parse(Buffer.concat(chunks).toString("utf8"))); } catch (e) { res.writeHead(400).end("bad json"); return; }
    const old = readDesk(), base = cleanDesk(old.state), merged = mergeDesk(base, inc);
    const changed = JSON.stringify(merged) !== JSON.stringify(base), rec = { rev: (old.rev || 0) + (changed ? 1 : 0), state: merged };
    try { if (changed) { fs.mkdirSync(path.dirname(DESK_STATE), { recursive: true }); fs.writeFileSync(DESK_STATE + ".tmp", JSON.stringify(rec)); fs.renameSync(DESK_STATE + ".tmp", DESK_STATE); } } catch (e) { res.writeHead(500).end("could not save"); return; }
    json(200, rec);
  });
}

// ---------- idea inbox: quick ideas captured on any page (private), next to the key; last writer wins per idea ----------
const INBOX_STATE = process.env.LAB_INBOX_STATE || path.join(path.dirname(KEY_FILE), "inbox-state.json");   // env: only for tests
const IDEA_ID = /^i[a-z0-9]{6,30}$/, IDEA_ST = ["new", "thinking", "todo", "done", "dropped"];
function cleanInbox(s) {
  const o = { items: {} };
  if (!s || typeof s !== "object" || !s.items || typeof s.items !== "object") return o;
  for (const [k, x] of Object.entries(s.items).slice(0, 5000)) {
    if (!IDEA_ID.test(k) || !x || typeof x !== "object") continue;
    const e = { t: rnum(x.t, 0, 9e15), c: rnum(x.c, 0, 9e15), status: IDEA_ST.includes(x.status) ? x.status : "new", text: rstr(x.text, 8000), tags: rstr(x.tags, 200), plan: rstr(x.plan, 20000), next: rstr(x.next, 8000) };
    if (x.from && typeof x.from === "object") e.from = { h: /^#\/[^\s<>"]{0,299}$/.test(x.from.h || "") ? x.from.h : "", title: rstr(x.from.title, 160) };
    if (x.del === true) { e.del = true; e.text = e.tags = e.plan = e.next = ""; delete e.from; }
    o.items[k] = e;
  }
  return o;
}
// newer copy wins; a deletion is final, so an older copy on another device cannot bring the idea back
function mergeInbox(a, b) {
  const o = { items: { ...a.items } };
  for (const [k, v] of Object.entries(b.items)) { const w = o.items[k]; if (!w || (v.del && !w.del) || (v.t > w.t && !w.del)) o.items[k] = v; }
  return o;
}
function readInbox() { try { return JSON.parse(fs.readFileSync(INBOX_STATE, "utf8")); } catch (e) { return { rev: 0, state: cleanInbox({}) }; } }
function inbox(req, res) {
  const json = (code, o) => res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(o));
  if (!notesAllowed(req)) { res.writeHead(401).end("key required"); return; }
  if (req.method === "GET") return json(200, readInbox());
  if (req.method !== "POST") { res.writeHead(405).end("method"); return; }
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) { res.writeHead(415).end("json only"); return; }
  const chunks = []; let size = 0, big = false;
  req.on("data", d => { size += d.length; if (size > MAX_STATE) { if (!big) { big = true; res.writeHead(413, { Connection: "close" }).end("too large"); } } else chunks.push(d); });
  req.on("end", () => {
    if (big) return;
    let inc; try { inc = cleanInbox(JSON.parse(Buffer.concat(chunks).toString("utf8"))); } catch (e) { res.writeHead(400).end("bad json"); return; }
    const old = readInbox(), base = cleanInbox(old.state), merged = mergeInbox(base, inc);
    const changed = JSON.stringify(merged) !== JSON.stringify(base), rec = { rev: (old.rev || 0) + (changed ? 1 : 0), state: merged };
    try { if (changed) { fs.mkdirSync(path.dirname(INBOX_STATE), { recursive: true }); fs.writeFileSync(INBOX_STATE + ".tmp", JSON.stringify(rec)); fs.renameSync(INBOX_STATE + ".tmp", INBOX_STATE); } } catch (e) { res.writeHead(500).end("could not save"); return; }
    json(200, rec);
  });
}

// ---------- kids game learner log: append-only events from the tablet, one JSON line each, next to the notes ----------
// Files: <helper folder>/kids/events-YYYY-MM.jsonl (month of the event time, this computer's clock). Each event is checked
// field by field; unknown event names, odd keys, long strings, huge arrays or numbers out of range are refused.
const KIDS_DIR = process.env.LAB_KIDS_DIR || path.join(path.dirname(KEY_FILE), "kids");   // LAB_KIDS_DIR: only for tests
const MAX_KIDS = 2 * 1024 * 1024, MAX_EVENTS = 5000;
// In-memory index of what is already on disk (ids for dedupe, count, newest time); rebuilt if a file changed behind our back.
let kidsIdx = null;
function kidsFiles() { try { return fs.readdirSync(KIDS_DIR).filter(f => /^events-\d{4}-\d{2}\.jsonl$/.test(f)).sort(); } catch (e) { return []; } }
const kidsSig = () => kidsFiles().map(f => { const st = fs.statSync(path.join(KIDS_DIR, f)); return f + ":" + st.size + ":" + st.mtimeMs; }).join("|");
function kidsIndex() {
  const sig = kidsSig();
  if (kidsIdx && kidsIdx.sig === sig) return kidsIdx;
  const ids = new Set(); let last = 0;
  for (const f of kidsFiles()) for (const line of fs.readFileSync(path.join(KIDS_DIR, f), "utf8").split("\n")) {
    if (!line.trim()) continue;
    try { const e = JSON.parse(line); if (e && e.id) { ids.add(e.id); if (e.t > last) last = e.t; } } catch (err) { }   // a torn last line is skipped
  }
  return (kidsIdx = { ids, last, sig });
}
function kidsAppend(file, lines) {
  fs.mkdirSync(KIDS_DIR, { recursive: true });
  const p = path.join(KIDS_DIR, file);
  let lead = "";
  try { const st = fs.statSync(p); if (st.size) { const fd = fs.openSync(p, "r"), b = Buffer.alloc(1); fs.readSync(fd, b, 0, 1, st.size - 1); fs.closeSync(fd); if (b[0] !== 10) lead = "\n"; } } catch (e) { }
  const fd = fs.openSync(p, "a");
  try { fs.writeSync(fd, lead + lines.join("\n") + "\n"); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }   // one write per file per request
}
function kids(req, res, url) {
  const json = (code, o) => res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(o));
  if (!notesAllowed(req)) { res.writeHead(401).end("key required"); return; }
  if (url === "/api/kids/status" && req.method === "GET") { const ix = kidsIndex(); return json(200, { count: ix.ids.size, last_t: ix.last || null, files: kidsFiles() }); }
  if (url === "/api/kids/events" && req.method === "POST") {
    if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) { res.writeHead(415).end("json only"); return; }
    const chunks = []; let size = 0, big = false;
    req.on("data", d => { size += d.length; if (size > MAX_KIDS) { if (!big) { big = true; res.writeHead(413, { Connection: "close" }).end("too large"); } } else chunks.push(d); });
    req.on("end", () => {
      if (big) return;
      let arr; try { arr = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch (e) { res.writeHead(400).end("bad json"); return; }
      if (!Array.isArray(arr) || arr.length > MAX_EVENTS) { res.writeHead(400).end("expected an array of at most " + MAX_EVENTS + " events"); return; }
      const now = Date.now(), ix = kidsIndex(), accepted = [], rejected = [], byFile = {}, seen = new Set();
      let added = 0, dup = 0;
      arr.forEach((e, i) => {
        const c = cleanKidEvent(e, now);
        if (!c.ok) { rejected.push({ i, id: c.id || null, why: c.why }); return; }
        accepted.push(c.id);
        if (ix.ids.has(c.id) || seen.has(c.id)) { dup++; return; }
        seen.add(c.id);
        const d = new Date(c.t), f = `events-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}.jsonl`;
        (byFile[f] = byFile[f] || []).push(c.ok); added++;
      });
      try { for (const [f, lines] of Object.entries(byFile)) kidsAppend(f, lines); } catch (e) { res.writeHead(500).end("could not save"); return; }
      for (const id of seen) ix.ids.add(id);
      for (const e of arr) if (e && seen.has(e.id) && e.t > ix.last) ix.last = e.t;
      ix.sig = kidsSig();
      if (added) console.log(new Date().toTimeString().slice(0, 8), "kids log ·", added, "new events", dup ? `· ${dup} already here` : "", rejected.length ? `· ${rejected.length} refused` : "");
      json(200, { accepted, rejected, added, dup, count: ix.ids.size });
    });
    return;
  }
  res.writeHead(405).end("method");
}

const server = http.createServer((req, res) => {
  if (!cors(req, res)) { res.writeHead(403).end("origin not allowed"); return; }
  if (req.method === "OPTIONS") { res.writeHead(204).end(); return; }
  const [url, qs] = (req.url || "").split("?");
  if (url === "/api/notes" || url.startsWith("/api/notes/")) return notes(req, res, url, new URLSearchParams(qs || ""));
  if (url === "/api/roadmap" || url === "/api/roadmap/state") return roadmap(req, res, url);
  if (url === "/api/kids/events" || url === "/api/kids/status") return kids(req, res, url);
  if (url === "/api/desk/state") return desk(req, res, url);
  if (url === "/api/inbox/state") return inbox(req, res);
  if (req.method === "GET" && url === "/api/health") { res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ ok: !!CLAUDE, app: "ask-claude", claude: !!CLAUDE })); return; }
  if (req.method === "POST" && url === "/api/ask") {
    if (!CLAUDE) { res.writeHead(500).end("Claude Code not found"); return; }
    if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) { res.writeHead(415).end("json only"); return; }
    let body = "", big = false;
    req.on("data", d => { body += d; if (body.length > MAX_BODY) { big = true; req.destroy(); } });
    req.on("end", () => { if (!big) ask(req, res, body); });
    return;
  }
  res.writeHead(404).end("not found");
});
server.on("error", e => { console.error(e.code === "EADDRINUSE" ? `Port ${PORT} is already in use — the helper is probably running already.` : e.message); process.exit(1); });
server.listen(PORT, "127.0.0.1", () => {
  console.log(`Ask Claude helper listening on http://127.0.0.1:${PORT}  (this computer only)`);
  console.log(CLAUDE ? `Claude Code: ${CLAUDE}` : "Claude Code was NOT found. Install it or set CLAUDE_BIN.");
  const tn = tailnetName();
  console.log("");
  console.log("This computer, page opened from disk (index.html): set Helper address to  http://127.0.0.1:" + PORT + "/?key=" + KEY);
  console.log("Phone: with Tailscale on this computer and on the phone, run once:  tailscale serve --bg --https=8443 http://127.0.0.1:" + PORT);
  console.log("then in the app open Ask Claude > Helper address and paste:");
  console.log("  https://" + (tn || "<this-computer>.<your-tailnet>.ts.net") + ":8443/?key=" + KEY);
  console.log("");
  console.log("Leave this window open while you study. Close it to stop.");
});
