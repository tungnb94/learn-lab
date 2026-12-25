/* Notebook: a sheet of paper beside every lesson (and problem set) for pen, finger or mouse, plus typed notes.
   Saved on this device at once (IndexedDB) and shared with your other devices through the helper on your computer
   (tools/ask-server.mjs, same address and key as Ask Claude). Strokes are vectors in page units, so a page drawn on a
   tablet shows sharp on a phone or a monitor. Copies from several devices are merged: strokes are only added, erasing
   is a time-stamped mark, typed text keeps the newest version. */
(function () {
  "use strict";
  const W = 1000, H = 1414, NB_VERSION = "zoom-1";   // shown once per new version, so you can tell the app has updated                       // page size in units (A4 proportions)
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
  const st = Object.assign({ zoom: 1, tool: "pen", color: 0, size: 1, finger: !matchMedia("(any-pointer: fine)").matches, full: innerWidth < 600, tab: "draw" }, ls.get("lab-nb", {}));
  const saveSt = () => ls.set("lab-nb", st);
  let cur = null, undo = [], redo = [], live = null, busy = false, pollT = null, saveT = null, pushT = null, sawPen = ls.get("lab-nb-pen", false);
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

  /* ---------- drawing ----------
     One canvas the size of the visible area draws whatever part of the pages is in view, at the current zoom, straight
     from the vector strokes. So zooming stays sharp and memory stays small at any zoom; a spacer element underneath
     gives the panel its scroll size and native scrollbars. Layout is in page units: pages are W x H, PAD around, GAP between. */
  const PAD = 24, GAP = 24, ZMIN = 0.4, ZMAX = 5;
  const paths = new WeakMap();   // stroke -> Path2D in page units (built once)
  const sc = () => $("#nbScroll");
  const view = () => $("#nbView");
  let base = null, baseOk = false, rq = 0, bgColor = "#efece4";
  const fitK = () => Math.max(120, sc().clientWidth - 2 * 12) / (W + 2 * PAD);
  const scale = () => fitK() * st.zoom;
  const contentW = () => (W + 2 * PAD) * scale();
  const offX = () => Math.max(0, (sc().clientWidth - contentW()) / 2);
  const pageTop = pg => PAD + pg * (H + GAP);

  function paperBg(g, k, style) {
    const lw = 1 / k;   // one screen pixel, whatever the zoom
    g.fillStyle = "#fffdf8"; g.fillRect(0, 0, W, H);
    g.save(); g.lineWidth = lw;
    if (style === "lined") { g.strokeStyle = "#c9d3e6"; g.beginPath(); for (let y = 110; y < H - 40; y += 36) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke(); g.strokeStyle = "#ecb8b8"; g.beginPath(); g.moveTo(90, 0); g.lineTo(90, H); g.stroke(); }
    else if (style === "grid") { g.strokeStyle = "#dfe5ef"; g.beginPath(); for (let x = 25; x < W; x += 25) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 25; y < H; y += 25) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke(); }
    else if (style === "dots") { g.fillStyle = "#b9c2d0"; const r = Math.max(1.3, 1.2 * lw); g.beginPath(); for (let x = 25; x < W; x += 25) for (let y = 25; y < H; y += 25) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill(); }
    g.restore();
  }
  // A pen stroke is filled as an outline whose width follows the pen pressure; a highlighter stroke is a wide line.
  function strokePath(s) {
    let P = paths.get(s); if (P && !s.growing) return P;
    const p = s.pts, n = p.length / 3, X = i => p[3 * i] / 10, Y = i => p[3 * i + 1] / 10;
    P = new Path2D();
    if (s.tool === "hl") { P.moveTo(X(0), Y(0)); for (let i = 1; i < n - 1; i++) P.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2); P.lineTo(X(n - 1) + (n === 1 ? 0.01 : 0), Y(n - 1)); }
    else {
      const R = i => Math.max(0.35, s.w * (0.35 + 0.95 * p[3 * i + 2] / 100)) / 2;
      if (n === 1) P.arc(X(0), Y(0), R(0), 0, 7);
      else {
        const L = [], Rt = [], A = [];
        for (let i = 0; i < n; i++) {
          const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let tx = X(b) - X(a), ty = Y(b) - Y(a); const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
          const nx = -ty, ny = tx, r = R(i); L.push([X(i) + nx * r, Y(i) + ny * r]); Rt.push([X(i) - nx * r, Y(i) - ny * r]); A.push(Math.atan2(ny, nx));
        }
        const side = (Q, rev) => { const q = rev ? Q.slice().reverse() : Q; for (let i = 1; i < q.length - 1; i++) P.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); P.lineTo(q[q.length - 1][0], q[q.length - 1][1]); };
        P.moveTo(L[0][0], L[0][1]); side(L, false);
        P.arc(X(n - 1), Y(n - 1), R(n - 1), A[n - 1], A[n - 1] - Math.PI, true);
        side(Rt, true);
        P.arc(X(0), Y(0), R(0), A[0] + Math.PI, A[0], true); P.closePath();
      }
    }
    if (!s.growing) paths.set(s, P); return P;
  }
  function drawStroke(g, s) {
    if (!s.pts.length) return;
    const P = strokePath(s); g.save();
    if (s.tool === "hl") { g.globalAlpha = 0.35; g.globalCompositeOperation = "multiply"; g.strokeStyle = s.c; g.lineWidth = s.w; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(P); }
    else { g.fillStyle = s.c; g.fill(P); }
    g.restore();
  }
  const pageStrokes = (n, pg) => Object.values(n.strokes).filter(s => s.pg === pg && shown(n, s.id)).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
  // paint the pages in view (and, unless onlyLive, the committed strokes) into g, whose pixels are d per CSS pixel
  function paintView(g, d, withLive) {
    const S = sc(), vw = S.clientWidth, vh = S.clientHeight, k = scale(), ox = offX(), sl = S.scrollLeft, stp = S.scrollTop;
    for (let pg = 0; pg < cur.pages.n; pg++) {
      const x0 = PAD * k + ox - sl, y0 = pageTop(pg) * k - stp;
      if (y0 > vh || y0 + H * k < 0 || x0 > vw || x0 + W * k < 0) continue;
      g.setTransform(d * k, 0, 0, d * k, d * x0, d * y0);
      if (!withLive) {
        g.save(); g.shadowColor = "rgba(10,14,24,.22)"; g.shadowBlur = 4 * d; g.fillStyle = "#fffdf8"; g.fillRect(0, 0, W, H); g.restore();
        g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); paperBg(g, k, cur.paper.v); pageStrokes(cur, pg).forEach(s => drawStroke(g, s));
        g.fillStyle = "#9aa2b4"; g.font = `${12 / k}px ui-monospace,monospace`; g.textAlign = "right"; g.fillText(String(pg + 1), W - 10 / k, H - 8 / k); g.restore();
      } else if (live && live.s && live.pg === pg) { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); drawStroke(g, live.s); g.restore(); }
    }
  }
  function render() {
    rq = 0; if (!cur || !isOpen()) return;
    const v = view(), g = v.getContext("2d"), d = v.width / Math.max(1, sc().clientWidth);
    if (!baseOk) {
      const b = base.getContext("2d"); b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = bgColor; b.fillRect(0, 0, base.width, base.height);
      paintView(b, d, false); baseOk = true;
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); paintView(g, d, true);
    $("#nbZoom").textContent = Math.round(st.zoom * 100) + "%";
  }
  const schedule = () => { if (!rq) rq = requestAnimationFrame(render); };
  const invalidate = () => { baseOk = false; schedule(); };
  // size the canvas to the visible area and the spacer to the zoomed pages
  function layout() {
    if (!cur || !sc()) return;
    const S = sc(), v = view(), vw = S.clientWidth, vh = S.clientHeight, dpr = Math.min(devicePixelRatio || 1, 3);
    if (!vw || !vh) return;
    const cw = Math.round(vw * dpr), ch = Math.round(vh * dpr);
    v.style.width = vw + "px"; v.style.height = vh + "px";
    if (v.width !== cw || v.height !== ch) { v.width = cw; v.height = ch; }
    if (!base) base = document.createElement("canvas");
    if (base.width !== cw || base.height !== ch) { base.width = cw; base.height = ch; }
    const k = scale(), sp = $("#nbSpace");
    sp.style.width = Math.max(vw, contentW()) + "px"; sp.style.height = ((cur.pages.n * H + (cur.pages.n - 1) * GAP + 2 * PAD) * k) + "px"; sp.style.marginTop = -vh + "px";
    bgColor = getComputedStyle(S).backgroundColor || bgColor;
    invalidate();
  }
  // zoom to z keeping the point under (cx, cy) (client coordinates) in place; also used while pinching to pan at once
  function zoomAt(z, cx, cy, anchor) {
    const S = sc(), r = S.getBoundingClientRect(), mx = cx - r.left, my = cy - r.top;
    const k = scale(), a = anchor || { ux: (S.scrollLeft + mx - offX()) / k, uy: (S.scrollTop + my) / k };
    st.zoom = Math.min(ZMAX, Math.max(ZMIN, z)); layout();
    const k2 = scale(); S.scrollLeft = a.ux * k2 + offX() - mx; S.scrollTop = a.uy * k2 - my;
    invalidate(); return a;
  }
  function zoomStep(f) { const r = sc().getBoundingClientRect(); zoomAt(st.zoom * f, r.left + r.width / 2, r.top + r.height / 2); saveSt(); }
  function refresh() {
    if (live) { refresh.later = true; return; }
    layout(); const ta = $("#nbText"); if (ta && document.activeElement !== ta && ta.value !== cur.text.v) ta.value = cur.text.v;
    const ps = $("#nbPaper"); if (ps) ps.value = cur.paper.v; tools();
  }

  /* ---------- pen, finger and mouse input ---------- */
  function bindView() {
    const v = view(), S = sc(), touches = new Map();
    let pinch = null, pan = null, holdTouch = false;
    const where = e => {   // page and page units under the pointer
      const r = v.getBoundingClientRect(), k = scale(), ux = (e.clientX - r.left + S.scrollLeft - offX()) / k - PAD, uyAll = (e.clientY - r.top + S.scrollTop) / k;
      const pg = Math.floor((uyAll - PAD + GAP / 2) / (H + GAP)), uy = uyAll - pageTop(pg);
      return { pg, x: ux, y: uy, pr: Math.round(100 * (e.pointerType === "pen" ? Math.max(0.05, e.pressure || 0.5) : 0.5)) };
    };
    const enc = q => [Math.round(q.x * 10), Math.round(q.y * 10), q.pr];
    const mid = () => { const a = [...touches.values()]; return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1 }; };
    v.addEventListener("pointerdown", e => {
      if (e.pointerType === "pen" && !sawPen) { sawPen = true; ls.set("lab-nb-pen", true); if (st.finger) { st.finger = false; saveSt(); tools(); toast("Pen detected: fingers now move and zoom the paper. Turn ☝ on to draw with a finger."); } }
      if (e.pointerType === "touch") {
        if (live && live.pen) return;                               // palm resting while the pen writes
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size >= 2) {                                     // two fingers: pinch to zoom, move to pan
          if (live && live.touch) { live = null; schedule(); }
          const m = mid(); pinch = { d0: m.d, z0: st.zoom, a: null }; pinch.a = zoomAt(st.zoom, m.x, m.y); pan = null; holdTouch = true; return;
        }
        if (!st.finger || holdTouch) { pan = { x: e.clientX, y: e.clientY }; return; }
      }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const q = where(e); if (q.pg < 0 || q.pg >= cur.pages.n || q.x < 0 || q.x > W || q.y < 0 || q.y > H) return;
      e.preventDefault(); try { v.setPointerCapture(e.pointerId); } catch (x) { }
      const tool = (e.pointerType === "pen" && (e.buttons & 32)) ? "er" : st.tool;
      if (tool === "er") { live = { pg: q.pg, erase: [], id: e.pointerId, pen: e.pointerType === "pen" }; eraseAt(q.pg, enc(q)); return; }
      const c = tool === "hl" && st.color === 0 ? COLORS[4] : COLORS[st.color];
      live = { pg: q.pg, id: e.pointerId, touch: e.pointerType === "touch", pen: e.pointerType === "pen", s: { id: newId(), pg: q.pg, tool, c, w: TOOLS[tool][st.size], pts: enc(q), t: now(), growing: true } };
      schedule();
    });
    v.addEventListener("pointermove", e => {
      if (e.pointerType === "touch" && touches.has(e.pointerId)) {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch && touches.size >= 2) { const m = mid(); zoomAt(pinch.z0 * m.d / pinch.d0, m.x, m.y, pinch.a); return; }
        if (pan) { S.scrollLeft -= e.clientX - pan.x; S.scrollTop -= e.clientY - pan.y; pan = { x: e.clientX, y: e.clientY }; return; }
      }
      if (!live || live.id !== e.pointerId) return;
      e.preventDefault();
      const evs = (e.getCoalescedEvents && e.getCoalescedEvents().length) ? e.getCoalescedEvents() : [e];
      if (live.erase) { evs.forEach(ev => eraseAt(live.pg, enc(where(ev)))); return; }
      const p = live.s.pts;
      for (const ev of evs) { const q = where(ev), x = Math.round((q.x + (q.pg - live.pg) * 0) * 10), y = Math.round((q.y + (q.pg - live.pg) * (H + GAP)) * 10), dx = x - p[p.length - 3], dy = y - p[p.length - 2]; if (dx * dx + dy * dy >= 9) p.push(x, y, q.pr); }
      schedule();
    });
    const end = e => {
      if (e.pointerType === "touch" && touches.has(e.pointerId)) {
        touches.delete(e.pointerId);
        if (touches.size < 2 && pinch) { pinch = null; saveSt(); }
        if (touches.size === 1 && holdTouch) { const t = [...touches.values()][0]; pan = { x: t.x, y: t.y }; }
        if (!touches.size) { pan = null; holdTouch = false; }
      }
      if (!live || live.id !== e.pointerId) return;
      const L = live; live = null;
      if (L.erase) { if (L.erase.length) { undo.push({ erase: L.erase }); redo = []; change(); } }
      else if (e.type === "pointerup") { delete L.s.growing; cur.strokes[L.s.id] = L.s; undo.push({ add: L.s.id }); redo = []; change(); }
      invalidate(); tools(); if (refresh.later) { refresh.later = false; refresh(); }
    };
    v.addEventListener("pointerup", end); v.addEventListener("pointercancel", end);
    // Ctrl + wheel, and the trackpad pinch (which browsers send as Ctrl + wheel), zoom around the pointer
    S.addEventListener("wheel", e => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); zoomAt(st.zoom * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0025)), e.clientX, e.clientY); clearTimeout(S.zt); S.zt = setTimeout(saveSt, 300); }, { passive: false });
    // Safari on a Mac trackpad sends gesture events instead
    let g0 = null;
    S.addEventListener("gesturestart", e => { e.preventDefault(); g0 = { z: st.zoom, a: zoomAt(st.zoom, e.clientX, e.clientY) }; });
    S.addEventListener("gesturechange", e => { e.preventDefault(); if (g0) zoomAt(g0.z * e.scale, e.clientX, e.clientY, g0.a); });
    S.addEventListener("gestureend", e => { e.preventDefault(); g0 = null; saveSt(); });
    S.addEventListener("scroll", invalidate, { passive: true });
  }
  function eraseAt(pg, q) {
    const r = TOOLS.er[st.size] * 10, x = q[0], y = q[1]; let hit = false;
    for (const s of pageStrokes(cur, pg)) {
      const p = s.pts, rr = r + s.w * 5;
      for (let i = 0; i < p.length; i += 3) {
        const ax = p[i], ay = p[i + 1], bx = i + 3 < p.length ? p[i + 3] : ax, by = i + 3 < p.length ? p[i + 4] : ay;
        const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)) : 0;
        const ex = ax + t * dx - x, ey = ay + t * dy - y;
        if (ex * ex + ey * ey <= rr * rr) { cur.del[s.id] = now(); live.erase.push(s.id); hit = true; break; }
      }
    }
    if (hit) invalidate();
  }
  function doUndo(back) {
    const a = (back ? undo : redo).pop(); if (!a) return; (back ? redo : undo).push(a);
    const t = now(), ids = a.add ? [a.add] : a.erase, hide = back ? !!a.add : !a.add;
    ids.forEach(id => { if (hide) cur.del[id] = t; else cur.res[id] = t; });
    change(); invalidate(); tools();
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
    $("#nbView").style.cursor = st.tool === "er" ? "cell" : "crosshair";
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
          <span class="nb-zoom"><button type="button" id="nbZout" title="Zoom out (or pinch, or Ctrl + scroll)" aria-label="Zoom out">−</button><button type="button" id="nbZoom" title="Fit the page width" aria-label="Zoom: fit the page width">100%</button><button type="button" id="nbZin" title="Zoom in (or pinch, or Ctrl + scroll)" aria-label="Zoom in">+</button></span>
          <button type="button" id="nbAdd" title="Add a page">+ Page</button>
          <button type="button" id="nbClear" title="Clear the last page">Clear page</button>
          <button type="button" id="nbPng" title="Download as an image">⤓ PNG</button>
        </div>
        <div class="nb-scroll" id="nbScroll"><canvas id="nbView" class="nb-view" aria-label="Your notes: pen, finger or mouse writes; two fingers or Ctrl + scroll zoom"></canvas><div id="nbSpace"></div></div>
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
      else if (b.id === "nbAdd") { cur.pages = { n: cur.pages.n + 1, t: now() }; change(); layout(); const S = sc(); S.scrollTop = pageTop(cur.pages.n - 1) * scale(); }
      else if (b.id === "nbZin") return zoomStep(1.25);
      else if (b.id === "nbZout") return zoomStep(0.8);
      else if (b.id === "nbZoom") { const S = sc(), r = S.getBoundingClientRect(); zoomAt(1, r.left + r.width / 2, r.top + r.height / 2); S.scrollLeft = 0; saveSt(); return; }
      else if (b.id === "nbClear") { const pg = lastVisiblePage(), ids = pageStrokes(cur, pg).map(s => s.id); if (ids.length && confirm(`Clear page ${pg + 1}? You can undo this.`)) { const t = now(); ids.forEach(id => { cur.del[id] = t; }); undo.push({ erase: ids }); redo = []; change(); invalidate(); } }
      else if (b.id === "nbPng") return png();
      saveSt(); tools();
    });
    $("#nbPaper").addEventListener("change", e => { cur.paper = { v: e.target.value, t: now() }; change(); invalidate(); });
    $("#nbText").addEventListener("input", e => { cur.text = { v: e.target.value, t: now() }; change(); });
    $("#nbText").addEventListener("blur", () => { if (cur && $("#nbText").value !== cur.text.v) $("#nbText").value = cur.text.v; });
    $("#nbText").addEventListener("keydown", e => e.stopPropagation());
    document.addEventListener("keydown", e => {
      if (!isOpen() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z", y = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y";
      if (z || y) { e.preventDefault(); e.stopPropagation(); doUndo(z && !e.shiftKey); }
    }, true);
    let rt = null; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (isOpen() && st.tab === "draw") layout(); }, 120); }).observe($("#nbScroll"));
    document.addEventListener("lab:route", follow); document.addEventListener("lab:ctx", follow);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && cur) { putLocal(cur); if (cur.dirty) syncNow(); } else if (isOpen()) syncNow(); });
    addEventListener("online", () => { syncNow(); flushOthers(); });
    bindView(); const nbEl = document.getElementById("nb"); nbEl.addEventListener("gesturestart", e => e.preventDefault());
    nbEl.addEventListener("touchmove", e => { if (e.touches.length > 1 && e.target.closest(".nb-scroll")) e.preventDefault(); }, { passive: false });
    tools(); follow();
  }
  function lastVisiblePage() { const S = sc(), u = (S.scrollTop + S.clientHeight / 2) / scale(); return Math.max(0, Math.min(cur.pages.n - 1, Math.floor((u - PAD + GAP / 2) / (H + GAP)))); }
  async function png() {
    const k = 1.6, c = document.createElement("canvas"); c.width = W * k; c.height = H * k * cur.pages.n; const g = c.getContext("2d");
    for (let pg = 0; pg < cur.pages.n; pg++) { g.setTransform(k, 0, 0, k, 0, pg * H * k); paperBg(g, k, cur.paper.v); pageStrokes(cur, pg).forEach(s => drawStroke(g, s)); }
    c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `notes-${cur.id}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  }

  // Which page of notes belongs to what is open now (one per lesson, one per problem set, question list, …).
  const target = () => { const c = window.LAB_CTX && window.LAB_CTX(); return c && c.noteId ? c : null; };
  async function load(c) {
    if (cur && cur.dirty) { putLocal(cur); const prev = cur; pushNote(prev).then(r => { const m = merge(prev, r.note); m.rev = r.rev; m.dirty = false; return putLocal(m); }).catch(() => { }); }
    undo = []; redo = []; live = null;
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
    if (on && ls.get("lab-nb-ver", "") !== NB_VERSION) { ls.set("lab-nb-ver", NB_VERSION); setTimeout(() => toast("New: pinch with two fingers to zoom and move the paper (Ctrl + scroll on a computer)."), 600); }
    if (on) { if (!cur || cur.id !== c.noteId) load(c); else { layout(); syncNow(); } pollT = setInterval(() => { if (document.visibilityState === "visible") syncNow(); }, 4000); }
    else close();
  }
  function close(keepPref) { $("#nb").hidden = true; document.body.classList.remove("nb-open"); clearInterval(pollT); if (cur) { putLocal(cur); if (cur.dirty) syncNow(); } if (!keepPref) ls.set("lab-nb-open", false); }

  /* ---------- #/notes: every page of notes ---------- */
  async function notesPage(main) {
    main.innerHTML = `<nav class="crumbs"><a href="#/">Home</a><span>›</span><span>Notes</span></nav>
      <header class="item-h"><p class="eyebrow">Notebook</p><h1>My notes</h1>
      <p class="lede">Handwritten and typed notes from your lessons and problem sets. Open one to continue it beside its lesson. They sync between your devices through the helper on your computer (same address as Ask Claude).</p></header>
      <div class="row"><button class="btn small" id="nvExport" type="button">Download all notes (JSON)</button><label class="btn small">Import notes<input id="nvImport" type="file" accept="application/json" hidden></label><span class="meta" id="nvState"></span></div>
      <div id="nvList"><p class="meta">Loading…</p></div>`;
    const state = $("#nvState"), box = $("#nvList");   // the reader may leave this page while the notes load
    const local = await allLocal(), byId = {}; local.forEach(n => { byId[n.id] = n; });
    let remote = null;
    try { const r = await api("/api/notes"); if (r.ok) remote = await r.json(); } catch (e) { }
    state.textContent = remote ? "Connected to the helper on your computer." : "Helper not reachable: showing notes saved on this device.";
    if (remote) for (const id in remote) if (!byId[id] || (byId[id].rev || 0) < remote[id].rev) {
      try { const r = await pullNote(id, (byId[id] || {}).rev); if (r) { const m = merge(byId[id] || blank(id), r.note); m.rev = r.rev; await putLocal(m); byId[id] = m; } } catch (e) { }
    }
    flushOthers();
    const list = Object.values(byId).filter(n => Object.keys(n.strokes).some(k => shown(n, k)) || n.text.v.trim()).sort((a, b) => b.updated - a.updated);
    if (!box.isConnected) return;
    box.innerHTML = list.length ? list.map(n => {
      const strokes = Object.keys(n.strokes).filter(k => shown(n, k)).length;
      return `<a class="card nv-item" href="${esc(n.href || "#/")}" data-open="1"><h3>${esc(n.title || n.id)}</h3>
        <p class="meta">${strokes} stroke${strokes === 1 ? "" : "s"} on ${n.pages.n} page${n.pages.n > 1 ? "s" : ""}${n.text.v.trim() ? " · typed notes" : ""} · ${n.updated ? new Date(n.updated).toLocaleString() : ""}${n.dirty ? " · not synced yet" : ""}</p>
        ${n.text.v.trim() ? `<p class="nv-text">${esc(n.text.v.trim().slice(0, 240))}${n.text.v.length > 240 ? "…" : ""}</p>` : ""}</a>`;
    }).join("") : `<div class="done-box"><h3>No notes yet</h3><p>Open a lesson and press <b>✎ Notes</b>.</p></div>`;
    box.addEventListener("click", e => { if (e.target.closest("[data-open]")) ls.set("lab-nb-open", true); });
    $("#nvExport").addEventListener("click", async () => { const all = (await allLocal()).map(wire); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "quant-study-lab-notes", v: 1, notes: all })], { type: "application/json" })); a.download = "study-lab-notes.json"; a.click(); });
    $("#nvImport").addEventListener("change", async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const j = JSON.parse(await f.text()); let k = 0; for (const n of (j.notes || [])) { if (!n || !/^[a-z0-9][a-z0-9-]{0,119}$/.test(n.id || "")) continue; const old = await getLocal(n.id), m = merge(old || blank(n.id), Object.assign(blank(n.id), n)); m.dirty = true; m.lv = (m.lv || 0) + 1; await putLocal(m); k++; } alert(`Imported ${k} note page(s).`); notesPage(main); }
      catch (x) { alert("That file is not a notes export."); }
    });
  }

  window.LAB_NOTES = { view: notesPage };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
  setTimeout(flushOthers, 4000);
})();
