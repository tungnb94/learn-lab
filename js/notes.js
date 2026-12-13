/* Notebook: a sheet of paper beside every lesson (and problem set) for pen, finger or mouse, plus typed notes.
   Saved on this device at once (IndexedDB) and shared with your other devices through the helper on your computer
   (tools/ask-server.mjs, same address and key as Ask Claude). Strokes are vectors in page units, so a page drawn on a
   tablet shows sharp on a phone or a monitor. Copies from several devices are merged: strokes are only added, erasing
   is a time-stamped mark, typed text keeps the newest version. */
(function () {
  "use strict";
  const W = 1000, H = 1414;                       // page size in units (A4 proportions)
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const now = () => Date.now();
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const DEV = (() => { let d = ls.get("lab-dev", ""); if (!/^[a-z0-9]{6}$/.test(d)) { d = Math.random().toString(36).slice(2, 8).padEnd(6, "0"); ls.set("lab-dev", d); } return d; })();
  let seq = 0; const newId = () => DEV + now().toString(36) + (seq++).toString(36);

  /* ---------- storage on this device ---------- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open("lab-notes", 1); r.onupgradeneeded = () => r.result.createObjectStore("notes", { keyPath: "id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  async function idb(mode, fn) { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction("notes", mode); const r = fn(tx.objectStore("notes")); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); }); }
  const getLocal = id => idb("readonly", s => s.get(id)).catch(() => null);
  const putLocal = n => idb("readwrite", s => s.put(n)).catch(() => null);
  const allLocal = () => idb("readonly", s => s.getAll()).catch(() => []);

  /* ---------- the note and how copies merge ---------- */
  const blank = (id, title, href) => ({ id, title, href, strokes: {}, del: {}, res: {}, text: { v: "", t: 0 }, pages: { n: 1, t: 0 }, paper: { v: "lined", t: 0 }, updated: 0, rev: 0, dirty: false, lv: 0 });
  function merge(a, b) {
    const m = Object.assign({}, a, { strokes: Object.assign({}, a.strokes), del: Object.assign({}, a.del), res: Object.assign({}, a.res) });
    if (b.title && !a.title) m.title = b.title; if (b.href && !a.href) m.href = b.href;
    for (const k in b.strokes) if (!m.strokes[k]) m.strokes[k] = b.strokes[k];
    for (const f of ["del", "res"]) for (const k in b[f] || {}) m[f][k] = Math.max(m[f][k] || 0, b[f][k]);
    if ((b.text || {}).t > m.text.t) m.text = b.text;
    if ((b.pages || {}).n > m.pages.n) m.pages = b.pages;
    if ((b.paper || {}).t > m.paper.t) m.paper = b.paper;
    m.updated = Math.max(a.updated || 0, b.updated || 0);
    return m;
  }
  const shown = (n, k) => !((n.del[k] || 0) > (n.res[k] || 0));
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  const sig = n => [Object.keys(n.strokes).length, sum(n.del), sum(n.res), n.text.t, n.pages.n, n.paper.t].join();
  const wire = n => ({ id: n.id, title: n.title, href: n.href, strokes: n.strokes, del: n.del, res: n.res, text: n.text, pages: n.pages, paper: n.paper, updated: n.updated });

  /* ---------- sync through the helper ---------- */
  const helper = () => (window.LAB_HELPER && window.LAB_HELPER()) || { url: "http://127.0.0.1:8787", key: "" };
  async function api(path, opt) {
    opt = opt || {}; const h = helper(), headers = Object.assign({}, opt.headers); if (h.key) headers["x-lab-key"] = h.key;
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), opt.timeout || 8000);
    try {
      const r = await fetch(h.url + path, { method: opt.method || "GET", headers, body: opt.body, signal: ctl.signal, cache: "no-store" });
      if (r.status === 401) { const e = new Error("key"); e.auth = true; throw e; }
      return r;
    } finally { clearTimeout(tm); }
  }
  async function pushNote(n) {
    const r = await api(`/api/notes/${n.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(wire(n)), timeout: 30000 });
    if (!r.ok) throw new Error("save " + r.status); return r.json();
  }
  async function pullNote(id, rev) {
    const r = await api(`/api/notes/${id}?rev=${rev || 0}`);
    if (r.status === 204 || r.status === 404) return null; if (!r.ok) throw new Error("load " + r.status); return r.json();
  }
  // Notes changed on this device while the helper was off are sent once it can be reached again.
  let flushing = false;
  async function flushOthers() {
    if (flushing) return; flushing = true;
    try { for (const n of await allLocal()) if (n.dirty && (!cur || n.id !== cur.id)) { const lv = n.lv, r = await pushNote(n); const m = merge(n, r.note); m.rev = r.rev; if (m.lv === lv) m.dirty = false; await putLocal(m); } } catch (e) { } finally { flushing = false; }
  }

  /* ---------- notebook state ---------- */
  const TOOLS = { pen: [2.2, 3.6, 6], hl: [16, 24, 34], er: [10, 18, 30] };
  const COLORS = ["#1d2433", "#1f4fbf", "#c0392b", "#1e7a46", "#e0b400"];
  const st = Object.assign({ tool: "pen", color: 0, size: 1, finger: !matchMedia("(any-pointer: fine)").matches, full: innerWidth < 600, tab: "draw" }, ls.get("lab-nb", {}));
  const saveSt = () => ls.set("lab-nb", st);
  let cur = null, pages = [], undo = [], redo = [], live = null, busy = false, pollT = null, saveT = null, pushT = null, sawPen = ls.get("lab-nb-pen", false);
  const isOpen = () => document.body.classList.contains("nb-open");

  function change() {
    cur.lv = (cur.lv || 0) + 1; cur.dirty = true; cur.updated = now();
    clearTimeout(saveT); saveT = setTimeout(() => putLocal(cur), 300);
    clearTimeout(pushT); pushT = setTimeout(syncNow, 1200);
    status(navigator.onLine === false ? "local" : "pending");
  }
  async function syncNow() {
    if (!cur || busy) return; busy = true; const id = cur.id;
    try {
      if (cur.dirty) {
        status("syncing"); const lv = cur.lv, r = await pushNote(cur); if (!cur || cur.id !== id) return;
        const before = sig(cur); cur = merge(cur, r.note); cur.rev = r.rev; if (cur.lv === lv) cur.dirty = false;
        if (sig(cur) !== before) refresh();
      } else {
        const r = await pullNote(id, cur.rev); if (!cur || cur.id !== id) return;
        if (r) { const before = sig(cur); cur = merge(cur, r.note); cur.rev = r.rev; if (sig(cur) !== before) refresh(); }
      }
      await putLocal(cur); status(cur.dirty ? "pending" : "synced"); flushOthers();
    } catch (e) { status(e.auth ? "auth" : "local"); } finally { busy = false; }
  }
  function status(s) {
    const el = $("#nbSync"); if (!el) return;
    const T = { synced: ["Synced", "Saved on this device and on your computer."], syncing: ["Syncing…", ""], pending: ["Saving…", ""],
      local: ["On this device", "Saved on this device. It will sync with your other devices when the helper on your computer can be reached (start ask-claude.cmd; on a phone, turn Tailscale on)."],
      auth: ["Key needed", "The helper refused the key: in Ask Claude › Helper address, paste the address printed in the helper window."] }[s] || ["", ""];
    el.textContent = T[0]; el.title = T[1]; el.dataset.s = s;
  }

  /* ---------- drawing ---------- */
  function paperBg(g, k, style) {
    g.fillStyle = "#fffdf8"; g.fillRect(0, 0, W * k, H * k);
    g.save();
    if (style === "lined") { g.strokeStyle = "#c9d3e6"; g.lineWidth = Math.max(1, k); for (let y = 110; y < H - 40; y += 36) { g.beginPath(); g.moveTo(0, y * k); g.lineTo(W * k, y * k); g.stroke(); } g.strokeStyle = "#ecb8b8"; g.beginPath(); g.moveTo(90 * k, 0); g.lineTo(90 * k, H * k); g.stroke(); }
    else if (style === "grid") { g.strokeStyle = "#dfe5ef"; g.lineWidth = Math.max(1, k * 0.8); for (let x = 25; x < W; x += 25) { g.beginPath(); g.moveTo(x * k, 0); g.lineTo(x * k, H * k); g.stroke(); } for (let y = 25; y < H; y += 25) { g.beginPath(); g.moveTo(0, y * k); g.lineTo(W * k, y * k); g.stroke(); } }
    else if (style === "dots") { g.fillStyle = "#b9c2d0"; for (let x = 25; x < W; x += 25) for (let y = 25; y < H; y += 25) { g.beginPath(); g.arc(x * k, y * k, Math.max(1, 1.3 * k), 0, 7); g.fill(); } }
    g.restore();
  }
  function drawStroke(g, s, k) {
    const p = s.pts, n = p.length / 3; if (!n) return;
    const hl = s.tool === "hl", X = i => p[3 * i] / 10 * k, Y = i => p[3 * i + 1] / 10 * k;
    const Wd = i => hl ? s.w * k : Math.max(0.6, s.w * k * (0.35 + 0.95 * p[3 * i + 2] / 100));
    g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = s.c; g.fillStyle = s.c;
    if (hl) { g.globalAlpha = 0.35; g.globalCompositeOperation = "multiply"; }
    if (n === 1) { g.beginPath(); g.arc(X(0), Y(0), Wd(0) / 2, 0, 7); g.fill(); g.restore(); return; }
    if (hl) {
      g.lineWidth = s.w * k; g.beginPath(); g.moveTo(X(0), Y(0));
      for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
      g.lineTo(X(n - 1), Y(n - 1)); g.stroke(); g.restore(); return;
    }
    let px = X(0), py = Y(0);
    for (let i = 1; i < n; i++) {
      const mx = i < n - 1 ? (X(i) + X(i + 1)) / 2 : X(i), my = i < n - 1 ? (Y(i) + Y(i + 1)) / 2 : Y(i);
      g.lineWidth = (Wd(i - 1) + Wd(i)) / 2; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(X(i), Y(i), mx, my); g.stroke(); px = mx; py = my;
    }
    g.restore();
  }
  const pageStrokes = (n, pg) => Object.values(n.strokes).filter(s => s.pg === pg && shown(n, s.id)).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
  function paintPage(P) {
    const k = P.cv.width / W, g = P.cache.getContext("2d");
    paperBg(g, k, cur.paper.v); pageStrokes(cur, P.pg).forEach(s => drawStroke(g, s, k)); blit(P);
  }
  function blit(P) { const g = P.cv.getContext("2d"); g.drawImage(P.cache, 0, 0); if (live && live.pg === P.pg && live.s) drawStroke(g, live.s, P.cv.width / W); }

  function layout() {
    const box = $("#nbPages"); if (!box || !cur) return;
    const w = Math.max(200, Math.floor($("#nbScroll").clientWidth - 24)), dpr = Math.min(devicePixelRatio || 1, 2.5);
    if (pages.length !== cur.pages.n) {
      box.innerHTML = Array.from({ length: cur.pages.n }, (_, i) => `<div class="nb-page"><canvas aria-label="Page ${i + 1} of your notes"></canvas><span class="nb-pno">${i + 1}</span></div>`).join("");
      pages = [...box.querySelectorAll("canvas")].map((cv, pg) => { const P = { cv, pg, cache: document.createElement("canvas") }; bindPage(P); return P; });
    }
    pages.forEach(P => { const cw = Math.round(w * dpr), ch = Math.round(w * H / W * dpr); P.cv.style.width = w + "px"; P.cv.style.height = Math.round(w * H / W) + "px"; if (P.cv.width !== cw || P.cv.height !== ch) { P.cv.width = P.cache.width = cw; P.cv.height = P.cache.height = ch; } paintPage(P); });
  }
  function refresh() {
    if (live) { refresh.later = true; return; }
    layout(); const ta = $("#nbText"); if (ta && document.activeElement !== ta && ta.value !== cur.text.v) ta.value = cur.text.v;
    const ps = $("#nbPaper"); if (ps) ps.value = cur.paper.v; tools();
  }

  /* ---------- pen, finger and mouse input ---------- */
  function bindPage(P) {
    const cv = P.cv, touches = new Map();
    let scrollY = null;
    const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W * 10), Math.round((e.clientY - r.top) / r.height * H * 10), Math.round(100 * (e.pointerType === "pen" ? Math.max(0.05, e.pressure || 0.5) : 0.5))]; };
    const scrollBy = dy => { $("#nbScroll").scrollTop -= dy; };
    cv.addEventListener("pointerdown", e => {
      if (e.pointerType === "pen" && !sawPen) { sawPen = true; ls.set("lab-nb-pen", true); if (st.finger) { st.finger = false; saveSt(); tools(); toast("Pen detected: fingers now scroll the paper. Turn ☝ on to draw with a finger."); } }
      if (e.pointerType === "touch") {
        touches.set(e.pointerId, e.clientY);
        if (!st.finger || touches.size > 1) { if (live && live.touch) { live = null; blit(P); } scrollY = avg(touches); return; }
      }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { }
      const tool = (e.pointerType === "pen" && (e.buttons & 32)) ? "er" : st.tool;
      if (tool === "er") { live = { pg: P.pg, erase: [], id: e.pointerId }; eraseAt(P, pt(e)); return; }
      const c = tool === "hl" && st.color === 0 ? COLORS[4] : COLORS[st.color];
      live = { pg: P.pg, id: e.pointerId, touch: e.pointerType === "touch", s: { id: newId(), pg: P.pg, tool, c, w: TOOLS[tool][st.size], pts: pt(e), t: now() } };
      blit(P);
    });
    const avg = m => [...m.values()].reduce((a, b) => a + b, 0) / m.size;
    cv.addEventListener("pointermove", e => {
      if (e.pointerType === "touch" && touches.has(e.pointerId)) { touches.set(e.pointerId, e.clientY); if (scrollY != null) { const a = avg(touches); scrollBy(a - scrollY); scrollY = a; return; } }
      if (!live || live.id !== e.pointerId) return;
      e.preventDefault();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      if (live.erase) { (evs.length ? evs : [e]).forEach(ev => eraseAt(P, pt(ev))); return; }
      const p = live.s.pts;
      for (const ev of (evs.length ? evs : [e])) { const q = pt(ev), dx = q[0] - p[p.length - 3], dy = q[1] - p[p.length - 2]; if (dx * dx + dy * dy >= 9) p.push(q[0], q[1], q[2]); }
      if (!live.raf) live.raf = requestAnimationFrame(() => { if (live) { live.raf = 0; blit(P); } });
    });
    const end = e => {
      if (e.pointerType === "touch") { touches.delete(e.pointerId); scrollY = touches.size ? avg(touches) : null; }
      if (!live || live.id !== e.pointerId) return;
      const L = live; live = null;
      if (L.erase) { if (L.erase.length) { undo.push({ erase: L.erase }); redo = []; change(); } }
      else if (e.type === "pointerup") { cur.strokes[L.s.id] = L.s; drawStroke(P.cache.getContext("2d"), L.s, P.cv.width / W); undo.push({ add: L.s.id }); redo = []; change(); }
      blit(P); tools(); if (refresh.later) { refresh.later = false; refresh(); }
    };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  }
  function eraseAt(P, q) {
    const r = TOOLS.er[st.size] * 10, x = q[0], y = q[1]; let hit = false;
    for (const s of pageStrokes(cur, P.pg)) {
      const p = s.pts, rr = r + s.w * 5;
      for (let i = 0; i < p.length; i += 3) {
        const ax = p[i], ay = p[i + 1], bx = i + 3 < p.length ? p[i + 3] : ax, by = i + 3 < p.length ? p[i + 4] : ay;
        const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)) : 0;
        const ex = ax + t * dx - x, ey = ay + t * dy - y;
        if (ex * ex + ey * ey <= rr * rr) { cur.del[s.id] = now(); live.erase.push(s.id); hit = true; break; }
      }
    }
    if (hit) paintPage(P);
  }
  function doUndo(back) {
    const a = (back ? undo : redo).pop(); if (!a) return; (back ? redo : undo).push(a);
    const t = now(), ids = a.add ? [a.add] : a.erase, hide = back ? !!a.add : !a.add;
    ids.forEach(id => { if (hide) cur.del[id] = t; else cur.res[id] = t; });
    change(); pages.forEach(paintPage); tools();
  }

  /* ---------- panel ---------- */
  function toast(msg) { const t = $("#nbToast"); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 4200); }
  function tools() {
    const T = $("#nbTools"); if (!T) return;
    T.querySelectorAll("[data-tool]").forEach(b => b.classList.toggle("on", b.dataset.tool === st.tool));
    T.querySelectorAll("[data-color]").forEach(b => b.classList.toggle("on", +b.dataset.color === st.color));
    T.querySelectorAll("[data-size]").forEach(b => b.classList.toggle("on", +b.dataset.size === st.size));
    $("#nbFinger").classList.toggle("on", st.finger); $("#nbFinger").setAttribute("aria-pressed", st.finger ? "true" : "false");
    $("#nbUndo").disabled = !undo.length; $("#nbRedo").disabled = !redo.length;
    $("#nb").classList.toggle("full", !!st.full);
    $("#nb").dataset.tab = st.tab; document.querySelectorAll("#nb [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === st.tab));
    $("#nbPages").style.cursor = st.tool === "er" ? "cell" : "crosshair";
  }
  function build() {
    document.body.insertAdjacentHTML("beforeend", `
      <button id="nbBtn" class="nb-fab" type="button" aria-controls="nb" aria-expanded="false">✎ Notes</button>
      <aside id="nb" class="nb" aria-label="Notes for this page" hidden>
        <header class="nb-h">
          <div class="nb-tt"><b>Notes</b><small id="nbFor"></small></div>
          <span id="nbSync" class="nb-sync"></span>
          <div class="nb-tabs" role="group" aria-label="Notes type"><button type="button" data-tab="draw">Draw</button><button type="button" data-tab="text">Text</button></div>
          <button class="icon-btn small" id="nbSize" type="button" title="Bigger or smaller" aria-label="Bigger or smaller">⇕</button>
          <button class="icon-btn small" id="nbClose" type="button" aria-label="Close notes">✕</button>
        </header>
        <div class="nb-tools" id="nbTools" role="toolbar" aria-label="Drawing tools">
          <button type="button" data-tool="pen" title="Pen">✎</button><button type="button" data-tool="hl" title="Highlighter">▌</button><button type="button" data-tool="er" title="Eraser (or the pen's eraser button)">⌫</button>
          <span class="nb-sep"></span>
          ${COLORS.map((c, i) => `<button type="button" class="nb-col" data-color="${i}" style="--c:${c}" title="Colour ${i + 1}" aria-label="Colour ${i + 1}"></button>`).join("")}
          <span class="nb-sep"></span>
          ${[0, 1, 2].map(i => `<button type="button" class="nb-sz" data-size="${i}" title="${["Fine", "Medium", "Thick"][i]}" aria-label="${["Fine", "Medium", "Thick"][i]}"><i style="--d:${[4, 7, 11][i]}px"></i></button>`).join("")}
          <span class="nb-sep"></span>
          <button type="button" id="nbUndo" title="Undo (Ctrl+Z)" aria-label="Undo">↶</button><button type="button" id="nbRedo" title="Redo (Ctrl+Y)" aria-label="Redo">↷</button>
          <button type="button" id="nbFinger" title="Draw with a finger (off: fingers scroll, only the pen draws)" aria-label="Draw with a finger">☝</button>
          <select id="nbPaper" aria-label="Paper"><option value="lined">Lined</option><option value="grid">Grid</option><option value="dots">Dots</option><option value="blank">Blank</option></select>
          <button type="button" id="nbAdd" title="Add a page">+ Page</button>
          <button type="button" id="nbClear" title="Clear the last page">Clear page</button>
          <button type="button" id="nbPng" title="Download as an image">⤓ PNG</button>
        </div>
        <div class="nb-scroll" id="nbScroll"><div id="nbPages"></div></div>
        <div class="nb-text"><textarea id="nbText" placeholder="Typed notes for this page. Saved as you type and shared with your other devices."></textarea></div>
        <p class="nb-toast" id="nbToast" role="status" hidden></p>
      </aside>`);
    $("#nbBtn").addEventListener("click", () => open(true));
    $("#nbClose").addEventListener("click", () => open(false));
    $("#nbSize").addEventListener("click", () => { st.full = !st.full; saveSt(); tools(); setTimeout(layout, 60); });
    document.querySelectorAll("#nb [data-tab]").forEach(b => b.addEventListener("click", () => { st.tab = b.dataset.tab; saveSt(); tools(); if (st.tab === "draw") setTimeout(layout, 30); else $("#nbText").focus(); }));
    const T = $("#nbTools");
    T.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tool) st.tool = b.dataset.tool;
      else if (b.dataset.color) { st.color = +b.dataset.color; if (st.tool === "er") st.tool = "pen"; }
      else if (b.dataset.size) st.size = +b.dataset.size;
      else if (b.id === "nbUndo") return doUndo(true);
      else if (b.id === "nbRedo") return doUndo(false);
      else if (b.id === "nbFinger") { st.finger = !st.finger; toast(st.finger ? "One finger draws; two fingers scroll." : "Fingers scroll; the pen or mouse draws."); }
      else if (b.id === "nbAdd") { cur.pages = { n: cur.pages.n + 1, t: now() }; change(); layout(); const sc = $("#nbScroll"); sc.scrollTop = sc.scrollHeight; }
      else if (b.id === "nbClear") { const pg = lastVisiblePage(), ids = pageStrokes(cur, pg).map(s => s.id); if (ids.length && confirm(`Clear page ${pg + 1}? You can undo this.`)) { const t = now(); ids.forEach(id => { cur.del[id] = t; }); undo.push({ erase: ids }); redo = []; change(); paintPage(pages[pg]); } }
      else if (b.id === "nbPng") return png();
      saveSt(); tools();
    });
    $("#nbPaper").addEventListener("change", e => { cur.paper = { v: e.target.value, t: now() }; change(); pages.forEach(paintPage); });
    $("#nbText").addEventListener("input", e => { cur.text = { v: e.target.value, t: now() }; change(); });
    $("#nbText").addEventListener("blur", () => { if (cur && $("#nbText").value !== cur.text.v) $("#nbText").value = cur.text.v; });
    $("#nbText").addEventListener("keydown", e => e.stopPropagation());
    document.addEventListener("keydown", e => {
      if (!isOpen() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z", y = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y";
      if (z || y) { e.preventDefault(); e.stopPropagation(); doUndo(z && !e.shiftKey); }
    }, true);
    let rt = null; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (isOpen() && st.tab === "draw") layout(); }, 120); }).observe($("#nbScroll"));
    document.addEventListener("lab:route", follow);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && cur) { putLocal(cur); if (cur.dirty) syncNow(); } else if (isOpen()) syncNow(); });
    addEventListener("online", () => { syncNow(); flushOthers(); });
    tools(); follow();
  }
  function lastVisiblePage() { const sc = $("#nbScroll"), mid = sc.scrollTop + sc.clientHeight / 2; let best = 0; pages.forEach((P, i) => { if (P.cv.parentElement.offsetTop <= mid) best = i; }); return best; }
  async function png() {
    const k = 1.6, c = document.createElement("canvas"); c.width = W * k; c.height = H * k * cur.pages.n; const g = c.getContext("2d");
    for (let pg = 0; pg < cur.pages.n; pg++) { g.save(); g.translate(0, pg * H * k); paperBg(g, k, cur.paper.v); pageStrokes(cur, pg).forEach(s => drawStroke(g, s, k)); g.restore(); }
    c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `notes-${cur.id}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  }

  // Which page of notes belongs to what is open now (one per lesson, one per problem set, question list, …).
  const target = () => { const c = window.LAB_CTX && window.LAB_CTX(); return c && c.noteId ? c : null; };
  async function load(c) {
    if (cur && cur.dirty) { putLocal(cur); const prev = cur; pushNote(prev).then(r => { const m = merge(prev, r.note); m.rev = r.rev; m.dirty = false; return putLocal(m); }).catch(() => { }); }
    undo = []; redo = []; live = null; pages = []; $("#nbPages").innerHTML = "";
    let n = await getLocal(c.noteId); n = n ? Object.assign(blank(c.noteId), n) : blank(c.noteId, c.noteTitle, c.href);
    n.title = c.noteTitle || n.title; n.href = c.href || n.href; cur = n;
    $("#nbFor").textContent = c.item || ""; $("#nbText").value = cur.text.v; $("#nbPaper").value = cur.paper.v;
    status(cur.dirty ? "pending" : "local"); if (st.tab === "draw") layout(); tools(); syncNow();
  }
  function follow() {
    const c = target(); document.body.classList.toggle("nb-ok", !!c);
    if (!c) { if (isOpen()) close(true); return; }
    if (isOpen() && (!cur || cur.id !== c.noteId)) load(c);
    else if (!isOpen() && ls.get("lab-nb-open", false)) open(true, true);
  }
  function open(on, auto) {
    const c = target(); if (on && !c) return;
    $("#nb").hidden = !on; document.body.classList.toggle("nb-open", on); $("#nbBtn").setAttribute("aria-expanded", on ? "true" : "false");
    if (!auto) ls.set("lab-nb-open", on);
    clearInterval(pollT);
    if (on) { if (!cur || cur.id !== c.noteId) load(c); else { layout(); syncNow(); } pollT = setInterval(() => { if (document.visibilityState === "visible") syncNow(); }, 4000); }
    else close();
  }
  function close(keepPref) { $("#nb").hidden = true; document.body.classList.remove("nb-open"); clearInterval(pollT); if (cur) { putLocal(cur); if (cur.dirty) syncNow(); } if (!keepPref) ls.set("lab-nb-open", false); }

  /* ---------- #/notes: every page of notes ---------- */
  async function view(main) {
    main.innerHTML = `<nav class="crumbs"><a href="#/">Home</a><span>›</span><span>Notes</span></nav>
      <header class="item-h"><p class="eyebrow">Notebook</p><h1>My notes</h1>
      <p class="lede">Handwritten and typed notes from your lessons and problem sets. Open one to continue it beside its lesson. They sync between your devices through the helper on your computer (same address as Ask Claude).</p></header>
      <div class="row"><button class="btn small" id="nvExport" type="button">Download all notes (JSON)</button><label class="btn small">Import notes<input id="nvImport" type="file" accept="application/json" hidden></label><span class="meta" id="nvState"></span></div>
      <div id="nvList"><p class="meta">Loading…</p></div>`;
    const local = await allLocal(), byId = {}; local.forEach(n => { byId[n.id] = n; });
    let remote = null;
    try { const r = await api("/api/notes"); if (r.ok) remote = await r.json(); } catch (e) { }
    $("#nvState").textContent = remote ? "Connected to the helper on your computer." : "Helper not reachable: showing notes saved on this device.";
    if (remote) for (const id in remote) if (!byId[id] || (byId[id].rev || 0) < remote[id].rev) {
      try { const r = await pullNote(id, (byId[id] || {}).rev); if (r) { const m = merge(byId[id] || blank(id), r.note); m.rev = r.rev; await putLocal(m); byId[id] = m; } } catch (e) { }
    }
    flushOthers();
    const list = Object.values(byId).filter(n => Object.keys(n.strokes).some(k => shown(n, k)) || n.text.v.trim()).sort((a, b) => b.updated - a.updated);
    $("#nvList").innerHTML = list.length ? list.map(n => {
      const strokes = Object.keys(n.strokes).filter(k => shown(n, k)).length;
      return `<a class="card nv-item" href="${esc(n.href || "#/")}" data-open="1"><h3>${esc(n.title || n.id)}</h3>
        <p class="meta">${strokes} stroke${strokes === 1 ? "" : "s"} on ${n.pages.n} page${n.pages.n > 1 ? "s" : ""}${n.text.v.trim() ? " · typed notes" : ""} · ${n.updated ? new Date(n.updated).toLocaleString() : ""}${n.dirty ? " · not synced yet" : ""}</p>
        ${n.text.v.trim() ? `<p class="nv-text">${esc(n.text.v.trim().slice(0, 240))}${n.text.v.length > 240 ? "…" : ""}</p>` : ""}</a>`;
    }).join("") : `<div class="done-box"><h3>No notes yet</h3><p>Open a lesson and press <b>✎ Notes</b>.</p></div>`;
    $("#nvList").addEventListener("click", e => { if (e.target.closest("[data-open]")) ls.set("lab-nb-open", true); });
    $("#nvExport").addEventListener("click", async () => { const all = (await allLocal()).map(wire); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "quant-study-lab-notes", v: 1, notes: all })], { type: "application/json" })); a.download = "study-lab-notes.json"; a.click(); });
    $("#nvImport").addEventListener("change", async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const j = JSON.parse(await f.text()); let k = 0; for (const n of (j.notes || [])) { if (!n || !/^[a-z0-9][a-z0-9-]{0,119}$/.test(n.id || "")) continue; const old = await getLocal(n.id), m = merge(old || blank(n.id), Object.assign(blank(n.id), n)); m.dirty = true; m.lv = (m.lv || 0) + 1; await putLocal(m); k++; } alert(`Imported ${k} note page(s).`); view(main); }
      catch (x) { alert("That file is not a notes export."); }
    });
  }

  window.LAB_NOTES = { view };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
  setTimeout(flushOthers, 4000);
})();
