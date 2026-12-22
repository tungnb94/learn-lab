/* Task workspace (#/roadmap/do/<id>): do a roadmap task without leaving the app.
   One page per task with its material (PDF reader, video, pages of this site, web pages that allow it), a Python cell that
   runs in the browser (Pyodide), a timer that writes the hours into the roadmap log, the notebook, and a study coach
   (Claude through the helper) that knows the task and can read the PDF that is open.
   Private like the roadmap itself: materials you add, the page you stopped at, your code and minutes are kept on this
   device and synced through the helper (/api/work/state); PDFs are served by the helper from learn-lab/local. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const WKEY = "lab-work-v1", TKEY = "lab-work-timer";
  const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/", PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/";
  const RM = () => window.LAB_ROADMAP;
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const now = () => Date.now();
  const fmtH = h => (Math.round(h * 10) / 10).toString().replace(".", ",");
  const pad = n => String(n).padStart(2, "0");
  const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return (s >= 3600 ? Math.floor(s / 3600) + ":" : "") + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60); };

  /* ---------- state: per task, last writer wins (same rule as the helper) ---------- */
  let W = load(WKEY, { items: {} }); if (!W || typeof W.items !== "object") W = { items: {} };
  let syncT = null, syncing = false, again = false;
  const item = id => { const x = W.items[id] || (W.items[id] = { t: 0 }); x.mats = x.mats || []; x.pos = x.pos || {}; x.code = x.code || ""; x.sel = x.sel || ""; x.mins = x.mins || 0; return x; };
  const merge = (a, b) => { const o = { items: Object.assign({}, a.items) }; for (const [k, v] of Object.entries((b && b.items) || {})) if (!o.items[k] || v.t > (o.items[k].t || 0)) o.items[k] = v; return o; };
  async function sync() {
    if (syncing) { again = true; return; }
    syncing = true;
    do { again = false; try { const r = await RM().api("/api/work/state", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(W) }); W = merge(W, r.state); save(WKEY, W); } catch (e) { } } while (again);
    syncing = false;
  }
  // leaving the tab or the app: send what is still waiting
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && syncT) { clearTimeout(syncT); syncT = null; sync(); } });
  const touch = id => { item(id).t = now(); save(WKEY, W); clearTimeout(syncT); syncT = setTimeout(() => { syncT = null; sync(); }, 900); };

  /* ---------- materials ---------- */
  const webUrl = s => { try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; } };
  const matOk = m => m && typeof m.s === "string" && m.s.length <= 600 && (
    m.k === "pdf" ? (/^local\/[^<>"\\]+\.pdf$/i.test(m.s) && !m.s.includes("..")) || !!webUrl(m.s) : m.k === "text" ? /^local\/[^<>"\\]+\.(txt|md)$/i.test(m.s) && !m.s.includes("..") :
    m.k === "yt" ? /^(list:)?[\w-]{6,64}$/.test(m.s) : m.k === "page" ? /^[\w\-./]+\.html(#[\w\-.]*)?$/.test(m.s) && !m.s.includes("..") : m.k === "app" ? /^#\/[^\s<>"]*$/.test(m.s) : m.k === "web" ? !!webUrl(m.s) : false);
  // What kind of material a pasted address is.
  function fromUrl(s) {
    s = String(s || "").trim(); if (s.startsWith("#/")) return { k: "app", s, l: "Trang trong app" };
    const u = webUrl(s); if (!u) return null;
    const h = u.hostname.replace(/^www\./, "");
    if (h === "youtu.be" && u.pathname.length > 6) return { k: "yt", s: u.pathname.slice(1), l: "Video YouTube" };
    if (/(^|\.)youtube(-nocookie)?\.com$/.test(h)) {
      const list = u.searchParams.get("list"), v = u.searchParams.get("v") || (u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/) || [])[1];
      if (v && v !== "videoseries") return { k: "yt", s: v, l: "Video YouTube" }; if (list) return { k: "yt", s: "list:" + list, l: "Playlist YouTube" };
    }
    if (h === "arxiv.org") { const m = u.pathname.match(/^\/(?:abs|pdf)\/(.+?)(?:\.pdf)?$/); if (m) return { k: "pdf", s: "https://arxiv.org/pdf/" + m[1], l: "arXiv " + m[1] + " (PDF)" }; }
    if (/\.pdf$/i.test(u.pathname)) return { k: "pdf", s: u.href, l: decodeURIComponent(u.pathname.split("/").pop()) };
    if (h === "tungnb94.github.io" && u.pathname.startsWith("/learn-lab/")) {
      if (u.hash.startsWith("#/")) return { k: "app", s: u.hash, l: "Trang trong app" };
      const p = u.pathname.slice(11); if (/\.html$/.test(p)) return { k: "page", s: p + u.hash, l: "Bài giảng trên trang học" };
    }
    return { k: "web", s: u.href, l: h };
  }
  const ICON = { pdf: "📄", yt: "▶", page: "📘", app: "📘", web: "🌐", text: "📄" };

  /* ---------- timer: one at a time, keeps running while you move around the app ---------- */
  const MAX_SIT = 4 * 3600 * 1000;
  const STALE = "Đồng hồ đã chạy quá 4 giờ, có lẽ bạn quên tắt, nên không ghi giờ nào. Nếu thật sự học, nhập số giờ ở tab Nhật ký.";
  const timer = () => { const t = load(TKEY, null); return t && t.id && t.start ? t : null; };
  function stopTimer() {
    const t = timer(); if (!t) return null;
    localStorage.removeItem(TKEY);
    const ms = now() - t.start; if (ms < 60000) return { h: 0, short: true };
    if (ms > MAX_SIT) return { h: 0, stale: true };   // a timer left running is not study time: log nothing, the user enters real hours by hand
    const h = Math.round(ms / 36000) / 100;
    try { RM().addHours(h); } catch (e) { }
    item(t.id).mins += Math.round(ms / 60000); touch(t.id);
    return { h, id: t.id };
  }
  function chip() {   // a small reminder in the top bar while a timer runs and you are elsewhere in the app
    const t = timer(), tools = $(".bar .tools"); let c = $("#wkChip");
    if (!t || !tools || location.hash === "#/roadmap/do/" + t.id) { if (c) c.remove(); return; }
    if (now() - t.start > MAX_SIT) { stopTimer(); if (c) c.remove(); return; }
    if (!c) { c = document.createElement("a"); c.id = "wkChip"; c.className = "wk-chip"; tools.prepend(c); }
    c.href = "#/roadmap/do/" + t.id; c.title = "Đang tính giờ: " + (t.title || ""); c.textContent = "⏱ " + clock(now() - t.start).replace(/:\d\d$/, "′");
  }
  setInterval(chip, 20000);
  document.addEventListener("lab:route", chip);

  /* ---------- the page ---------- */
  let cur = null;   // { main, task, phase, cat, slot, mats, mat, path, page, gen, tick }
  const alive = c => c === cur && document.body.contains(c.main) && location.hash === "#/roadmap/do/" + c.task.id;
  function allMats(c) {
    const out = [], seen = new Set(), add = (m, mine) => { if (matOk(m) && !seen.has(m.k + m.s)) { seen.add(m.k + m.s); out.push({ k: m.k, s: m.s, l: m.l || m.s, mine: !!mine }); } };
    (c.base || []).forEach(m => add(m));
    const d = c.task.u ? fromUrl(c.task.u) : null; if (d) add(Object.assign(d, { l: c.base && c.base.length ? "Trang gốc: " + d.l : d.l }));
    item(c.task.id).mats.forEach(m => add(m, true));
    return out;
  }
  // Lead-in of a task: what it is, what to know first, what it gives, where it is used next. [task-id] becomes a link.
  function lead(d, titles) {
    if (!d) return "";
    const link = x => esc(x).replace(/\[([a-z0-9-]+)\]/g, (m, k) => titles[k] ? `<a href="#/roadmap/do/${k}" title="${esc(titles[k])}">${esc(titles[k].length > 48 ? titles[k].slice(0, 46) + "…" : titles[k])}</a>` : m);
    const row = (h, x) => x ? `<dt>${h}</dt><dd>${link(x)}</dd>` : "";
    return `<details class="wk-lead" open><summary>Đề dẫn</summary>${d.about ? `<p>${link(d.about)}</p>` : ""}<dl>${row("Cần biết trước", d.pre)}${row("Làm xong nắm được", d.get)}${row("Dùng vào đâu tiếp", d.next)}</dl></details>`;
  }
  function view(main, o) {
    if (cur && cur.tick) clearInterval(cur.tick);
    document.documentElement.classList.remove("wk-lock");
    killPy(true);
    const c = cur = { main, task: o.task, phase: o.phase, cat: o.cat, slot: o.slot || {}, base: o.mats || [], mat: null, path: "", page: 0, gen: 0 };
    const id = c.task.id, tab = "mat";
    if (window.LAB_SETCTX) window.LAB_SETCTX({ course: "Roadmap", module: c.phase, item: c.task.t, noteId: "rm-" + id, noteTitle: "Roadmap · " + c.task.t, href: "#/roadmap/do/" + id });
    main.innerHTML = `<nav class="crumbs"><a href="#/roadmap/today">Roadmap</a><span>›</span><a href="#/roadmap/plan">${esc(c.phase)}</a><span>›</span><span>Bàn làm việc</span></nav>
      <header class="wk-head"><p class="meta">${esc(c.cat)}</p><h1>${esc(c.task.t)}</h1>${lead(c.task.d, o.titles || {})}${c.task.n ? `<p class="wk-note">${esc(c.task.n)}</p>` : ""}
        <div class="wk-bar"><button class="btn primary" type="button" id="wkTimer"></button><span class="meta" id="wkTime"></span><span class="wk-sp"></span>
          <button class="btn" type="button" id="wkAsk" title="Claude biết việc này và đọc được PDF đang mở">💬 Học kèm Claude</button><button class="btn" type="button" id="wkNb">✏️ Sổ tay</button>
          <label class="wk-done"><input type="checkbox" id="wkDone"> Đã xong</label></div>
        <p class="meta" id="wkMsg" aria-live="polite"></p></header>
      <nav class="tabs wk-tabs" aria-label="Bàn làm việc"><a href="#" data-tab="mat">Tài liệu</a><a href="#" data-tab="py">Python</a></nav>
      <section id="wkMat"><div class="wk-mats" id="wkMats"></div><div class="wk-add card" id="wkAdd" hidden></div><div class="wk-view" id="wkView"></div><button class="btn wk-fullx" type="button" id="wkFullX" hidden>✕ Thu nhỏ</button></section>
      <section id="wkPy" hidden></section>`;
    const setTab = t => { $("#wkMat", main).hidden = t !== "mat"; $("#wkPy", main).hidden = t !== "py"; $$(".wk-tabs a", main).forEach(a => a.classList.toggle("on", a.dataset.tab === t)); if (t === "py") drawPy(c); };
    $$(".wk-tabs a", main).forEach(a => a.addEventListener("click", e => { e.preventDefault(); setTab(a.dataset.tab); }));
    $("#wkTimer", main).addEventListener("click", () => {
      const t = timer();
      if (t && t.id === id) { const r = stopTimer(); say(r && r.h ? `Đã ghi ${fmtH(r.h)} giờ vào nhật ký hôm nay.` : r && r.stale ? STALE : "Chưa đủ 1 phút nên không ghi giờ."); }
      else { if (t) { const r = stopTimer(); if (r && r.h) say(`Đã dừng đồng hồ của việc trước và ghi ${fmtH(r.h)} giờ.`); } save(TKEY, { id, title: c.task.t.slice(0, 80), start: now() }); }
      paintTimer(c);
    });
    $("#wkDone", main).addEventListener("change", e => { RM().tick(id, e.target.checked); const t = timer(); if (e.target.checked && t && t.id === id) { const r = stopTimer(); if (r && r.h) say(`Xong việc. Đã ghi ${fmtH(r.h)} giờ vào nhật ký hôm nay.`); } paintTimer(c); });
    const selNow = () => String(window.getSelection ? window.getSelection() : "").trim(); let grabbed = "";
    $("#wkAsk", main).addEventListener("pointerdown", () => { grabbed = selNow(); });
    $("#wkAsk", main).addEventListener("click", () => {
      if (!window.LAB_ASK || !/^[a-z0-9-]{1,76}$/.test(id)) return say("Không mở được Ask Claude cho việc này.");
      window.LAB_ASK.discuss({ kind: "task", id: "rm-" + id, title: c.task.t, selection: grabbed.length > 3 ? grabbed : "",
        state: () => ({ where: `${c.phase}. Today's study block: ${c.slot.t || "free"} (${c.slot.h || 0} h).`, notes: c.task.n, lead: c.task.d ? [c.task.d.about, c.task.d.pre, c.task.d.get, c.task.d.next].filter(Boolean).join(" ") : "", material: c.mat ? `${c.mat.l} (${c.mat.k === "yt" ? "YouTube " : ""}${c.mat.s})` : "", file: c.mat && (c.mat.k === "pdf" || c.mat.k === "text") ? c.path : "", page: c.page || 0 }) });
    });
    $("#wkNb", main).addEventListener("click", () => { const b = $("#nbBtn"); if (b) b.click(); });
    c.tick = setInterval(() => { if (!alive(c)) { clearInterval(c.tick); return; } paintTimer(c); }, 1000);
    $("#wkFullX", main).addEventListener("click", () => full(c, false));
    paintTimer(c); drawMats(c); setTab(tab);
    const m = allMats(c), it = item(id), first = m.find(x => x.s === it.sel) || m[0];
    if (first) openMat(c, first); else emptyMat(c);
    RM().api("/api/work/state").then(r => { const before = JSON.stringify(item(id).mats), behind = Object.entries(W.items).some(([k, v]) => v.t && (!r.state.items[k] || v.t > r.state.items[k].t)); W = merge(W, r.state); save(WKEY, W); if (behind) sync();   // changes made while the helper was off, or just before a reload
      if (alive(c) && JSON.stringify(item(id).mats) !== before) { drawMats(c); if (!c.mat) { const f = allMats(c)[0]; if (f) openMat(c, f); } } }).catch(() => { });
  }
  function full(c, on) { const v = $("#wkView", c.main), x = $("#wkFullX", c.main); if (!v) return; v.classList.toggle("full", on); x.hidden = !on; document.documentElement.classList.toggle("wk-lock", on); }
  document.addEventListener("keydown", e => { if (e.key === "Escape" && cur && $("#wkView.full")) full(cur, false); });
  document.addEventListener("lab:route", () => { if (!$("#wkView.full")) document.documentElement.classList.remove("wk-lock"); });
  const say = t => { const el = $("#wkMsg"); if (el) el.textContent = t; };
  function paintTimer(c) {
    const b = $("#wkTimer", c.main); if (!b) return;
    const t = timer(), on = t && t.id === c.task.id;
    if (on && now() - t.start > MAX_SIT) { stopTimer(); say(STALE); return paintTimer(c); }
    b.textContent = on ? `■ Dừng và ghi giờ · ${clock(now() - t.start)}` : "▶ Bắt đầu tính giờ"; b.classList.toggle("run", !!on);
    const h = RM().hours(), mins = item(c.task.id).mins;
    $("#wkTime", c.main).textContent = `${mins ? "Việc này: " + fmtH(mins / 60) + " giờ · " : ""}Hôm nay ${fmtH(h.today)}${c.slot.h ? " / " + c.slot.h : ""} giờ · tuần ${fmtH(h.week)} / 16`;
    const d = $("#wkDone", c.main); if (d && document.activeElement !== d) d.checked = RM().isDone(c.task.id);
  }
  function refresh() { if (cur && alive(cur)) paintTimer(cur); }

  function drawMats(c) {
    const host = $("#wkMats", c.main); if (!host) return; const ms = allMats(c);
    host.innerHTML = ms.map((m, i) => `<span class="wk-m${c.mat && c.mat.s === m.s && c.mat.k === m.k ? " on" : ""}"><button type="button" data-i="${i}"><span aria-hidden="true">${ICON[m.k] || ""}</span> ${esc(m.l)}</button>${m.mine ? `<button type="button" class="x" data-x="${i}" aria-label="Bỏ tài liệu này" title="Bỏ tài liệu này">✕</button>` : ""}</span>`).join("") +
      `<button class="btn small" type="button" id="wkAddBtn">＋ Thêm tài liệu</button>${c.mat && c.mat.k !== "app" ? `<button class="btn small" type="button" id="wkFull" title="Tài liệu chiếm cả màn hình (Esc để thoát)">⛶ Toàn màn hình</button>` : ""}`;
    const fb = $("#wkFull", host); if (fb) fb.addEventListener("click", () => full(c, true));
    $$("button[data-i]", host).forEach(b => b.addEventListener("click", () => openMat(c, ms[+b.dataset.i])));
    $$("button[data-x]", host).forEach(b => b.addEventListener("click", () => { const m = ms[+b.dataset.x], it = item(c.task.id); it.mats = it.mats.filter(x => !(x.k === m.k && x.s === m.s)); touch(c.task.id); if (c.mat && c.mat.s === m.s) { c.mat = null; const f = allMats(c)[0]; if (f) openMat(c, f); else emptyMat(c); } drawMats(c); }));
    $("#wkAddBtn", host).addEventListener("click", () => addForm(c, $("#wkAdd", c.main).hidden));
  }
  function addMat(c, m) {
    if (!matOk(m)) return say("Địa chỉ này không dùng được.");
    const it = item(c.task.id); if (!allMats(c).some(x => x.k === m.k && x.s === m.s)) { it.mats.push({ k: m.k, s: m.s, l: (m.l || m.s).slice(0, 200) }); touch(c.task.id); }
    addForm(c, false); openMat(c, allMats(c).find(x => x.k === m.k && x.s === m.s));
  }
  function addForm(c, on) {
    const box = $("#wkAdd", c.main); box.hidden = !on; if (!on) { box.innerHTML = ""; return; }
    box.innerHTML = `<h3>Thêm tài liệu cho việc này</h3>
      <form class="wk-row" id="wkUrlF"><input type="url" id="wkUrl" inputmode="url" autocomplete="off" placeholder="Dán link: PDF, arXiv, YouTube, trang web" required><input type="text" id="wkLab" placeholder="Tên hiển thị (tuỳ chọn)" maxlength="120"><button class="btn primary" type="submit">Thêm</button></form>
      <div class="wk-row"><label class="btn small">Tải PDF của bạn lên<input type="file" id="wkFile" accept="application/pdf,.pdf" hidden></label><select id="wkLocal" aria-label="File có sẵn trên máy tính"><option value="">File có sẵn trong learn-lab/local…</option></select><button class="btn small" type="button" id="wkAddX">Đóng</button></div>
      <p class="meta" id="wkAddMsg">PDF bạn tải lên chỉ lưu trên máy tính của bạn (learn-lab/local/uploads), không bao giờ lên trang public. Chỉ dùng tài liệu bạn có quyền đọc.</p>`;
    const msg = t => { const el = $("#wkAddMsg", box); if (el) el.textContent = t; };
    $("#wkAddX", box).addEventListener("click", () => addForm(c, false));
    $("#wkUrlF", box).addEventListener("submit", e => { e.preventDefault(); const m = fromUrl($("#wkUrl", box).value); if (!m) return msg("Đây không phải địa chỉ web."); const l = $("#wkLab", box).value.trim(); if (l) m.l = l; addMat(c, m); });
    $("#wkUrl", box).addEventListener("keydown", e => e.stopPropagation()); $("#wkLab", box).addEventListener("keydown", e => e.stopPropagation());
    RM().api("/api/doc/list").then(r => { const sel = $("#wkLocal", box); if (!sel) return; sel.insertAdjacentHTML("beforeend", r.files.map(f => `<option value="${esc(f.s)}">${esc(f.s.slice(6))} (${(f.size / 1048576).toFixed(1)} MB)</option>`).join("")); }).catch(() => { const sel = $("#wkLocal", box); if (sel) { sel.disabled = true; sel.options[0].textContent = "Cần helper để xem file trên máy tính"; } });
    $("#wkLocal", box).addEventListener("change", e => { const s = e.target.value; if (s) addMat(c, { k: /\.pdf$/i.test(s) ? "pdf" : "text", s, l: s.split("/").pop() }); });
    $("#wkFile", box).addEventListener("change", async e => {
      const f = e.target.files[0]; if (!f) return; if (f.size > 120 * 1048576) return msg("File lớn hơn 120 MB.");
      msg(`Đang tải lên ${f.name}…`);
      try {
        const h = window.LAB_HELPER(), headers = { "content-type": "application/pdf" }; if (h.key) headers["x-lab-key"] = h.key;
        const r = await fetch(h.url + "/api/doc/upload?name=" + encodeURIComponent(f.name), { method: "POST", headers, body: f });
        if (!r.ok) throw new Error(r.status === 415 ? "Đây không phải file PDF." : r.status === 401 ? "Helper từ chối key." : "Helper trả lời " + r.status + ".");
        const j = await r.json(); addMat(c, { k: "pdf", s: j.s, l: f.name.replace(/\.pdf$/i, "") });
      } catch (x) { msg(x instanceof TypeError ? "Không kết nối được helper. Chạy ask-claude.cmd trên máy tính rồi thử lại." : x.message); }
    });
    $("#wkUrl", box).focus();
  }
  function emptyMat(c) {
    c.mat = null; c.path = ""; c.page = 0; c.gen++;
    $("#wkView", c.main).innerHTML = `<div class="card wk-empty"><h3>Việc này chưa có tài liệu gắn sẵn</h3><p>Gắn tài liệu để đọc ngay tại đây: dán link PDF, arXiv hoặc YouTube, tải PDF của bạn lên, hoặc chọn file đã có trong <code>learn-lab/local</code>. Lần sau mở lại, app nhớ tài liệu và trang bạn dừng.</p>
      <p>Chưa biết bắt đầu từ đâu? Bấm <b>Học kèm Claude</b> và nhờ lên kế hoạch cho buổi học. Việc cần viết code thì dùng tab <b>Python</b>; việc cần chứng minh thì mở <b>Sổ tay</b>.</p></div>`;
    addForm(c, true);
  }

  function openMat(c, m) {
    c.mat = m; c.path = ""; c.page = 0; const gen = ++c.gen, host = $("#wkView", c.main);
    const it = item(c.task.id); if (it.sel !== m.s) { it.sel = m.s; touch(c.task.id); }
    drawMats(c);
    const out = (u, t) => `<a class="btn small" href="${esc(u)}" target="_blank" rel="noopener">${t || "Mở tab mới ↗"}</a>`;
    if (m.k === "yt") {
      const list = m.s.startsWith("list:"), src = "https://www.youtube-nocookie.com/embed/" + (list ? "videoseries?list=" + encodeURIComponent(m.s.slice(5)) : encodeURIComponent(m.s));
      host.innerHTML = `<div class="wk-yt"><iframe src="${esc(src)}" title="${esc(m.l)}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
        <p class="meta">Vừa xem vừa ghi: mở <b>Sổ tay</b> để viết tay hoặc gõ, tab <b>Python</b> để tự viết lại đoạn vừa học. ${out("https://www.youtube.com/" + (list ? "playlist?list=" + encodeURIComponent(m.s.slice(5)) : "watch?v=" + encodeURIComponent(m.s)), "Mở trên YouTube ↗")}</p>`;
    } else if (m.k === "page") {
      host.innerHTML = `<div class="wk-tb"><span class="meta">${esc(m.l)}</span><span class="wk-sp"></span>${out(m.s)}</div><iframe class="wk-frame" src="${esc(m.s)}" title="${esc(m.l)}"></iframe>`;
    } else if (m.k === "app") {
      host.innerHTML = `<div class="card wk-empty"><h3>${esc(m.l)}</h3><p>Phần này là một trang ngay trong app. Mở nó để học; nút quay lại của trình duyệt đưa bạn về bàn làm việc này, đồng hồ vẫn chạy.</p><p><a class="btn primary" href="${esc(m.s)}">Mở trong app →</a></p></div>`;
    } else if (m.k === "web") {
      host.innerHTML = `<p class="meta">Đang kiểm tra trang này có cho hiển thị trong app không…</p>`;
      const frame = note => { host.innerHTML = `<div class="wk-tb"><span class="meta">${esc(note || m.s)}</span><span class="wk-sp"></span>${out(m.s)}</div><iframe class="wk-frame" src="${esc(m.s)}" title="${esc(m.l)}" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-forms"></iframe>`; };
      RM().api("/api/doc/frame?u=" + encodeURIComponent(m.s)).then(r => {
        if (!alive(c) || gen !== c.gen) return;
        if (r.ok) return frame();
        host.innerHTML = `<div class="card wk-empty"><h3>${esc(m.l)}</h3><p>Trang này không cho phép hiển thị bên trong app khác (hoặc không phải trang web thường), nên phải mở ở tab riêng. Đồng hồ, sổ tay và Claude vẫn ở đây.</p><p>${out(m.s, "Mở tab mới ↗")} <button class="btn small" type="button" id="wkAsPdf">Thử mở như PDF</button></p></div>`;
        $("#wkAsPdf", host).addEventListener("click", () => openMat(c, Object.assign({}, m, { k: "pdf" })));
      }).catch(() => { if (alive(c) && gen === c.gen) frame("Không hỏi được helper; nếu khung dưới trống thì trang này không cho nhúng."); });
    } else if (m.k === "text") {
      host.innerHTML = `<p class="meta">Đang mở…</p>`;
      getDoc(m.s).then(d => { if (!alive(c) || gen !== c.gen) return; c.path = d.path; host.innerHTML = `<pre class="wk-text"></pre>`; host.firstChild.textContent = new TextDecoder().decode(d.buf); }).catch(e => { if (alive(c) && gen === c.gen) docError(c, m, e, host); });
    } else showPdf(c, m, gen, host);
  }
  function docError(c, m, e, host) {
    const web = webUrl(m.s), why = e && e.message === "401" ? "Helper từ chối key: dán lại địa chỉ helper trong Ask Claude › Helper address." : e && e.message === "415" ? "Địa chỉ này không trả về file PDF." : e && e.message === "404" ? "Không thấy file này trên máy tính." : e && /^\d+$/.test(e.message) ? "Helper không tải được tài liệu từ nguồn (mã " + e.message + ")." : e && e.lib ? "Không tải được trình đọc PDF (cần mạng ở lần đầu)." : "Không kết nối được helper. PDF được helper trên máy tính của bạn tải về rồi gửi tới app, nên cần chạy ask-claude.cmd (bản mới).";
    host.innerHTML = `<div class="card wk-empty"><h3>Chưa mở được tài liệu</h3><p>${esc(why)}</p><p><button class="btn primary" type="button" id="wkRetry">Thử lại</button> ${web ? `<a class="btn small" href="${esc(m.s)}" target="_blank" rel="noopener">Mở tab mới ↗</a>` : ""}</p></div>`;
    $("#wkRetry", host).addEventListener("click", () => openMat(c, m));
  }

  /* ---------- documents: from the helper, kept in the browser's cache so they open again offline ---------- */
  const docKey = src => "https://lab-docs.invalid/doc?src=" + encodeURIComponent(src);
  async function getDoc(src) {
    let cache = null; try { cache = window.caches ? await caches.open("lab-docs-v1") : null; } catch (e) { }
    if (cache) { try { const hit = await cache.match(docKey(src)); if (hit) return { buf: await hit.arrayBuffer(), path: hit.headers.get("x-lab-path") || "" }; } catch (e) { } }
    const h = window.LAB_HELPER(), headers = {}; if (h.key) headers["x-lab-key"] = h.key;
    const r = await fetch(h.url + "/api/doc?src=" + encodeURIComponent(src), { headers });
    if (!r.ok) throw new Error(String(r.status));
    let path = ""; try { path = decodeURI(r.headers.get("x-lab-path") || ""); } catch (e) { }
    const buf = await r.arrayBuffer();
    if (cache) { try { await cache.put(docKey(src), new Response(buf.slice(0), { headers: { "content-type": r.headers.get("content-type") || "application/pdf", "x-lab-path": path } })); } catch (e) { } }
    return { buf, path };
  }
  let pdfjsP = null;
  const pdfjs = () => pdfjsP || (pdfjsP = (async () => {
    if (!$("#wkPdfCss")) { const l = document.createElement("link"); l.id = "wkPdfCss"; l.rel = "stylesheet"; l.href = PDFJS + "web/pdf_viewer.css"; document.head.appendChild(l); }
    const lib = await import(PDFJS + "build/pdf.min.mjs");
    // a worker cannot be started from another site's address, so its code is fetched and started from a local blob
    try { const t = await (await fetch(PDFJS + "build/pdf.worker.min.mjs")).text(); lib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([t], { type: "text/javascript" })); } catch (e) { lib.GlobalWorkerOptions.workerSrc = PDFJS + "build/pdf.worker.min.mjs"; }
    return lib;
  })().catch(e => { pdfjsP = null; throw Object.assign(new Error("pdfjs"), { lib: true }); }));

  async function showPdf(c, m, gen, host) {
    const ok = () => alive(c) && gen === c.gen;
    host.innerHTML = `<p class="meta" id="wkLoad">Đang mở PDF… (lần đầu, helper tải file về máy tính của bạn; sách dày có thể mất một lúc)</p>`;
    let lib, d, doc;
    try { [lib, d] = await Promise.all([pdfjs(), getDoc(m.s)]); if (!ok()) return; doc = await lib.getDocument({ data: d.buf, cMapUrl: PDFJS + "cmaps/", cMapPacked: true, standardFontDataUrl: PDFJS + "standard_fonts/" }).promise; }
    catch (e) { if (ok()) docError(c, m, e, host); return; }
    if (!ok()) { doc.destroy(); return; }
    c.path = d.path; const N = doc.numPages, it0 = item(c.task.id);
    let zoom = Math.min(3, Math.max(0.5, load("lab-work-zoom", 1))), scale = 1, base = null, layoutGen = 0, page = Math.min(N, Math.max(1, it0.pos[m.s] || 1));
    host.innerHTML = `<div class="wk-tb"><button class="btn small" type="button" id="wkPrev" aria-label="Trang trước">‹</button><label class="wk-pg"><span class="sr">Trang</span><input type="number" id="wkPage" min="1" max="${N}" value="${page}" inputmode="numeric"> / ${N}</label><button class="btn small" type="button" id="wkNext" aria-label="Trang sau">›</button>
        <select id="wkOutline" aria-label="Mục lục" hidden><option value="">Mục lục…</option></select><span class="wk-sp"></span>
        <button class="btn small" type="button" id="wkZo" aria-label="Thu nhỏ">−</button><button class="btn small" type="button" id="wkZf" title="Vừa chiều ngang">Vừa khung</button><button class="btn small" type="button" id="wkZi" aria-label="Phóng to">＋</button>
        ${webUrl(m.s) ? `<a class="btn small" href="${esc(m.s)}" target="_blank" rel="noopener">↗</a>` : ""}</div>
      <div class="wk-pdf" id="wkPdf" tabindex="0"></div><p class="meta">Bôi đen một đoạn rồi bấm <b>Học kèm Claude</b> để hỏi về đúng đoạn đó. App nhớ trang bạn dừng.</p>`;
    const box = $("#wkPdf", host), slots = [];
    for (let i = 0; i < N; i++) { const s = document.createElement("div"); s.className = "wk-pp"; s.dataset.n = i + 1; box.appendChild(s); slots.push(s); }
    const p1 = await doc.getPage(1); if (!ok()) return; base = p1.getViewport({ scale: 1 });
    const rendered = new Set();
    async function render(n) {
      const s = slots[n - 1]; if (s.dataset.r) return; s.dataset.r = "1"; const lg = layoutGen;
      try {
        const pg = await doc.getPage(n), vp = pg.getViewport({ scale }), dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cv = document.createElement("canvas"); cv.width = Math.floor(vp.width * dpr); cv.height = Math.floor(vp.height * dpr); cv.style.width = vp.width + "px"; cv.style.height = vp.height + "px";
        await pg.render({ canvasContext: cv.getContext("2d"), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null }).promise;
        if (lg !== layoutGen || !ok()) { delete s.dataset.r; return; }
        const tl = document.createElement("div"); tl.className = "textLayer";
        s.style.width = vp.width + "px"; s.style.height = vp.height + "px"; s.replaceChildren(cv, tl); rendered.add(n);
        try { await new lib.TextLayer({ textContentSource: pg.streamTextContent(), container: tl, viewport: vp }).render(); } catch (e) { }
        if (rendered.size > 12) { const far = [...rendered].sort((a, b) => Math.abs(b - page) - Math.abs(a - page))[0]; if (Math.abs(far - page) > 4) { slots[far - 1].replaceChildren(); delete slots[far - 1].dataset.r; rendered.delete(far); } }
      } catch (e) { delete s.dataset.r; }
    }
    const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) render(+e.target.dataset.n); }); }, { root: box, rootMargin: "700px 0px" });
    const goto = (n, smooth) => { n = Math.min(N, Math.max(1, n | 0)); box.scrollTo({ top: slots[n - 1].offsetTop - 6, behavior: smooth ? "smooth" : "auto" }); };
    function layout() {
      layoutGen++; scale = Math.max(0.2, (box.clientWidth - 18) / base.width) * zoom;
      box.style.setProperty("--scale-factor", scale); box.style.setProperty("--total-scale-factor", scale); box.style.setProperty("--user-unit", 1);
      rendered.clear(); slots.forEach(s => { s.replaceChildren(); delete s.dataset.r; s.style.width = base.width * scale + "px"; s.style.height = base.height * scale + "px"; io.unobserve(s); });
      goto(page); slots.forEach(s => io.observe(s));
    }
    let raf = 0, saveT = null;
    box.addEventListener("scroll", () => { if (raf) return; raf = requestAnimationFrame(() => {
      raf = 0; const y = box.scrollTop + box.clientHeight * 0.35; let lo = 0, hi = N - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (slots[mid].offsetTop <= y) lo = mid; else hi = mid - 1; }
      if (lo + 1 !== page) { page = lo + 1; c.page = page; const inp = $("#wkPage", host); if (inp && document.activeElement !== inp) inp.value = page; clearTimeout(saveT); saveT = setTimeout(() => { if (item(c.task.id).pos[m.s] !== page) { item(c.task.id).pos[m.s] = page; touch(c.task.id); } }, 1500); }
    }); });
    c.page = page;
    $("#wkPrev", host).addEventListener("click", () => goto(page - 1)); $("#wkNext", host).addEventListener("click", () => goto(page + 1));
    const pin = $("#wkPage", host); pin.addEventListener("change", () => goto(+pin.value || 1)); pin.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); goto(+pin.value || 1); pin.blur(); } });
    const setZoom = z => { zoom = Math.min(3, Math.max(0.5, Math.round(z * 100) / 100)); save("lab-work-zoom", zoom); layout(); };
    $("#wkZo", host).addEventListener("click", () => setZoom(zoom / 1.2)); $("#wkZi", host).addEventListener("click", () => setZoom(zoom * 1.2)); $("#wkZf", host).addEventListener("click", () => setZoom(1));
    box.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); goto(page + 1); } else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); goto(page - 1); } });
    let rw = box.clientWidth; const ro = new ResizeObserver(() => { if (!ok()) { ro.disconnect(); io.disconnect(); doc.destroy(); return; } if (Math.abs(box.clientWidth - rw) > 12) { rw = box.clientWidth; layout(); } }); ro.observe(box);
    layout();
    doc.getOutline().then(ol => {
      if (!ol || !ol.length || !ok()) return; const sel = $("#wkOutline", host), flat = [];
      const walk = (xs, d) => xs.forEach(x => { if (flat.length < 400) { flat.push({ t: "  ".repeat(d) + x.title, dest: x.dest }); if (d < 1 && x.items) walk(x.items, d + 1); } }); walk(ol, 0);
      sel.insertAdjacentHTML("beforeend", flat.map((x, i) => `<option value="${i}">${esc(x.t.replace(/ /g, "\u00a0").slice(0, 90))}</option>`).join("")); sel.hidden = false;
      sel.addEventListener("change", async () => { const x = flat[+sel.value]; sel.value = ""; if (!x) return; try { const dest = typeof x.dest === "string" ? await doc.getDestination(x.dest) : x.dest; if (dest && dest[0]) goto((await doc.getPageIndex(dest[0])) + 1); } catch (e) { } });
    }).catch(() => { });
  }

  /* ---------- Python in the browser (Pyodide in a worker: Stop simply ends the worker) ---------- */
  const PY_WORKER = `importScripts("${PYODIDE}pyodide.js");
let py = null;
const ready = (async () => { py = await loadPyodide({ indexURL: "${PYODIDE}", env: { MPLBACKEND: "Agg" } });
  py.setStdout({ batched: s => postMessage({ t: "out", s: s + "\\n" }) }); py.setStderr({ batched: s => postMessage({ t: "log", s: s + "\\n" }) }); postMessage({ t: "ready" }); })();
onmessage = async e => {
  try {
    await ready; const code = e.data.code;
    await py.loadPackagesFromImports(code, { messageCallback: m => postMessage({ t: "info", s: m }) });
    const r = await py.runPythonAsync(code);
    if (r !== undefined) { let s; try { s = py.globals.get("repr")(r); } catch (x) { s = String(r); } postMessage({ t: "out", s: s + "\\n" }); if (r && r.destroy) try { r.destroy(); } catch (x) { } }
    const figs = py.runPython("import sys\\n_lab_f = []\\nif 'matplotlib.pyplot' in sys.modules:\\n    import io, base64\\n    _p = sys.modules['matplotlib.pyplot']\\n    for _n in _p.get_fignums():\\n        _b = io.BytesIO(); _p.figure(_n).savefig(_b, format='png', dpi=110, bbox_inches='tight'); _lab_f.append(base64.b64encode(_b.getvalue()).decode())\\n    _p.close('all')\\n_lab_f");
    for (const f of figs.toJs()) postMessage({ t: "img", s: f }); figs.destroy();
  } catch (x) { postMessage({ t: "err", s: String((x && x.message) || x) + "\\n" }); }
  postMessage({ t: "done" });
};`;
  let pyW = null, pyBusy = false, pyReady = false;
  function killPy(quiet) { if (pyW && (pyBusy || !quiet)) { pyW.terminate(); pyW = null; pyReady = false; } pyBusy = false; }
  function drawPy(c) {
    const host = $("#wkPy", c.main); if (!host || host.dataset.on) return; host.dataset.on = "1";
    const id = c.task.id;
    host.innerHTML = `<div class="wk-tb"><button class="btn primary" type="button" id="pyRun">▶ Chạy</button><button class="btn small" type="button" id="pyStop" disabled>■ Dừng</button><button class="btn small" type="button" id="pyClear">Xoá kết quả</button><span class="wk-sp"></span><span class="meta" id="pyState">Python chạy ngay trong trình duyệt</span></div>
      <textarea id="pyCode" class="wk-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code Python" placeholder="# Ctrl+Enter để chạy. Biến được giữ giữa các lần chạy, như một notebook.&#10;import numpy as np&#10;x = np.random.randn(1000)&#10;x.mean(), x.std()"></textarea>
      <div class="wk-out" id="pyOut" aria-live="polite"></div>
      <p class="meta">Có sẵn numpy, pandas, scipy, matplotlib, scikit-learn, statsmodels (tải khi bạn import; lần đầu khoảng 10–30 MB). Không có PyTorch, GPU hay truy cập file trên máy: việc cần các thứ đó vẫn phải chạy trên máy của bạn. Code của từng việc được lưu và đồng bộ.</p>`;
    const ta = $("#pyCode", host), out = $("#pyOut", host), state = t => { $("#pyState", host).textContent = t; };
    ta.value = item(id).code; let saveT = null;
    ta.addEventListener("input", () => { clearTimeout(saveT); saveT = setTimeout(() => { item(id).code = ta.value; touch(id); }, 800); });
    const put = (cls, s) => { let last = out.lastElementChild; if (!last || last.className !== cls || cls === "img") { last = document.createElement(cls === "img" ? "img" : "pre"); last.className = cls; out.appendChild(last); } if (cls === "img") { last.src = "data:image/png;base64," + s; last.alt = "Hình matplotlib"; } else last.textContent += s; out.scrollTop = out.scrollHeight; };
    const busy = b => { pyBusy = b; $("#pyRun", host).disabled = b; $("#pyStop", host).disabled = !b; };
    function run() {
      const code = ta.value; if (!code.trim() || pyBusy) return;
      item(id).code = code; touch(id);
      if (!pyW) {
        try { pyW = new Worker(URL.createObjectURL(new Blob([PY_WORKER], { type: "text/javascript" }))); } catch (e) { put("err", "Trình duyệt không cho chạy Python ở đây.\n"); return; }
        pyReady = false; state("Đang tải Python (lần đầu khoảng 10 MB)…");
      } else state("Đang chạy…");
      const w = pyW; busy(true); const sep = document.createElement("hr"); if (out.childElementCount) out.appendChild(sep);
      w.onmessage = e => { const m = e.data;
        if (m.t === "ready") { pyReady = true; state("Đang chạy…"); } else if (m.t === "info") state(m.s.slice(0, 80)); else if (m.t === "out") put("out", m.s); else if (m.t === "err") put("err", m.s); else if (m.t === "log") put("log", m.s); else if (m.t === "img") put("img", m.s);
        else if (m.t === "done") { busy(false); state("Xong · Python sẵn sàng"); } };
      w.onerror = () => { put("err", "Không tải được Python (cần mạng ở lần đầu).\n"); busy(false); pyW = null; state("Lỗi"); };
      w.postMessage({ code });
    }
    $("#pyRun", host).addEventListener("click", run);
    $("#pyStop", host).addEventListener("click", () => { if (pyW) pyW.terminate(); pyW = null; pyReady = false; busy(false); put("err", "Đã dừng. Python sẽ khởi động lại ở lần chạy sau; các biến đã mất.\n"); state("Đã dừng"); });
    $("#pyClear", host).addEventListener("click", () => { out.innerHTML = ""; });
    ta.addEventListener("keydown", e => {
      e.stopPropagation();
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
      else if (e.key === "Tab" && !e.shiftKey && !e.altKey && !e.ctrlKey) { e.preventDefault(); const a = ta.selectionStart, b = ta.selectionEnd; ta.setRangeText("    ", a, b, "end"); ta.dispatchEvent(new Event("input")); }
      else if (e.key === "Enter" && !e.shiftKey) { const a = ta.selectionStart, line = ta.value.slice(ta.value.lastIndexOf("\n", a - 1) + 1, a), ind = (line.match(/^[ \t]*/) || [""])[0] + (/:\s*$/.test(line) ? "    " : ""); if (ind) { e.preventDefault(); ta.setRangeText("\n" + ind, a, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); } }
    });
  }

  window.LAB_WORK = { view, refresh };
})();
