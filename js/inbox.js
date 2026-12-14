/* Idea inbox: capture a passing idea from any page (the 💡 button in the top bar, or the "i" key), review it later in the
   Idea Lab (#/ideas): status, how you would do it, the smallest next step, a Socratic discussion with Claude, or promote it
   to a hypothesis card. Private: stored on this device (localStorage) and synced through the local helper
   (tools/ask-server.mjs, /api/inbox/state), last writer wins per idea; deletions are kept as time-stamped marks so they
   reach your other devices. Never in the repo. */
(function () {
  "use strict";
  const SKEY = "lab-inbox-v1";
  const STATUS = [["new", "New"], ["thinking", "Thinking"], ["todo", "Will do"], ["done", "Done"], ["dropped", "Dropped"]];
  const ACTIVE = ["new", "thinking", "todo"];
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const now = () => Date.now();
  const ymd = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const newId = () => "i" + now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---------- state + sync ---------- */
  const load = () => { try { const v = JSON.parse(localStorage.getItem(SKEY)); return v && typeof v === "object" && v.items ? v : null; } catch (e) { return null; } };
  let S = load() || { items: {} }, timer = null, syncing = false, again = false, status = "";
  const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) { } };
  const helper = () => (window.LAB_HELPER && window.LAB_HELPER()) || { url: "http://127.0.0.1:8787", key: "" };
  function merge(a, b) {
    const o = { items: Object.assign({}, a.items) };
    for (const [k, v] of Object.entries((b || {}).items || {})) { const w = o.items[k]; if (!w || (v.del && !w.del) || ((v.t || 0) > (w.t || 0) && !w.del)) o.items[k] = v; }   // same rule as the helper
    return o;
  }
  async function sync() {
    if (syncing) { again = true; return; }
    syncing = true;
    do {
      again = false;
      const h = helper(), headers = { "content-type": "application/json" }; if (h.key) headers["x-lab-key"] = h.key;
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
      try {
        const r = await fetch(h.url + "/api/inbox/state", { method: "POST", headers, body: JSON.stringify(S), signal: ctl.signal });
        if (!r.ok) throw new Error(String(r.status));
        const before = JSON.stringify(S);
        S = merge(S, (await r.json()).state); persist(); setStatus("Synced through the helper");
        if (JSON.stringify(S) !== before) refresh();
      } catch (e) { setStatus(e.message === "401" ? "The helper refused the key: paste the helper address again in Ask Claude › Helper address" : "Helper not reachable: saved on this device, will sync when the helper runs"); }
      finally { clearTimeout(tm); }
    } while (again);
    syncing = false;
  }
  const setStatus = t => { status = t; const el = $("#ibStatus"); if (el) el.textContent = t; };
  const changed = () => { persist(); clearTimeout(timer); timer = setTimeout(sync, 700); };
  const live = () => Object.entries(S.items).filter(([, x]) => !x.del);
  function touch(id, patch) { const x = S.items[id]; if (!x) return; Object.assign(x, patch, { t: now() }); changed(); }

  /* ---------- quick capture (any page) ---------- */
  const pageTitle = () => { const h = $("main h1"); return (h ? h.textContent : document.title).trim().slice(0, 160); };
  function capture() {
    const dlg = $("#ibDlg"); if (!dlg) return;
    $("#ibFrom").textContent = pageTitle() ? "From: " + pageTitle() : "";
    $("#ibText").value = ""; $("#ibTags").value = "";
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    setTimeout(() => $("#ibText").focus(), 30);
  }
  function save() {
    const text = $("#ibText").value.trim(); if (!text) { $("#ibText").focus(); return; }
    const id = newId(), t = now();
    S.items[id] = { t, c: t, text: text.slice(0, 8000), tags: $("#ibTags").value.trim().slice(0, 200), status: "new", plan: "", next: "", from: { h: location.hash.slice(0, 300), title: pageTitle() } };
    changed(); close(); toast("Idea saved · review it in Idea Lab"); refresh();
  }
  function close() { const d = $("#ibDlg"); if (d.close) d.close(); else d.removeAttribute("open"); }
  function toast(t) {
    let el = $("#ibToast"); if (!el) { el = document.createElement("div"); el.id = "ibToast"; el.className = "ib-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.innerHTML = `${esc(t)} <a href="#/ideas">Open</a>`; el.classList.add("on"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 3500);
  }

  /* ---------- inbox section inside the Idea Lab ---------- */
  let host = null, opts = {}, filter = "active", query = "";
  function mount(el, o) { host = el; opts = o || {}; render(); sync(); }
  function refresh() { if (host && document.body.contains(host) && !host.contains(document.activeElement)) render(); }
  const matches = x => (filter === "active" ? ACTIVE.includes(x.status) : filter === "all" ? true : x.status === filter) &&
    (!query || (x.text + " " + x.plan + " " + x.next + " " + x.tags).toLowerCase().includes(query.toLowerCase()));
  function render() {
    if (!host) return;
    const all = live(), items = all.filter(([, x]) => matches(x)).sort((a, b) => (b[1].c || 0) - (a[1].c || 0));
    const count = s => all.filter(([, x]) => s === "active" ? ACTIVE.includes(x.status) : s === "all" || x.status === s).length;
    const stale = all.filter(([, x]) => x.status === "new" && now() - (x.c || 0) > 7 * 864e5).length;
    const tabs = [["active", "Open"]].concat(STATUS, [["all", "All"]]);
    host.innerHTML = `<div class="pane-h"><h2 class="section-h">Inbox <span class="meta">(${count("active")} open)</span></h2>
        <span class="row"><button class="btn primary" type="button" data-ib="new">💡 Capture an idea</button>${all.length ? `<button class="btn small" type="button" data-ib="md">Export Markdown</button>` : ""}</span></div>
      <p class="meta">Catch it now, think later. Press <kbd>i</kbd> or the 💡 button on any page. Private: this device and your helper only. <span id="ibStatus">${esc(status)}</span></p>
      ${stale ? `<p class="ib-nudge">${stale} idea${stale > 1 ? "s have" : " has"} waited more than a week. Pick one: write how you would test it, or drop it.</p>` : ""}
      ${all.length ? `<div class="ib-bar"><div class="ib-tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" aria-selected="${filter === k}" data-f="${k}">${l} <span class="meta">${count(k)}</span></button>`).join("")}</div>
        <input type="search" id="ibQ" placeholder="Search ideas…" value="${esc(query)}" aria-label="Search ideas"></div>` : ""}
      <div id="ibList">${items.map(([id, x]) => card(id, x)).join("") || `<p class="meta">${all.length ? "Nothing here." : "Empty. The next time something crosses your mind while reading, press i."}</p>`}</div>`;
  }
  function card(id, x) {
    const open = x.plan || x.next || x.status === "thinking" || x.status === "todo";
    return `<article class="ib-item" data-id="${id}" data-status="${esc(x.status)}">
      <header><span class="meta">${ymd(x.c || x.t)}${x.from && x.from.title ? ` · from <a href="${esc(x.from.h || "#/")}">${esc(x.from.title)}</a>` : ""}</span>
        <select data-k="status" aria-label="Status">${STATUS.map(([k, l]) => `<option value="${k}"${x.status === k ? " selected" : ""}>${l}</option>`).join("")}</select></header>
      <textarea data-k="text" rows="${Math.min(8, Math.max(2, Math.ceil((x.text || "").length / 90)))}" aria-label="Idea">${esc(x.text)}</textarea>
      <input data-k="tags" value="${esc(x.tags || "")}" placeholder="tags, e.g. text-alpha, macro" aria-label="Tags">
      <details${open ? " open" : ""}><summary>How would I do it?</summary>
        <label class="notes">Approach: data, method, the quickest test that could kill it<textarea data-k="plan" rows="3">${esc(x.plan || "")}</textarea></label>
        <label class="notes">Smallest next step (under an hour)<textarea data-k="next" rows="2">${esc(x.next || "")}</textarea></label></details>
      <div class="row"><button class="btn small" type="button" data-ib="disc">Think it through with Claude</button><button class="btn small" type="button" data-ib="hyp">→ Hypothesis card</button><button class="btn small bad" type="button" data-ib="del">Delete</button></div></article>`;
  }
  function markdown() {
    const all = live().sort((a, b) => (b[1].c || 0) - (a[1].c || 0));
    return STATUS.map(([k, l]) => { const g = all.filter(([, x]) => x.status === k); return g.length ? `### ${l}\n\n` + g.map(([, x]) => `- **${ymd(x.c || x.t)}** ${x.text.replace(/\n+/g, " ")}${x.tags ? ` _(${x.tags})_` : ""}${x.plan ? `\n  - How: ${x.plan.replace(/\n+/g, " ")}` : ""}${x.next ? `\n  - Next: ${x.next.replace(/\n+/g, " ")}` : ""}`).join("\n") + "\n" : ""; }).join("\n");
  }
  function download(name, text) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }

  function bindHost(e) {
    const t = e.target, it = t.closest && t.closest("[data-id]"), id = it && it.dataset.id;
    if (e.type === "click") {
      const f = t.closest("[data-f]"); if (f) { filter = f.dataset.f; render(); return; }
      const b = t.closest("[data-ib]"); if (!b) return;
      const a = b.dataset.ib, x = id && S.items[id];
      if (a === "new") capture();
      else if (a === "md") download("idea-inbox-" + ymd(now()) + ".md", "# Idea inbox — " + ymd(now()) + "\n\n" + markdown());
      else if (a === "del" && x && confirm("Delete this idea?")) { touch(id, { del: true, text: "", plan: "", next: "", tags: "" }); render(); }
      else if (a === "hyp" && x && opts.toHyp) { opts.toHyp(x.text, x.plan); if (x.status === "new") touch(id, { status: "thinking" }); }
      else if (a === "disc" && x && window.LAB_ASK) window.LAB_ASK.discuss({ kind: "idea", id, title: x.text.replace(/\s+/g, " ").slice(0, 80),
        state: () => { const y = S.items[id] || x; return { revealed: "everything (a private idea, nothing hidden)", where: "status " + y.status, notes: `Idea: ${y.text}${y.tags ? `\nTags: ${y.tags}` : ""}${y.plan ? `\nHow they would do it: ${y.plan}` : ""}${y.next ? `\nNext step: ${y.next}` : ""}` }; } });
    } else if (e.type === "input" && id && t.dataset.k && t.dataset.k !== "status") { if (t.id !== "ibQ") touch(id, { [t.dataset.k]: t.value.slice(0, t.dataset.k === "plan" ? 20000 : 8000) }); }
    else if (e.type === "change" && id && t.dataset.k === "status") { touch(id, { status: t.value }); it.dataset.status = t.value; }
  }

  function boot() {
    const tools = $(".bar .tools");
    if (tools) tools.insertAdjacentHTML("afterbegin", `<button id="ibBtn" class="icon-btn" type="button" aria-label="Capture an idea" title="Capture an idea (i)">💡</button>`);
    document.body.insertAdjacentHTML("beforeend", `<dialog id="ibDlg" class="ib-dlg" aria-label="Capture an idea"><form method="dialog" id="ibForm">
      <h3>💡 New idea</h3><p class="meta" id="ibFrom"></p>
      <textarea id="ibText" rows="5" placeholder="Write it down before it goes. Half a sentence is fine.  (Ctrl+Enter to save)"></textarea>
      <input id="ibTags" placeholder="tags (optional)" aria-label="Tags">
      <div class="row"><span class="meta">Private: this device and your helper.</span><button class="btn" type="button" id="ibCancel">Cancel</button><button class="btn primary" type="submit" id="ibSave">Save</button></div></form></dialog>`);
    $("#ibBtn") && $("#ibBtn").addEventListener("click", capture);
    $("#ibForm").addEventListener("submit", e => { e.preventDefault(); save(); });
    $("#ibCancel").addEventListener("click", close);
    $("#ibDlg").addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(); } e.stopPropagation(); });
    document.addEventListener("keydown", e => {
      if (e.key !== "i" || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
      if (document.body.classList.contains("nb-open") || $("#ibDlg").open) return;
      const ask = $("#askPanel"); if (ask && !ask.hidden && ask.contains(document.activeElement)) return;
      e.preventDefault(); capture();
    });
    document.addEventListener("click", e => { if (host && host.contains(e.target)) bindHost(e); });
    document.addEventListener("input", e => { if (host && host.contains(e.target)) { if (e.target.id === "ibQ") { query = e.target.value; const p = e.target.selectionStart; render(); const q = $("#ibQ"); if (q) { q.focus(); q.setSelectionRange(p, p); } } else bindHost(e); } });
    document.addEventListener("change", e => { if (host && host.contains(e.target)) bindHost(e); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sync(); });
    addEventListener("online", sync);
    if (Object.keys(S.items).length) sync();
  }
  window.LAB_INBOX = { mount, markdown, capture, count: () => live().filter(([, x]) => ACTIVE.includes(x.status)).length,
    stale: () => live().filter(([, x]) => x.status === "new" && now() - (x.c || 0) > 7 * 864e5).length };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
