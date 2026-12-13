// Private learner log for "Cân thăng bằng": what the child did, kept on this tablet (IndexedDB, localStorage if that fails)
// and copied only to the parent's own computer through the local helper (tools/ask-server.mjs). Nothing goes anywhere else.
// Schema: kids/LOGGING.md. Hot path = an array push; the buffer is written every few seconds and when the page is hidden.
export const SCHEMA = 1;
const DB = "kids-log", STORE = "events", CAP = 50000, LS_CAP = 5000;
const LS_EV = "kids-log-ev", LS_BUF = "kids-log-buf", LS_SYNC = "kids-log-sync", LS_HELPER = "kids-log-helper", LAB_HELPER = "lab-ask-helper", LS_TRIM = "kids-log-trimmed";
export const DEFAULT_HELPER = "http://127.0.0.1:8787";
const FLUSH_MS = 4000, SYNC_MS = 2 * 60 * 1000, BATCH = 1500, BATCH_BYTES = 1.5 * 1024 * 1024;

const rid = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 20); };
export const SID = rid();
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

let buf = [], timer = null, mode = null, dbp = null;
const t0 = Date.now();
let visSince = document.visibilityState === "visible" ? t0 : null, visMs = 0;

/* ---------------- storage: IndexedDB, else localStorage ---------------- */
function openDB() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    if (!("indexedDB" in self)) return rej(new Error("no indexedDB"));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { const s = r.result.createObjectStore(STORE, { keyPath: "id" }); s.createIndex("t", "t"); s.createIndex("s", "_s"); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error || new Error("indexedDB open failed"));
    r.onblocked = () => rej(new Error("indexedDB blocked"));
  }).then((db) => { mode = "idb"; return db; }, (e) => { mode = "ls"; throw e; });
  return dbp;
}
const done = (tx) => new Promise((res, rej) => { tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error("abort")); });
const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function backend() { try { await openDB(); } catch (e) { /* localStorage */ } return mode; }

async function writeEvents(evs) {
  if (!evs.length) return;
  if (await backend() === "idb") {
    const db = await openDB(), tx = db.transaction(STORE, "readwrite"), st = tx.objectStore(STORE);
    for (const e of evs) { const r = st.add({ ...e, _s: 0 }); r.onerror = (x) => { x.preventDefault(); x.stopPropagation(); }; }   // an id already stored (recovered buffer) is skipped
    await done(tx);
    await trim();
  } else {
    const all = lsGet(LS_EV, []), have = new Set(all.map((e) => e.id));
    for (const e of evs) if (!have.has(e.id)) all.push({ ...e, _s: 0 });
    if (all.length > LS_CAP) noteTrim(all.splice(0, all.length - LS_CAP));
    if (!lsSet(LS_EV, all)) { const cut = all.splice(0, Math.ceil(all.length / 5)); noteTrim(cut); lsSet(LS_EV, all); }
  }
}
function noteTrim(cut) {
  const tr = lsGet(LS_TRIM, { n: 0, unsynced: 0, t: 0 });
  tr.n += cut.length; tr.unsynced += cut.filter((e) => !e._s).length; tr.t = Date.now();
  lsSet(LS_TRIM, tr);
}
async function trim() {
  const db = await openDB();
  const n = await req(db.transaction(STORE).objectStore(STORE).count());
  if (n <= CAP) return;
  const tx = db.transaction(STORE, "readwrite"), cur = tx.objectStore(STORE).index("t").openCursor();
  let left = n - CAP; const cut = [];
  cur.onsuccess = () => { const c = cur.result; if (!c || left <= 0) return; cut.push(c.value); c.delete(); left--; c.continue(); };
  await done(tx);
  noteTrim(cut);
}
/** All stored events (oldest first), without the local sync flag unless keep = true. */
export async function allEvents(keep = false) {
  await flush();
  let all;
  if (await backend() === "idb") { const db = await openDB(); all = await req(db.transaction(STORE).objectStore(STORE).index("t").getAll()); }
  else all = lsGet(LS_EV, []).sort((a, b) => a.t - b.t);
  all = all.concat(buf.map((e) => ({ ...e, _s: 0 })));
  return keep ? all : all.map(({ _s, ...e }) => e);
}
async function pending(limit) {
  if (await backend() === "idb") { const db = await openDB(); return req(db.transaction(STORE).objectStore(STORE).index("s").getAll(0, limit)); }
  return lsGet(LS_EV, []).filter((e) => !e._s).slice(0, limit);
}
async function markSynced(ids, flag) {
  if (!ids.length) return;
  if (await backend() === "idb") {
    const db = await openDB(), tx = db.transaction(STORE, "readwrite"), st = tx.objectStore(STORE);
    for (const id of ids) { const g = st.get(id); g.onsuccess = () => { if (g.result) { g.result._s = flag; st.put(g.result); } }; }
    await done(tx);
  } else {
    const set = new Set(ids), all = lsGet(LS_EV, []);
    for (const e of all) if (set.has(e.id)) e._s = flag;
    lsSet(LS_EV, all);
  }
}
/** {total, pending, mode, trimmed} for the parent corner. */
export async function counts() {
  await flush();
  if (await backend() === "idb") {
    const db = await openDB(), st = db.transaction(STORE).objectStore(STORE);
    const [total, pend] = await Promise.all([req(st.count()), req(st.index("s").count(0))]);
    return { total, pending: pend, mode, trimmed: lsGet(LS_TRIM, null) };
  }
  const all = lsGet(LS_EV, []);
  return { total: all.length, pending: all.filter((e) => !e._s).length, mode, trimmed: lsGet(LS_TRIM, null) };
}

/* ---------------- logging ---------------- */
/** Append one event. Fields must be numbers, booleans, short strings, arrays or plain objects — never names or free text. */
export function log(ev, fields = {}, t = Date.now()) {
  buf.push({ id: rid(), v: SCHEMA, t, sid: SID, ev, ...fields });
  if (!timer) timer = setTimeout(flush, FLUSH_MS);
}
let flushing = null;
export async function flush() {
  clearTimeout(timer); timer = null;
  if (flushing) await flushing.catch(() => {});
  if (!buf.length) return;
  const evs = buf; buf = [];
  flushing = writeEvents(evs).then(() => { try { localStorage.removeItem(LS_BUF); } catch (e) { /* ignore */ } },
    (e) => { buf = evs.concat(buf); throw e; });
  try { await flushing; } catch (e) { /* kept in the buffer; retried at the next flush */ } finally { flushing = null; }
}
const stash = () => { if (buf.length) lsSet(LS_BUF, lsGet(LS_BUF, []).concat(buf)); };   // synchronous copy in case the page dies before IndexedDB finishes
const sessionMs = () => ({ on_ms: Date.now() - t0, vis_ms: visMs + (visSince ? Date.now() - visSince : 0) });

/** Start the session (info: object or function giving it): recover a stashed buffer, log session_start, hook visibility/pagehide, start background sync. */
export function start(info) {
  const old = lsGet(LS_BUF, []);
  if (old.length) buf = old.concat(buf);
  // logged a moment later (voices load late on Android) but stamped with the page start time
  setTimeout(() => log("session_start", typeof info === "function" ? info() : info, t0), 1500);
  addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (visSince) { visMs += Date.now() - visSince; visSince = null; }
      log("visibility_hidden", sessionMs()); stash(); flush().then(() => autoSync());
    } else { visSince = Date.now(); log("visibility_visible", sessionMs()); }
  });
  addEventListener("pagehide", () => { if (visSince) { visMs += Date.now() - visSince; visSince = null; } log("session_end", sessionMs()); stash(); flush(); });
  setTimeout(() => autoSync(), 8000);
  setInterval(() => autoSync(), SYNC_MS);
}

/* ---------------- sync to the parent's computer ---------------- */
/** Helper address: the kids game's own setting, else the Study Lab's (same browser), else this computer. */
export function helper() {
  let raw = "", src = "default";
  try { raw = localStorage.getItem(LS_HELPER) || ""; if (raw) src = "kids"; else { raw = localStorage.getItem(LAB_HELPER) || ""; if (raw) src = "lab"; } } catch (e) { /* ignore */ }
  const h = parseHelper(raw || DEFAULT_HELPER) || parseHelper(DEFAULT_HELPER);
  return { ...h, raw: raw || DEFAULT_HELPER, src };
}
export function parseHelper(v) {
  try { const u = new URL(String(v || "").trim()); if (!/^https?:$/.test(u.protocol)) return null; return { url: u.origin, key: u.searchParams.get("key") || "" }; } catch (e) { return null; }
}
/** Save the parent's address (with ?key=...). Empty = forget it. Returns false if it is not a web address. */
export function setHelper(v) {
  v = String(v || "").trim();
  if (!v) { try { localStorage.removeItem(LS_HELPER); } catch (e) { /* ignore */ } return true; }
  if (!parseHelper(v)) return false;
  try { localStorage.setItem(LS_HELPER, v); } catch (e) { return false; }
  return true;
}
export const syncInfo = () => lsGet(LS_SYNC, { ok_t: 0, try_t: 0, err: "", sent: 0 });
// Only sync on its own when a helper address was set on purpose (here or in the Study Lab): an unasked request to this
// device's local network can make the browser show a permission prompt to the child.
const autoOn = () => helper().src !== "default" || !!syncInfo().ok_t;
let backoff = 0, nextTry = 0, syncing = null;
async function autoSync() { if (!autoOn() || Date.now() < nextTry) return; try { await sync(); } catch (e) { /* recorded */ } }

const errText = (e, status) => status === 401 ? "Sai hoặc thiếu mã khóa (key) trong địa chỉ helper."
  : status === 403 ? "Helper từ chối trang này (origin)."
  : status === 404 ? "Helper chưa có chức năng nhận dữ liệu: hãy khởi động lại helper (bản mới)."
  : status === 413 ? "Gói dữ liệu quá lớn."
  : status ? "Helper báo lỗi " + status + "."
  : "Không kết nối được helper (máy tính tắt, helper chưa chạy, hoặc sai địa chỉ).";
/** Send every unsent event to the helper, in batches. Acknowledged ids are marked and never sent again. */
export function sync() {
  if (syncing) return syncing;
  syncing = (async () => {
    await flush();
    const h = helper(), info = syncInfo();
    info.try_t = Date.now();
    let sent = 0;
    try {
      for (let round = 0; round < 100; round++) {
        let evs = await pending(BATCH);
        if (!evs.length) break;
        let body = JSON.stringify(evs.map(({ _s, ...e }) => e));
        while (body.length > BATCH_BYTES && evs.length > 1) { evs = evs.slice(0, Math.ceil(evs.length / 2)); body = JSON.stringify(evs.map(({ _s, ...e }) => e)); }
        let r;
        try { r = await fetch(h.url + "/api/kids/events", { method: "POST", headers: { "Content-Type": "application/json", ...(h.key ? { "x-lab-key": h.key } : {}) }, body, cache: "no-store" }); }
        catch (e) { throw Object.assign(new Error(errText(e, 0)), { vi: true }); }
        if (!r.ok) throw Object.assign(new Error(errText(null, r.status)), { vi: true });
        const j = await r.json();
        await markSynced(j.accepted || [], 1);
        await markSynced((j.rejected || []).map((x) => x.id).filter(Boolean), 2);   // the helper refused these for good: do not resend
        sent += (j.accepted || []).length;
        if (!(j.accepted || []).length && !(j.rejected || []).length) throw Object.assign(new Error("Helper không xác nhận dữ liệu."), { vi: true });
      }
      Object.assign(info, { ok_t: Date.now(), err: "", sent: (info.sent || 0) + sent });
      backoff = 0; nextTry = 0;
    } catch (e) {
      info.err = e.vi ? e.message : "Lỗi: " + String(e.message || e).slice(0, 120);
      backoff = Math.min(30 * 60 * 1000, backoff ? backoff * 2 : SYNC_MS); nextTry = Date.now() + backoff;
      lsSet(LS_SYNC, info);
      throw e;
    } finally { syncing = null; }
    lsSet(LS_SYNC, info);
    return sent;
  })();
  return syncing;
}
/** Helper status: {count, last_t} of what the parent's computer already has. */
export async function helperStatus() {
  const h = helper();
  const r = await fetch(h.url + "/api/kids/status", { headers: h.key ? { "x-lab-key": h.key } : {}, cache: "no-store" });
  if (!r.ok) throw new Error(errText(null, r.status));
  return r.json();
}

/** Download every stored event as can-thang-bang-<date>.json. */
export async function exportFile() {
  const events = await allEvents();
  const d = new Date(), pad = (n) => String(n).padStart(2, "0");
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const blob = new Blob([JSON.stringify({ app: "can-thang-bang", schema: SCHEMA, exported_t: Date.now(), events })], { type: "application/json" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `can-thang-bang-${date}.json` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return events.length;
}
