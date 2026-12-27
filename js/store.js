/* Progress store — localStorage with safe fallbacks, export/import, and sync between devices.
   Sync: every entry (one lesson, one card, one answer…) carries the time it last changed. Changed entries go to the
   local helper (tools/ask-server.mjs, /api/study/state) and newer entries from other devices come back; the newest
   change of each entry wins, a removal included. Private: devices and helper only, never in the repo. */
(function () {
  const KEY = "quant-study-lab-v1";
  const blank = () => ({
    v: 1, lessons: {}, cards: {}, projects: {}, ideas: {}, stars: {}, days: {}, pos: {},
    answers: {},   // questionId -> {text, rating, date, hints}
    teach: {},     // unitId -> text
    mis: {},       // misconceptionId -> {qid, unit, prompt, text, date}
    preds: {},     // labId -> [{params, guess, actual, note, date}]
    hyps: {},      // hypothesisId -> {a, b, hypothesis, why, test, kill, result, status, date}
    matRead: {},   // materialId -> {sectionId: date}
    probs: {},     // problemId -> {ans, hints, shown, got: {part: [bool]}, score, rating, ratedOn}
    feed: {},      // feedItemId -> {item, week, topic, type, read, saved, note}
    time: {},      // "YYYY-MM-DD|device" -> {s: seconds, a: {area: seconds}} (js/time.js)
    quiz: {}       // legacy (retired multiple-choice)
  });
  let mem = null;

  /* ---------- sync bookkeeping: M = { sid, rev, t: {map: {key: time}}, dirty: {map: {key: 1}} } ---------- */
  const MKEY = KEY + "-sync", LEGACY = 1;   // LEGACY: entries written before sync existed have no time
  const MAPS = Object.keys(blank()).filter(k => k !== "v" && k !== "quiz");
  let timeT = null, M = null, base = {}, syncing = false, again = false, syncT = null, last = { at: 0, err: "" };
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  // "pos" (where you were) is one entry; every other map has one entry per key.
  const keysOf = (s, m) => m === "pos" ? (Object.keys(s.pos).length ? ["*"] : []) : Object.keys(s[m]);
  const valOf = (s, m, k) => m === "pos" ? (Object.keys(s.pos).length ? s.pos : null) : own(s[m], k) ? s[m][k] : null;
  const readMeta = () => { let o = null; try { o = JSON.parse(localStorage.getItem(MKEY) || "null"); } catch (e) { } o = o && typeof o === "object" ? o : {}; return { sid: o.sid || "", rev: o.maps === MAPS.length ? o.rev || 0 : 0, maps: MAPS.length, t: o.t || {}, dirty: o.dirty || {} }; };
  const mark = (m, k, t, dirty) => { (M.t[m] = M.t[m] || {})[k] = t; if (dirty) (M.dirty[m] = M.dirty[m] || {})[k] = 1; else if (M.dirty[m]) delete M.dirty[m][k]; };
  const timeOf = (m, k) => (M.t[m] && M.t[m][k]) || 0;
  function begin() {
    M = readMeta(); base = {};
    for (const m of MAPS) { base[m] = {}; for (const k of keysOf(mem, m)) { base[m][k] = JSON.stringify(valOf(mem, m, k)); if (!timeOf(m, k)) mark(m, k, LEGACY, true); } }
  }
  function stamp() {   // entries that differ from the last look were changed here, now
    const now = Date.now();
    for (const m of MAPS) {
      for (const k of keysOf(mem, m)) { const j = JSON.stringify(valOf(mem, m, k)); if (base[m][k] !== j) { base[m][k] = j; mark(m, k, Math.max(now, timeOf(m, k) + 1), true); } }
      for (const k of Object.keys(base[m])) if (valOf(mem, m, k) == null) { delete base[m][k]; mark(m, k, Math.max(now, timeOf(m, k) + 1), true); }
    }
  }
  // Same rule as mergeEntry in tools/ask-server.mjs. Two entries of the same age: something beats nothing, then the
  // longer one. Prediction lists from two devices are joined, not replaced.
  const predKey = p => JSON.stringify([p && p.params, p && p.guess, p && p.actual, p && p.date]);
  function mergeEntry(m, a, b) {
    if (m === "preds" && a && b && Array.isArray(a.v) && Array.isArray(b.v)) {
      const by = new Map(); for (const p of (a.t <= b.t ? a.v.concat(b.v) : b.v.concat(a.v))) { const k = predKey(p), o = by.get(k); if (!o || String((p && p.note) || "").length >= String(o.note || "").length) by.set(k, p); }
      return { t: Math.max(a.t, b.t), v: [...by.values()].sort((x, y) => String(x.date).localeCompare(String(y.date)) || (predKey(x) < predKey(y) ? -1 : 1)) };
    }
    if (!a || !b) return a || b;
    if (a.t !== b.t) return a.t > b.t ? a : b;
    const w = e => e.v == null ? "" : JSON.stringify(e.v), x = w(a), y = w(b);
    return x.length !== y.length ? (x.length > y.length ? a : b) : x >= y ? a : b;
  }
  function put(m, k, v) {   // objects are changed in place: an open page may hold a reference to them
    if (m === "pos") { for (const x of Object.keys(mem.pos)) delete mem.pos[x]; Object.assign(mem.pos, v || {}); return; }
    const o = own(mem[m], k) ? mem[m][k] : null;
    if (v == null) delete mem[m][k];
    else if (Array.isArray(o) && Array.isArray(v)) o.splice(0, o.length, ...v);
    else if (o && v && typeof o === "object" && typeof v === "object" && !Array.isArray(o) && !Array.isArray(v)) { for (const x of Object.keys(o)) delete o[x]; Object.assign(o, v); }
    else mem[m][k] = v;
  }
  // Takes in an entry from another device or tab; true if something visible changed here.
  function take(m, k, e, fromHelper) {
    if (!MAPS.includes(m) || k === "__proto__" || !e || !(e.t > 0)) return false;
    const t = timeOf(m, k), mine = t ? { t, v: valOf(mem, m, k) } : null, win = mergeEntry(m, mine, e);
    const j = win.v == null ? undefined : JSON.stringify(win.v), theirs = e.v == null ? undefined : JSON.stringify(e.v), changed = j !== base[m][k];
    if (changed) { put(m, k, win.v == null ? null : JSON.parse(j)); if (j === undefined) delete base[m][k]; else base[m][k] = j; }
    if (fromHelper || win.t !== t || changed) mark(m, k, win.t, fromHelper ? j !== theirs || win.t !== e.t : !!(M.dirty[m] && M.dirty[m][k]) || win.t !== t);
    if (changed && m === "time") { clearTimeout(timeT); timeT = setTimeout(() => document.dispatchEvent(new Event("lab:time")), 50); return false; }   // counted minutes redraw only the grid, not the open page
    return changed;
  }
  function absorb() {   // what another tab of this browser saved since
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { }
    if (!s || typeof s !== "object") return false;
    const o = readMeta(); let ch = false;
    for (const m of MAPS) if (o.t[m]) { if (typeof s[m] !== "object" || !s[m]) s[m] = {}; for (const [k, t] of Object.entries(o.t[m])) if (t !== timeOf(m, k)) ch = take(m, k, { t, v: valOf(s, m, k) }, false) || ch; }
    if (o.sid === M.sid && o.rev > M.rev) M.rev = o.rev;
    return ch;
  }
  function write() { stamp(); const ch = absorb(); try { localStorage.setItem(KEY, JSON.stringify(mem)); localStorage.setItem(MKEY, JSON.stringify(M)); } catch (e) { /* storage unavailable: keep in memory */ } if (ch) tell(); }
  const tell = () => document.dispatchEvent(new Event("lab:progress"));
  const dirtyCount = () => { load(); return MAPS.reduce((a, m) => a + Object.keys(M.dirty[m] || {}).length, 0); };

  const knows = (r, m) => m !== "time" || !!r.time;   // a helper started before study time existed drops it: keep it here until it is restarted

  async function sync() {
    if (syncing) { again = true; return; }
    syncing = true; load(); let changed = false;
    try {
      do {
        again = false; write();
        const e = {}, sent = [];
        for (const m of MAPS) for (const k of Object.keys(M.dirty[m] || {})) { const x = { t: timeOf(m, k), v: valOf(mem, m, k) }; (e[m] = e[m] || {})[k] = x; sent.push([m, k, x.t]); }
        const h = (window.LAB_HELPER && window.LAB_HELPER()) || { url: "http://127.0.0.1:8787", key: "" }, headers = { "content-type": "application/json" }; if (h.key) headers["x-lab-key"] = h.key;
        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 20000); let r;
        try { const q = await fetch(h.url + "/api/study/state", { method: "POST", headers, body: JSON.stringify({ sid: M.sid, since: M.rev, e }), signal: ctl.signal }); if (!q.ok) throw new Error(String(q.status)); r = await q.json(); } finally { clearTimeout(tm); }
        stamp();   // edits made while waiting are newer than what was sent
        for (const [m, k, t] of sent) if (timeOf(m, k) === t && knows(r, m)) mark(m, k, t, false);
        if (r.sid !== M.sid) {   // a helper this device has not met, or one that lost its file: offer everything it did not send
          M.sid = r.sid; for (const m of MAPS) for (const k of Object.keys(M.t[m] || {})) if (!(r.e[m] && own(r.e[m], k))) { mark(m, k, timeOf(m, k), true); again = true; }
          for (const [m, k] of sent) if (M.dirty[m] && knows(r, m)) delete M.dirty[m][k];
          again = MAPS.some(m => knows(r, m) && Object.keys(M.dirty[m] || {}).length);
        }
        for (const [m, E] of Object.entries(r.e || {})) for (const [k, x] of Object.entries(E)) changed = take(m, k, x, true) || changed;
        M.rev = r.rev; write(); last = { at: Date.now(), err: knows(r, "time") ? "" : "oldtime" };
      } while (again);
    } catch (err) { last = { at: last.at, err: err.message === "401" ? "key" : err.message === "404" ? "old" : "off" }; }
    syncing = false; document.dispatchEvent(new Event("lab:synced"));
    if (changed) tell();
  }
  function soon(ms) { clearTimeout(syncT); syncT = setTimeout(sync, ms); }

  function load() {
    if (mem) return mem;
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    mem = Object.assign(blank(), s && typeof s === "object" ? s : {});
    const b = blank();
    for (const k of Object.keys(b)) if (typeof mem[k] !== "object" || mem[k] === null) mem[k] = b[k];
    begin();
    return mem;
  }
  let t = null;
  function save() {
    clearTimeout(t);
    t = setTimeout(() => { t = null; write(); soon(1500); }, 150);
  }
  const fmt = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const today = () => fmt(new Date());
  function touch() { load().days[today()] = true; save(); }

  // Seconds of study from js/time.js, {"YYYY-MM-DD|area": seconds}. Each browser adds to its own entry of the day.
  function device() { let d = null; try { d = localStorage.getItem("lab-device"); if (!d) localStorage.setItem("lab-device", d = Math.random().toString(36).slice(2, 10)); } catch (e) { } return d || "x"; }
  function addTime(q) {
    load(); stamp(); if (absorb()) tell();   // another tab may have added to the same entry
    for (const [k, s] of Object.entries(q)) { const i = k.indexOf("|"), id = k.slice(0, i) + "|" + device(), a = k.slice(i + 1), e = mem.time[id] = mem.time[id] || { s: 0, a: {} }; e.s += s; e.a[a] = (e.a[a] || 0) + s; }
    save(); document.dispatchEvent(new Event("lab:time"));
  }

  // Leitner boxes: interval in days per box (box 0 = new). Used for flashcards ("<unit>#i"),
  // deep questions ("Q:<id>") and misconceptions ("M:<id>").
  const INTERVALS = [0, 1, 3, 7, 16, 35, 90];
  function schedule(key, box) {
    const s = load(); const c = s.cards[key] || { box: 0 };
    c.box = Math.max(0, Math.min(INTERVALS.length - 1, box));
    const d = new Date(); d.setDate(d.getDate() + INTERVALS[c.box]); c.due = fmt(d);
    c.seen = (c.seen || 0) + 1; s.cards[key] = c; touch(); save(); return c;
  }
  const boxOf = key => (load().cards[key] || {}).box || 0;
  function grade(key, ok) { return schedule(key, ok ? boxOf(key) + 1 : 1); }
  // rating: 0 missed, 1 partial, 2 solid
  function gradeQ(key, rating) { const b = boxOf(key); return schedule(key, rating === 2 ? b + 1 : rating === 1 ? Math.max(1, Math.min(b, 2)) : 1); }
  const isDue = key => { const c = load().cards[key]; return !c || c.due <= today(); };
  const isScheduledDue = key => { const c = load().cards[key]; return !!c && c.due <= today(); };
  const mastered = key => boxOf(key) >= 4;

  function streak() {
    const s = load(); let n = 0; const d = new Date();
    if (!s.days[today()]) d.setDate(d.getDate() - 1);
    while (s.days[fmt(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const uid = p => (p || "x") + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function exportJSON() { return JSON.stringify(load(), null, 2); }
  function importJSON(text) {
    const o = JSON.parse(text);
    if (!o || typeof o !== "object" || o.v !== 1) throw new Error("Not a Quant Study Lab backup (v1).");
    load(); for (const m of MAPS) if (o[m] && typeof o[m] === "object") for (const k of m === "pos" ? ["*"] : Object.keys(o[m])) if (k !== "__proto__" && !(m === "time" && own(mem.time, k) && mem.time[k].s >= ((o.time[k] || {}).s || 0))) put(m, k, valOf(o, m, k));   // entries that are not in the file stay
    save(); return true;
  }
  function reset() { load(); for (const m of MAPS) for (const k of keysOf(mem, m)) put(m, k, null); save(); }

  addEventListener("load", () => soon(100));
  addEventListener("online", () => soon(500));
  addEventListener("pagehide", () => { if (mem && t) { clearTimeout(t); t = null; write(); } });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") soon(200); else if (mem && t) { clearTimeout(t); t = null; write(); sync(); } });
  addEventListener("storage", e => { if (e.key === MKEY && mem) { stamp(); if (absorb()) tell(); } });
  setInterval(() => { if (document.visibilityState === "visible") sync(); }, 120000);

  window.Store = { load, save, touch, addTime, grade, gradeQ, schedule, isDue, isScheduledDue, mastered, boxOf, streak, today, uid, exportJSON, importJSON, reset, sync, syncInfo: () => Object.assign({ dirty: dirtyCount() }, last), INTERVALS };
})();
