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
  let T = { session: null, msgs: [] };   // current conversation: msgs = [{role: "q"|"a"|"err", text, item}]
  // Socratic discussion of one item (macro desk case or live question, deep question): its own thread, kept per item.
  // disc = {kind, id, title, state(), subject?, moduleId?, anchor}; null = the ordinary Ask Claude conversation.
  let disc = null;
  const tkey = () => disc ? "lab-disc-" + disc.id : KEY;
  const loadT = () => { T = { session: null, msgs: [] }; try { const s = JSON.parse(localStorage.getItem(tkey()) || "null"); if (s && Array.isArray(s.msgs)) T = s; } catch (e) { } };
  loadT();
  const persist = () => { try { localStorage.setItem(tkey(), JSON.stringify({ session: T.session, msgs: T.msgs.slice(-60) })); } catch (e) { } };
  let busy = null, selection = "";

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
    const flushL = () => { if (list) { out.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join("")}</${list.tag}>`); list = null; } };
    s.split("\n").forEach(line => {
      let m;
      if (!line.trim()) { flushP(); flushL(); }
      else if ((m = line.match(/^(#{1,4})\s+(.*)$/))) { flushP(); flushL(); out.push(`<h4>${inline(m[2])}</h4>`); }
      else if ((m = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/))) { flushP(); const tag = m[1] ? "ol" : "ul"; if (!list || list.tag !== tag) { flushL(); list = { tag, items: [] }; } list.items.push(m[2]); }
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
    else { d.innerHTML = md(m.text); typeset(d); }
    return d;
  }
  function draw() {
    const log = $("#askLog"); log.innerHTML = "";
    if (!T.msgs.length && disc && disc.kind === "idea") log.innerHTML = `<p class="ask-empty"><b>Thinking an idea through.</b> Claude sees this idea card and will mostly ask questions: what exactly the claim is, why it might be true, what data could test it, what would kill it, and the smallest next step. Start by saying in a sentence or two why the idea caught your attention.</p>`;
    else if (!T.msgs.length && disc && disc.kind === "task") log.innerHTML = `<p class="ask-empty"><b>Học kèm việc này.</b> Claude biết bạn đang làm việc nào và đọc được tài liệu đang mở (nếu là PDF trên máy bạn). Hỏi thẳng chỗ chưa hiểu, bôi đen một đoạn rồi hỏi, nhờ lên kế hoạch cho buổi học, hoặc gõ “kiểm tra tôi” khi học xong một phần.</p>`;
    else if (!T.msgs.length && disc) log.innerHTML = `<p class="ask-empty"><b>Socratic mode.</b> Claude has the case file, answer key included, but will only ask questions and will not reveal anything you have not unlocked in the app. Start with your view in two or three sentences: what is happening, and what you would do.</p>`;
    else if (!T.msgs.length) log.innerHTML = `<p class="ask-empty">Ask anything about what you are reading. Claude Code on this computer reads the lesson files and answers here. Select text on the page first to ask about that passage.</p>`;
    T.msgs.forEach(m => log.appendChild(bubble(m)));
    log.scrollTop = log.scrollHeight;
    const c = ctx(); $("#askCtx").textContent = disc ? `Discussing: ${disc.title}` : c.item ? `About: ${c.item}` : "No lesson open: a general question";
    $("#askTitle").textContent = disc ? (disc.kind === "task" ? "Học kèm Claude" : "Socratic discussion") : "Ask Claude"; $("#askBack").hidden = !disc; $("#askSend").textContent = busy ? "Stop" : disc ? "Reply" : "Ask";
    $("#askSel").hidden = !selection; if (selection) $("#askSelT").textContent = selection.length > 90 ? selection.slice(0, 90) + "…" : selection;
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
  const promptText = (q, c) => [c.course && `Course: ${c.course}`, c.module && `Module: ${c.module}`, c.item && `Lesson: ${c.item}`, selection && `Passage:\n"""\n${selection}\n"""`, `Question: ${q}`].filter(Boolean).join("\n");

  // preset: a ready-made prompt from a page button (sent as is); label: the short line shown in its place in the log
  async function send(preset, label) {
    const input = $("#askIn"), q = String(preset || input.value).trim(); if (!q || busy) return;
    const c = ctx(), sel = selection;
    T.msgs.push({ role: "q", text: preset ? (label || q) : q, item: c.item || "" }); if (!preset) input.value = ""; persist(); draw();
    const log = $("#askLog"), live = document.createElement("div"); live.className = "ask-msg a live"; live.innerHTML = `<p class="ask-status">Starting Claude Code…</p>`; log.appendChild(live); log.scrollTop = log.scrollHeight;
    const ctl = new AbortController(); busy = ctl; $("#askSend").textContent = "Stop";
    let text = "", timer = null, failed = null;
    const paint = () => { timer = null; const near = log.scrollHeight - log.scrollTop - log.clientHeight < 80; live.innerHTML = md(text); typeset(live); if (near) log.scrollTop = log.scrollHeight; };
    try {
      const extra = disc ? { mode: "socratic", disc: { kind: disc.kind, id: disc.id, title: disc.title, subject: disc.subject, moduleId: disc.moduleId, state: (() => { try { return disc.state ? disc.state() : {}; } catch (e) { return {}; } })() } } : {};
      const r = await fetch(H.url + "/api/ask", { method: "POST", headers: { "content-type": "application/json" }, signal: ctl.signal, body: JSON.stringify(Object.assign({ question: q, session: T.session, key: H.key, context: Object.assign({}, c, { selection: sel }) }, extra)) });
      if (!r.ok) throw new Error(r.status === 401 ? "The helper refused the key. Paste the helper address again (it is printed in the helper window)." : r.status === 429 ? "The helper is still answering another question." : `The helper answered ${r.status}.`);
      const rd = r.body.getReader(), dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { value, done } = await rd.read(); if (done) break;
        buf += dec.decode(value, { stream: true }); let i;
        while ((i = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line.trim()) continue;
          const m = JSON.parse(line);
          if (m.type === "start" || m.type === "done") { if (m.session) T.session = m.session; }
          if (m.type === "status" && !text) live.innerHTML = `<p class="ask-status">${esc(m.text)}</p>`;
          else if (m.type === "text") { text += m.text; if (!timer) timer = setTimeout(paint, 120); }
          else if (m.type === "error") failed = m.message;
        }
      }
    } catch (e) {
      if (e.name === "AbortError") failed = "Stopped.";
      else if (e instanceof TypeError) failed = "offline"; else failed = e.message;
    }
    clearTimeout(timer); busy = null; $("#askSend").textContent = disc ? "Reply" : "Ask"; selection = "";
    if (text) T.msgs.push({ role: "a", text });
    if (failed === "offline") T.msgs.push({ role: "err", text: `<p><b>The helper could not be reached${H.url === LOCAL ? " on this device" : " at " + esc(H.url)}.</b> On your computer, double-click <code>ask-claude.cmd</code> in the <code>learn-lab</code> folder, leave its window open, then ask again. If the browser asks whether this site may reach devices on your local network, choose Allow.</p><p>On a phone: turn Tailscale on, then set <b>Helper address</b> below to the address printed in the helper window.</p><button class="btn small" type="button" data-copy="${esc(promptText(q, c))}">Copy the question with its lesson context</button>` });
    else if (failed && !(failed === "cancelled")) T.msgs.push({ role: "err", text: `<p>${esc(failed)}</p>` });
    persist(); draw();
  }

  function boot() {
    document.body.insertAdjacentHTML("beforeend", `
      <button id="askBtn" class="ask-fab" type="button" aria-controls="askPanel" aria-expanded="false">Ask Claude</button>
      <aside id="askPanel" class="ask-panel" aria-label="Ask Claude" hidden>
        <header><b id="askTitle">Ask Claude</b><span class="ask-h-tools"><button class="btn small" id="askBack" type="button" hidden>Back to Ask</button><button class="btn small" id="askNew" type="button">New conversation</button><button class="icon-btn small" id="askClose" type="button" aria-label="Close">✕</button></span></header>
        <div id="askLog" class="ask-log" aria-live="polite"></div>
        <form id="askForm" class="ask-form">
          <p class="meta" id="askCtx"></p>
          <p class="ask-sel" id="askSel" hidden><span>Selected: “<span id="askSelT"></span>”</span><button type="button" id="askSelX" aria-label="Drop the selected passage">✕</button></p>
          <textarea id="askIn" rows="3" placeholder="Your question…  (Ctrl+Enter to send)"></textarea>
          <details class="ask-set" id="askSet"><summary>Helper address</summary><p class="meta">Leave empty on the computer that runs the helper. On a phone, paste the address printed in the helper window.</p><div class="ask-row"><input id="askHelper" type="url" inputmode="url" autocomplete="off" placeholder="https://…ts.net/?key=…"><button class="btn small" type="button" id="askHelperSave">Save</button></div><p class="meta" id="askHelperMsg"></p></details>
          <div class="ask-row"><span class="meta">Runs Claude Code on your computer, read-only.</span><button class="btn primary" id="askSend" type="submit">Ask</button></div>
        </form>
        <div class="ask-grip" title="Drag to resize" aria-hidden="true"></div>
      </aside>`);
    const grab = () => { const s = String(window.getSelection ? window.getSelection() : "").trim(); if (s && s.length > 3) selection = s.slice(0, 4000); };
    makeMovable();
    $("#askBtn").addEventListener("pointerdown", grab);
    $("#askBtn").addEventListener("click", () => open($("#askPanel").hidden));
    $("#askClose").addEventListener("click", () => open(false));
    $("#askBack").addEventListener("click", () => { if (busy) busy.abort(); disc = null; loadT(); draw(); });
    $("#askNew").addEventListener("click", () => { if (busy) busy.abort(); T = { session: null, msgs: [] }; selection = ""; persist(); draw(); $("#askIn").focus(); });
    const showH = () => { $("#askHelperMsg").textContent = H.url === LOCAL ? "Using this device (127.0.0.1)." : "Using " + H.url + (H.key ? " with a key." : " without a key."); };
    try { $("#askHelper").value = localStorage.getItem(HKEY) || ""; } catch (e) { } showH();
    $("#askHelperSave").addEventListener("click", () => { const ok = setHelper($("#askHelper").value); showH(); if (!ok) $("#askHelperMsg").textContent = "That is not a web address."; });
    $("#askHelper").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("#askHelperSave").click(); } e.stopPropagation(); });
    $("#askSelX").addEventListener("click", () => { selection = ""; draw(); });
    $("#askForm").addEventListener("submit", e => { e.preventDefault(); if (busy) busy.abort(); else send(); });
    $("#askIn").addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); } e.stopPropagation(); });
    $("#askLog").addEventListener("click", async e => { const b = e.target.closest("[data-copy]"); if (!b) return; try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied ✓"; } catch (x) { b.textContent = "Copy failed"; } });
    window.addEventListener("hashchange", () => { if (disc && location.hash !== disc.anchor) { if (busy) busy.abort(); disc = null; loadT(); } if (!$("#askPanel").hidden) setTimeout(draw, 50); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#askPanel").hidden) open(false); });
  }
  // Open the panel in Socratic mode for one item (called by js/desk.js and the deep-question pane).
  window.LAB_ASK = {
    // Ask the helper a ready-made prompt in a new ordinary conversation; the answer streams into the panel.
    ask(text, label) {
      if (!text) return;
      if (busy) busy.abort();
      const go = () => { disc = null; T = { session: null, msgs: [] }; selection = ""; open(true); send(text, label); };
      if (busy) setTimeout(go, 150); else go();
    },
    discuss(o) {
      if (!o || !/^[a-z0-9-]{1,80}$/.test(o.id || "")) return;
      if (busy) busy.abort();
      disc = Object.assign({}, o, { anchor: location.hash }); loadT(); selection = o.selection ? String(o.selection).slice(0, 4000) : ""; open(true);
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
