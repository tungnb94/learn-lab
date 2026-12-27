/* Ask Claude — a question panel that talks to the helper on this computer (tools/ask-server.mjs),
   which starts Claude Code in read-only mode and streams the answer back. No helper, no answer:
   the panel then offers to copy the question with its lesson context instead. */
(function () {
  "use strict";
  const LOCAL = "http://127.0.0.1:8787", KEY = "lab-ask-v1", HKEY = "lab-ask-helper";
  // Helper address: this computer by default; on a phone, the private address of your computer (see README), saved per device.
  let H = { url: LOCAL, key: "" };
  function setHelper(v) {
    v = String(v || "").trim(); H = { url: LOCAL, key: "" };
    if (v) { try { const u = new URL(v); if (/^https?:$/.test(u.protocol)) H = { url: u.origin, key: u.searchParams.get("key") || "" }; } catch (e) { } }
    try { if (v && H.url !== LOCAL) localStorage.setItem(HKEY, v); else localStorage.removeItem(HKEY); } catch (e) { }
    return H.url !== LOCAL || !v;
  }
  try { setHelper(localStorage.getItem(HKEY)); } catch (e) { }
  window.LAB_HELPER = () => H;   // shared with the notebook (js/notes.js), which syncs through the same helper
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Conversations: a list per lesson (or page, roadmap task, discussion item). The helper keeps every conversation on the computer
  // (tools/ask-server.mjs, /api/chats), so every device sees the same history; this browser keeps a copy of the ones it opened.
  // T = {id, scope, title, href, session, created, msgs: [{id, role: "q"|"a"|"err", text, item, model, t}]}
  let disc = null;   // Socratic discussion of one item: {kind, id, title, state(), subject?, moduleId?, anchor}; null = ordinary Ask Claude
  let T = null, pinned = false, showHist = false, histAll = false;   // pinned: an earlier conversation opened from History, kept until you leave the page
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const cut = (v, n) => { v = String(v == null ? "" : v); return v.length > n ? v.slice(0, n) + "…" : v; };
  const scopeNow = () => { if (disc) return "disc:" + disc.id; const c = ctx(); return c.noteId ? "ask:" + c.noteId : "ask:general"; };
  const metaNow = () => { const c = ctx(); return disc ? { title: disc.title || disc.id, href: disc.anchor || "" } : { title: c.noteTitle || c.item || "General questions", href: c.href || "" }; };
  const newChat = () => Object.assign({ id: "c" + rid(), scope: scopeNow(), session: null, created: Date.now(), msgs: [] }, metaNow());
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  const CUR = "lab-chat-cur", IDX = "lab-chat-idx", CK = id => "lab-chat-" + id, KEEP = 40;
  function saveLocal(c) {
    const copy = Object.assign({}, c, { msgs: c.msgs.filter(m => m.role !== "err").slice(-80) });
    let idx = (ls.get(IDX) || []).filter(x => x !== c.id); idx.unshift(c.id);
    idx.slice(KEEP).forEach(x => ls.del(CK(x))); idx = idx.slice(0, KEEP); ls.set(IDX, idx);
    if (!ls.set(CK(c.id), copy)) { idx.slice(KEEP / 2).forEach(x => ls.del(CK(x))); ls.set(IDX, idx.slice(0, KEEP / 2)); ls.set(CK(c.id), copy); }   // storage full: keep fewer copies
    const cur = ls.get(CUR) || {}; cur[c.scope] = c.id; ls.set(CUR, cur);
  }
  async function api(p, opt) {
    opt = opt || {}; const headers = Object.assign({}, opt.headers); if (H.key) headers["x-lab-key"] = H.key;
    const r = await fetch(H.url + p, Object.assign({}, opt, { headers, cache: "no-store" }));
    if (!r.ok) throw new Error("helper " + r.status);
    return r.json();
  }
  const fromServer = c => Object.assign(c, { session: c.session || null });
  // The conversation for the page you are on: the one you used last here, else the newest one the helper has for it, else a new one.
  function loadScope() {
    const sc = scopeNow(), id = (ls.get(CUR) || {})[sc], c = id && ls.get(CK(id));
    T = c && c.scope === sc ? c : newChat(); pinned = false;
    const mine = T;
    (async () => {
      try {
        let full = null;
        if (c) full = await api("/api/chats/" + id).catch(() => null);
        else { const list = await api("/api/chats?scope=" + encodeURIComponent(sc)); if (list.length) full = await api("/api/chats/" + list[0].id); }
        if (full && T === mine && !busy) { T = fromServer(full); saveLocal(T); if (!$("#askPanel").hidden) draw(); }
      } catch (e) { }
    })();
  }
  let busy = null, selection = "";
  // Model for the next question (saved per device). The helper maps these keys to full model ids and refuses others.
  const MKEY = "lab-ask-model", MODELS = [["opus", "Opus 5.6"], ["sonnet", "Sonnet 5.6 (faster)"], ["fable", "Fable 5.2 (hardest questions)"]];
  let model = "opus"; try { const v = localStorage.getItem(MKEY); if (MODELS.some(m => m[0] === v)) model = v; } catch (e) { }
  const modelName = id => { const m = /^claude-([a-z]+)-(\d+)-(\d+)/.exec(id || ""); return m ? m[1][0].toUpperCase() + m[1].slice(1) + " " + m[2] + "." + m[3] : id; };

  /* ---- small Markdown renderer (maths and code are set aside first, so their symbols are left alone) ---- */
  function md(src) {
    const keep = [], put = h => { keep.push(h); return `\u0000${keep.length - 1}\u0000`; };
    let s = String(src).replace(/\r/g, "");
    s = s.replace(/```[^\n]*\n([\s\S]*?)(?:```|$)/g, (_, c) => put(`<pre><code>${esc(c.replace(/\n$/, ""))}</code></pre>`));
    s = s.replace(/\$\$[\s\S]+?\$\$/g, m => put(`<div class="ask-math">${esc(m)}</div>`));
    s = s.replace(/`([^`\n]+)`/g, (_, c) => put(`<code>${esc(c)}</code>`));
    s = s.replace(/\$(?!\s)[^$\n]+?\$/g, m => put(esc(m)));
    const inline = t => esc(t).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>").replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    const out = []; let list = null, para = [];
    const flushP = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
    const flushL = () => { if (list) { out.push(`<${list.tag}${list.start > 1 ? ` start="${list.start}"` : ""}>${list.items.map(i => `<li>${inline(i)}</li>`).join("")}</${list.tag}>`); list = null; } };
    s.split("\n").forEach(line => {
      let m;
      if (!line.trim()) { flushP(); flushL(); }
      else if ((m = line.match(/^(#{1,4})\s+(.*)$/))) { flushP(); flushL(); out.push(`<h4>${inline(m[2])}</h4>`); }
      else if ((m = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/))) { flushP(); const tag = m[1] ? "ol" : "ul"; if (!list || list.tag !== tag) { flushL(); list = { tag, items: [], start: +m[1] || 1 }; } list.items.push(m[2]); }
      else if (/^\s*\u0000\d+\u0000\s*$/.test(line) && /^<(pre|div)/.test(keep[+line.trim().slice(1, -1)])) { flushP(); flushL(); out.push(line.trim()); }
      else if (list && /^\s{2,}\S/.test(line)) list.items[list.items.length - 1] += " " + line.trim();
      else { flushL(); para.push(line.trim()); }
    });
    flushP(); flushL();
    return out.join("").replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
  }
  function typeset(node) {
    if (!window.renderMathInElement) return;
    try { window.renderMathInElement(node, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false, ignoredTags: ["script", "style", "textarea", "pre", "code"] }); } catch (e) { }
  }

  /* ---- view ---- */
  const ctx = () => (window.LAB_CTX && window.LAB_CTX()) || {};
  function bubble(m) {
    const d = document.createElement("div"); d.className = "ask-msg " + m.role;
    if (m.role === "q") d.innerHTML = `${m.item ? `<small>${esc(m.item)}</small>` : ""}<p>${esc(m.text).replace(/\n/g, "<br>")}</p>`;
    else if (m.role === "err") d.innerHTML = m.text;
    else { d.innerHTML = md(m.text); typeset(d); if (m.model) d.insertAdjacentHTML("beforeend", `<small class="ask-by">${esc(modelName(m.model))}</small>`); }
    return d;
  }
  function draw() {
    if (!T || (!pinned && !busy && T.scope !== scopeNow())) loadScope();
    const log = $("#askLog");
    $("#askHist").textContent = showHist ? "Back to chat" : "History"; $("#askHist").setAttribute("aria-pressed", showHist ? "true" : "false");
    if (showHist) { drawMeta(); drawHist(); return; }
    log.innerHTML = "";
    if (!T.msgs.length && disc && disc.kind === "idea") log.innerHTML = `<p class="ask-empty"><b>Thinking an idea through.</b> Claude sees this idea card and will mostly ask questions: what exactly the claim is, why it might be true, what data could test it, what would kill it, and the smallest next step. Start by saying in a sentence or two why the idea caught your attention.</p>`;
    else if (!T.msgs.length && disc && disc.kind === "task") log.innerHTML = `<p class="ask-empty"><b>Học kèm việc này.</b> Claude biết bạn đang làm việc nào và đọc được tài liệu đang mở (nếu là PDF trên máy bạn). Hỏi thẳng chỗ chưa hiểu, bôi đen một đoạn rồi hỏi, nhờ lên kế hoạch cho buổi học, hoặc gõ “kiểm tra tôi” khi học xong một phần.</p>`;
    else if (!T.msgs.length && disc) log.innerHTML = `<p class="ask-empty"><b>Socratic mode.</b> Claude has the case file, answer key included, but will only ask questions and will not reveal anything you have not unlocked in the app. Start with your view in two or three sentences: what is happening, and what you would do.</p>`;
    else if (!T.msgs.length) log.innerHTML = `<p class="ask-empty">Ask anything about what you are reading. Claude Code on this computer reads the lesson files and answers here. Select text on the page and press <b>Ask Claude about this</b> to ask about that passage.</p>`;
    T.msgs.forEach(m => log.appendChild(bubble(m)));
    log.scrollTop = log.scrollHeight;
    drawMeta();
  }
  function drawMeta() {
    const c = ctx(); $("#askCtx").textContent = disc ? `Discussing: ${disc.title}` : pinned ? `Earlier conversation: ${T.title}` : c.item ? `About: ${c.item}` : "No lesson open: a general question";
    $("#askTitle").textContent = disc ? (disc.kind === "task" ? "Học kèm Claude" : "Socratic discussion") : "Ask Claude"; $("#askBack").hidden = !disc; $("#askSend").textContent = busy ? "Stop" : disc ? "Reply" : "Ask";
    $("#askSel").hidden = !selection; if (selection) $("#askSelT").textContent = selection.length > 90 ? selection.slice(0, 90) + "…" : selection;
  }
  // History: the conversations saved for this page (or for every page), newest first.
  async function drawHist() {
    const log = $("#askLog"), sc = scopeNow(), want = histAll;
    log.innerHTML = `<div class="ask-hist"><div class="ask-row"><b>${want ? "All conversations" : "Conversations on this page"}</b><button class="btn small" type="button" data-hall>${want ? "Only this page" : "All pages"}</button></div><p class="meta">Loading…</p></div>`;
    let list, offline = false;
    try { list = await api("/api/chats" + (want ? "" : "?scope=" + encodeURIComponent(sc))); }
    catch (e) {
      offline = true;
      list = (ls.get(IDX) || []).map(id => ls.get(CK(id))).filter(c => c && c.msgs && c.msgs.length && (want || c.scope === sc))
        .map(c => ({ id: c.id, scope: c.scope, title: c.title, updated: c.msgs[c.msgs.length - 1].t || c.created, n: c.msgs.length, first: (c.msgs.find(m => m.role === "q") || {}).text || "" }));
    }
    if (!showHist || want !== histAll) return;
    const when = t => t ? new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "";
    log.querySelector(".ask-hist .meta").outerHTML = (offline ? `<p class="meta">The helper cannot be reached: these are the conversations saved in this browser.</p>` : "") +
      (list.length ? `<ul class="ask-hl">${list.map(c => `<li${T && c.id === T.id ? ` class="on"` : ""}><button type="button" class="ask-ho" data-open="${esc(c.id)}"><span>${esc(cut(c.first, 140) || "(no question)")}</span><small>${want ? esc(c.title) + " · " : ""}${esc(when(c.updated))} · ${c.n} message${c.n === 1 ? "" : "s"}</small></button>${offline ? "" : `<button type="button" class="ask-hd" data-del="${esc(c.id)}" aria-label="Delete this conversation" title="Delete">✕</button>`}</li>`).join("")}</ul>`
        : `<p class="meta">No saved conversations${want ? "" : " on this page"} yet.</p>`);
  }
  async function openChat(id) {
    if (busy) return;
    let c = null; try { c = await api("/api/chats/" + id); } catch (e) { c = ls.get(CK(id)); }
    if (!c) return;
    T = fromServer(c); pinned = T.scope !== scopeNow(); showHist = false; saveLocal(T); draw(); $("#askIn").focus();
  }
  async function delChat(id) {
    if (!confirm("Delete this conversation? It is removed from every device.")) return;
    try { await api("/api/chats/" + id, { method: "DELETE" }); } catch (e) { alert("The helper cannot be reached, so nothing was deleted."); return; }
    ls.del(CK(id)); ls.set(IDX, (ls.get(IDX) || []).filter(x => x !== id));
    if (T && T.id === id) { T = newChat(); pinned = false; }
    drawHist();
  }
  // Once per browser: hand the history kept here before per-page conversations (one thread, plus one per discussion item) to the helper.
  async function migrate() {
    if (ls.get("lab-chat-migrated")) return;
    const keys = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k === KEY || /^lab-disc-[a-z0-9-]{1,80}$/.test(k)) keys.push(k); } } catch (e) { return; }
    const h = k => { let x = 0; for (const ch of k) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x.toString(36); };
    try {
      for (const k of keys) {
        const s = ls.get(k); if (!s || !Array.isArray(s.msgs)) continue;
        const now = Date.now(), msgs = s.msgs.filter(m => m && (m.role === "q" || m.role === "a") && m.text)
          .map((m, i, all) => ({ id: "old" + String(i).padStart(4, "0"), role: m.role, text: String(m.text), item: m.item || "", t: now - (all.length - i) * 1000 }));
        if (!msgs.length) continue;
        const disc_ = k !== KEY, id = "cold" + (disc_ ? k.slice(9).replace(/[^a-z0-9]/g, "").slice(0, 24) : "ask") + h(k);
        await api("/api/chats/" + id, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scope: disc_ ? "disc:" + k.slice(9) : "ask:general", title: disc_ ? k.slice(9) : "Earlier questions (before conversations were kept per page)", created: msgs[0].t, updated: now, msgs }) });
      }
      ls.set("lab-chat-migrated", Date.now());
    } catch (e) { }   // the helper is not running: try again next time
  }
  function open(on) {
    const p = $("#askPanel"); p.hidden = !on; $("#askBtn").setAttribute("aria-expanded", on ? "true" : "false");
    if (on) { restorePos(); draw(); $("#askIn").focus(); }
  }
  // Movable, resizable panel (screens wider than the phone sheet): drag the header, resize from the bottom-right grip; double-click the header to reset both.
  const PKEY = "lab-ask-pos", wide = () => window.matchMedia("(min-width: 561px)").matches;
  function placeAt(x, y) {
    const p = $("#askPanel");
    x = Math.max(0, Math.min(x, window.innerWidth - p.offsetWidth)); y = Math.max(0, Math.min(y, window.innerHeight - p.offsetHeight));
    Object.assign(p.style, { left: x + "px", top: y + "px", right: "auto", bottom: "auto" }); return { x, y };
  }
  const dock = () => Object.assign($("#askPanel").style, { left: "", top: "", right: "", bottom: "" });
  const SKEY = "lab-ask-size", MINW = 320, MINH = 360;
  const sizeTo = (w, h) => { const p = $("#askPanel"); w = Math.round(Math.max(MINW, Math.min(w, window.innerWidth))); h = Math.round(Math.max(MINH, Math.min(h, window.innerHeight))); p.style.width = w + "px"; p.style.height = h + "px"; return { w, h }; };
  function restorePos() {
    const p = $("#askPanel");
    if (!wide()) { p.style.width = p.style.height = ""; return dock(); }
    let z = null; try { z = JSON.parse(localStorage.getItem(SKEY)); } catch (e) { }
    if (z && isFinite(z.w) && isFinite(z.h)) sizeTo(z.w, z.h); else p.style.width = p.style.height = "";
    let s = null; try { s = JSON.parse(localStorage.getItem(PKEY)); } catch (e) { }
    if (s && isFinite(s.x) && isFinite(s.y)) placeAt(s.x, s.y); else dock();
  }
  function makeMovable() {
    const p = $("#askPanel"), hd = p.querySelector("header"); let d = null;
    hd.title = "Drag to move. Double-click to put it back in the corner at its usual size.";
    hd.addEventListener("pointerdown", e => {
      if (!wide() || e.button !== 0 || e.target.closest("button")) return;
      const r = p.getBoundingClientRect(); d = { dx: e.clientX - r.left, dy: e.clientY - r.top, pos: null };
      hd.setPointerCapture(e.pointerId); p.classList.add("dragging"); e.preventDefault();
    });
    hd.addEventListener("pointermove", e => { if (d) d.pos = placeAt(e.clientX - d.dx, e.clientY - d.dy); });
    const end = () => { if (!d) return; if (d.pos) try { localStorage.setItem(PKEY, JSON.stringify(d.pos)); } catch (e) { } d = null; p.classList.remove("dragging"); };
    hd.addEventListener("pointerup", end); hd.addEventListener("pointercancel", end);
    hd.addEventListener("dblclick", e => { if (e.target.closest("button")) return; try { localStorage.removeItem(PKEY); localStorage.removeItem(SKEY); } catch (x) { } p.style.width = p.style.height = ""; dock(); });
    // Resize from the bottom-right grip; the panel switches to a left/top position first so it grows towards the grip.
    const g = p.querySelector(".ask-grip"); let rz = null;
    g.addEventListener("pointerdown", e => {
      if (!wide() || e.button !== 0) return;
      const r = p.getBoundingClientRect(), pos = placeAt(r.left, r.top);
      rz = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, pos, size: null };
      g.setPointerCapture(e.pointerId); p.classList.add("dragging"); e.preventDefault();
    });
    g.addEventListener("pointermove", e => { if (rz) rz.size = sizeTo(Math.min(rz.w + e.clientX - rz.x, window.innerWidth - rz.pos.x), Math.min(rz.h + e.clientY - rz.y, window.innerHeight - rz.pos.y)); });
    const endR = () => { if (!rz) return; if (rz.size) try { localStorage.setItem(SKEY, JSON.stringify(rz.size)); localStorage.setItem(PKEY, JSON.stringify(rz.pos)); } catch (e) { } rz = null; p.classList.remove("dragging"); };
    g.addEventListener("pointerup", endR); g.addEventListener("pointercancel", endR);
    window.addEventListener("resize", () => { if (!p.hidden) restorePos(); });
  }
  const promptText = (q, c, sel) => [c.course && `Course: ${c.course}`, c.module && `Module: ${c.module}`, c.item && `Lesson: ${c.item}`, sel && `Passage:\n"""\n${sel}\n"""`, `Question: ${q}`].filter(Boolean).join("\n");

  // preset: a ready-made prompt from a page button (sent as is); label: the short line shown in its place in the log
  async function send(preset, label) {
    const input = $("#askIn"), q = String(preset || input.value).trim(); if (!q || busy) return;
    const c = ctx(), sel = selection; selection = "";   // the passage goes with this question; one picked while the answer streams is for the next
    showHist = false; if (!T) loadScope();
    const conv = T, qid = rid();
    conv.msgs.push({ id: qid, role: "q", text: preset ? (label || q) : q, item: c.item || "", t: Date.now() }); if (!preset) input.value = ""; saveLocal(conv); draw();
    const log = $("#askLog"), live = document.createElement("div"); live.className = "ask-msg a live"; live.innerHTML = `<p class="ask-status">Starting Claude Code…</p>`; log.appendChild(live); log.scrollTop = log.scrollHeight;
    const ctl = new AbortController(); busy = ctl; $("#askSend").textContent = "Stop";
    let text = "", timer = null, failed = null, by = "";
    const paint = () => { timer = null; const near = log.scrollHeight - log.scrollTop - log.clientHeight < 80; live.innerHTML = md(text); typeset(live); if (near) log.scrollTop = log.scrollHeight; };
    try {
      const extra = disc ? { mode: "socratic", disc: { kind: disc.kind, id: disc.id, title: disc.title, subject: disc.subject, moduleId: disc.moduleId, state: (() => { try { return disc.state ? disc.state() : {}; } catch (e) { return {}; } })() } } : {};
      const r = await fetch(H.url + "/api/ask", { method: "POST", headers: { "content-type": "application/json" }, signal: ctl.signal, body: JSON.stringify(Object.assign({ question: q, label: preset ? (label || "") : "", qid, chat: { id: conv.id, scope: conv.scope, title: conv.title, href: conv.href }, model, session: conv.session, key: H.key, context: Object.assign({}, c, { selection: sel }) }, extra)) });
      if (!r.ok) throw new Error(r.status === 401 ? "The helper refused the key. Paste the helper address again (it is printed in the helper window)." : r.status === 429 ? "The helper is still answering another question." : `The helper answered ${r.status}.`);
      const rd = r.body.getReader(), dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { value, done } = await rd.read(); if (done) break;
        buf += dec.decode(value, { stream: true }); let i;
        while ((i = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line.trim()) continue;
          const m = JSON.parse(line);
          if (m.type === "start" || m.type === "done") { if (m.session) conv.session = m.session; if (m.model) by = m.model; }
          if (m.type === "status" && !text) live.innerHTML = `<p class="ask-status">${esc(m.text)}</p>`;
          else if (m.type === "text") { text += m.text; if (!timer) timer = setTimeout(paint, 120); }
          else if (m.type === "error") failed = m.message;
        }
      }
    } catch (e) {
      if (e.name === "AbortError") failed = "Stopped.";
      else if (e instanceof TypeError) failed = "offline"; else failed = e.message;
    }
    clearTimeout(timer); busy = null; $("#askSend").textContent = disc ? "Reply" : "Ask"; if (failed && !text && !selection && T === conv) selection = sel;
    if (text) conv.msgs.push({ id: qid + "a", role: "a", text, model: by || undefined, t: Date.now() });
    if (failed === "offline") conv.msgs.push({ role: "err", text: `<p><b>The helper could not be reached${H.url === LOCAL ? " on this device" : " at " + esc(H.url)}.</b> On your computer, double-click <code>ask-claude.cmd</code> in the <code>learn-lab</code> folder, leave its window open, then ask again. If the browser asks whether this site may reach devices on your local network, choose Allow.</p><p>On a phone: turn Tailscale on, then set <b>Helper address</b> below to the address printed in the helper window.</p><button class="btn small" type="button" data-copy="${esc(promptText(q, c, sel))}">Copy the question with its lesson context</button>` });
    else if (failed && !(failed === "cancelled")) conv.msgs.push({ role: "err", text: `<p>${esc(failed)}</p>` });
    saveLocal(conv); draw();
  }

  /* ---- the passage selected on the page ---- */
  // As text for Claude: formulas as LaTeX (the page holds each one twice, as MathML and as drawn text), drawings as their description.
  function passage() {
    const s = window.getSelection && window.getSelection(); if (!s || !s.rangeCount || s.isCollapsed) return "";
    const r = s.getRangeAt(0).cloneRange(), kx = n => { const e = n.nodeType === 1 ? n : n.parentElement; return e && (e.closest(".katex-display") || e.closest(".katex")); };
    const a = kx(r.startContainer), z = kx(r.endContainer);   // half a formula selected: take all of it
    if (a) r.setStartBefore(a); if (z) r.setEndAfter(z);
    const d = document.createElement("div"); d.appendChild(r.cloneContents());
    d.querySelectorAll(".katex").forEach(k => { const t = k.querySelector("annotation"); if (!t) return; const w = k.closest(".katex-display"), b = w ? "$$" : "$"; (w || k).replaceWith(b + t.textContent.trim() + b); });
    d.querySelectorAll("svg").forEach(g => g.replaceWith(g.getAttribute("aria-label") ? `[Figure: ${g.getAttribute("aria-label")}]\n` : ""));
    d.querySelectorAll("script,style,button,select,textarea").forEach(x => x.remove());
    d.querySelectorAll("p,li,h1,h2,h3,h4,tr,pre,div,br").forEach(x => x.after("\n")); d.querySelectorAll("td,th").forEach(x => x.after(" "));
    return cut(d.textContent.replace(/[ \t\u00a0]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{2,}/g, "\n").trim(), 3990);
  }
  // A small button beside the selected text: it puts the passage in the panel and waits for the question.
  function makeTip() {
    const b = document.createElement("button"); b.type = "button"; b.id = "askTip"; b.className = "ask-tip"; b.hidden = true; b.textContent = "Ask Claude about this";
    document.body.appendChild(b);
    let text = "", timer = null, down = false, on = false;   // on: a passage is selected, even if it is scrolled out of view
    const inPage = n => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return !!e && !!e.closest("main") && !e.closest("input,textarea,select,button,[contenteditable='true'],dialog"); };
    const hide = () => { b.hidden = true; on = false; };
    function place() {
      const s = window.getSelection(); if (!s.rangeCount) return hide();
      const R = [...s.getRangeAt(0).getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!R.length) return hide();
      const top = Math.min(...R.map(r => r.top)), last = R.reduce((p, r) => r.bottom > p.bottom || (r.bottom === p.bottom && r.right > p.right) ? r : p);
      b.hidden = false; const w = b.offsetWidth, h = b.offsetHeight, H_ = window.innerHeight;
      if (last.bottom < 0 || top > H_) { b.hidden = true; return; }
      const touch = window.matchMedia("(pointer: coarse)").matches;   // phones put their own menu above the text and handles under it
      let y = last.bottom + (touch ? 30 : 8); if (y + h > H_ - 8) y = top - h - (touch ? 56 : 8); if (y < 8) y = H_ - h - (touch ? 84 : 16);
      b.style.top = y + "px"; b.style.left = Math.max(8, Math.min(last.right - w / 2, document.documentElement.clientWidth - w - 8)) + "px";
    }
    function check() {
      if (down) return;
      const s = window.getSelection(); if (!s || s.isCollapsed || !s.rangeCount || !inPage(s.anchorNode) || !inPage(s.focusNode)) return hide();
      text = passage(); if (text.length > 3) { on = true; place(); } else hide();
    }
    const soon = ms => { clearTimeout(timer); timer = setTimeout(check, ms); };
    document.addEventListener("selectionchange", () => soon(250));   // the delay also lets a tap on the button through when the phone drops the selection first
    document.addEventListener("pointerdown", e => { if (e.target === b) return; if (e.pointerType === "mouse") down = true; hide(); }, true);
    ["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, e => { if (e.target === b) return; down = false; soon(60); }, true));
    window.addEventListener("scroll", () => { if (on) place(); }, { passive: true, capture: true });
    window.addEventListener("resize", () => { if (on) place(); });
    window.addEventListener("hashchange", hide);
    b.addEventListener("pointerdown", e => e.preventDefault());   // keep the selection
    b.addEventListener("click", () => {
      const picked = text, wk = $("#wkAsk"); clearTimeout(timer); hide();
      if (wk && !disc) wk.click();   // on a roadmap task: the study coach that knows the task
      selection = picked; showHist = false; if ($("#askPanel").hidden) open(true); else { draw(); $("#askIn").focus(); }
    });
  }

  function boot() {
    document.body.insertAdjacentHTML("beforeend", `
      <button id="askBtn" class="ask-fab" type="button" aria-controls="askPanel" aria-expanded="false">Ask Claude</button>
      <aside id="askPanel" class="ask-panel" aria-label="Ask Claude" hidden>
        <header><b id="askTitle">Ask Claude</b><span class="ask-h-tools"><button class="btn small" id="askBack" type="button" hidden>Back to Ask</button><button class="btn small" id="askHist" type="button" aria-pressed="false">History</button><button class="btn small" id="askNew" type="button" title="Start a new conversation; the current one stays in History">New chat</button><button class="icon-btn small" id="askClose" type="button" aria-label="Close">✕</button></span></header>
        <div id="askLog" class="ask-log" aria-live="polite"></div>
        <form id="askForm" class="ask-form">
          <p class="meta" id="askCtx"></p>
          <p class="ask-sel" id="askSel" hidden><span>Selected: “<span id="askSelT"></span>”</span><button type="button" id="askSelX" aria-label="Drop the selected passage">✕</button></p>
          <textarea id="askIn" rows="3" placeholder="Your question…  (Ctrl+Enter to send)"></textarea>
          <details class="ask-set" id="askSet"><summary>Helper address</summary><p class="meta">Leave empty on the computer that runs the helper. On a phone, paste the address printed in the helper window.</p><div class="ask-row"><input id="askHelper" type="url" inputmode="url" autocomplete="off" placeholder="https://…ts.net/?key=…"><button class="btn small" type="button" id="askHelperSave">Save</button></div><p class="meta" id="askHelperMsg"></p></details>
          <div class="ask-row"><label class="ask-model" title="Runs Claude Code on your computer, read-only. You can switch model in the middle of a conversation.">Model <select id="askModel">${MODELS.map(m => `<option value="${m[0]}"${m[0] === model ? " selected" : ""}>${m[1]}</option>`).join("")}</select></label><button class="btn primary" id="askSend" type="submit">Ask</button></div>
        </form>
        <div class="ask-grip" title="Drag to resize" aria-hidden="true"></div>
      </aside>`);
    const grab = () => { const s = passage(); if (s.length > 3) selection = s; };
    makeTip();
    makeMovable(); migrate();
    $("#askBtn").addEventListener("pointerdown", grab);
    $("#askBtn").addEventListener("click", () => open($("#askPanel").hidden));
    $("#askClose").addEventListener("click", () => open(false));
    $("#askBack").addEventListener("click", () => { if (busy) busy.abort(); disc = null; showHist = false; loadScope(); draw(); });
    $("#askHist").addEventListener("click", () => { showHist = !showHist; draw(); });
    $("#askNew").addEventListener("click", () => { if (busy) busy.abort(); T = newChat(); pinned = false; showHist = false; saveLocal(T); selection = ""; draw(); $("#askIn").focus(); });
    const showH = () => { $("#askHelperMsg").textContent = H.url === LOCAL ? "Using this device (127.0.0.1)." : "Using " + H.url + (H.key ? " with a key." : " without a key."); };
    try { $("#askHelper").value = localStorage.getItem(HKEY) || ""; } catch (e) { } showH();
    $("#askHelperSave").addEventListener("click", () => { const ok = setHelper($("#askHelper").value); showH(); if (!ok) $("#askHelperMsg").textContent = "That is not a web address."; });
    $("#askHelper").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("#askHelperSave").click(); } e.stopPropagation(); });
    $("#askModel").addEventListener("change", e => { model = e.target.value; try { localStorage.setItem(MKEY, model); } catch (x) { } });
    $("#askSelX").addEventListener("click", () => { selection = ""; draw(); });
    $("#askForm").addEventListener("submit", e => { e.preventDefault(); if (busy) busy.abort(); else send(); });
    $("#askIn").addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); } e.stopPropagation(); });
    $("#askLog").addEventListener("click", async e => { const hb = e.target.closest("[data-hall],[data-open],[data-del]");
      if (hb) { if (hb.hasAttribute("data-hall")) { histAll = !histAll; drawHist(); } else if (hb.dataset.open) openChat(hb.dataset.open); else delChat(hb.dataset.del); return; }
      const b = e.target.closest("[data-copy]"); if (!b) return; try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied ✓"; } catch (x) { b.textContent = "Copy failed"; } });
    window.addEventListener("hashchange", () => { if (disc && location.hash !== disc.anchor) { if (busy) busy.abort(); disc = null; loadScope(); } if (!busy) pinned = false; if (!$("#askPanel").hidden) setTimeout(draw, 50); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#askPanel").hidden) open(false); });
  }
  // Open the panel in Socratic mode for one item (called by js/desk.js and the deep-question pane).
  window.LAB_ASK = {
    // Ask the helper a ready-made prompt in a new ordinary conversation; the answer streams into the panel.
    ask(text, label) {
      if (!text) return;
      if (busy) busy.abort();
      const go = () => { disc = null; T = newChat(); pinned = false; showHist = false; selection = ""; open(true); send(text, label); };
      if (busy) setTimeout(go, 150); else go();
    },
    discuss(o) {
      if (!o || !/^[a-z0-9-]{1,80}$/.test(o.id || "")) return;
      if (busy) busy.abort();
      disc = Object.assign({}, o, { anchor: location.hash }); showHist = false; loadScope(); selection = o.selection ? String(o.selection).slice(0, 4000) : ""; open(true);
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
