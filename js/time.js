/* Study time: counts the minutes this site is in front of you and in use, per day and per area, and draws the year grid
   of the Progress page. A minute counts while the page is visible and something happened (scroll, key, pointer) in the last
   5 minutes; a video in the page may run 90 minutes without a touch, another embedded page 20. Two open windows of one
   browser count once. Kept in Store.time as "YYYY-MM-DD|device" -> {s: seconds, a: {area: seconds}}: each device
   writes only its own entries, so days add up over synced devices. Private: devices and helper only.
   The two books load this file too (their book.js); without the store they leave their seconds in QKEY for the app. */
(function () {
  "use strict";
  if (window.top !== window) return;   // inside the app's own reader: the app counts
  const TICK = 15e3, FLUSH = 60e3, IDLE = 5 * 60e3, VIDEO = 90 * 60e3, FRAME = 20 * 60e3, QKEY = "lab-time-queue", LKEY = "lab-time-lease";
  const me = Math.random().toString(36).slice(2), pad = n => String(n).padStart(2, "0");
  const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const book = (location.pathname.match(/\/(stochastic-notes|intraday-book)\//) || [])[1];
  function areaNow() {
    if (!window.Store) return "book/" + (book || "other");
    const [a, b] = (location.hash || "#/").slice(2).split("/");
    return a === "m" ? "m/" + b : a || "home";
  }
  let area = areaNow(), last = Date.now(), act = last, flushed = last, leaseT = 0, shown = document.visibilityState === "visible", acc = {};

  function lease(take) {   // only one visible window of this browser counts: the one used last
    const now = Date.now(), l = get(LKEY);
    if (!take && l && l.id !== me && now - l.t < 40e3) return false;
    set(LKEY, { id: me, t: now }); return true;
  }
  function settle() {   // add the time since the last look
    const now = Date.now(), dt = Math.max(0, Math.min(now - last, 2 * TICK)); last = now;
    if (!shown || !dt || area === "fit" || area === "meet") return;   // the training plan and the board are not study time
    const f = document.activeElement, limit = f && f.tagName === "IFRAME" ? (f.closest(".wk-yt") ? VIDEO : FRAME) : IDLE;
    if (now - act > limit || !lease()) return;
    const k = ymd(new Date(now)) + "|" + area; acc[k] = (acc[k] || 0) + dt;
  }
  function flush() {
    flushed = Date.now(); const q = {};
    for (const k of Object.keys(acc)) { const s = Math.floor(acc[k] / 1000); if (s) { q[k] = s; acc[k] -= s * 1000; } if (!acc[k]) delete acc[k]; }
    if (!Object.keys(q).length) return;
    if (window.Store) window.Store.addTime(q);
    else { const o = get(QKEY) || {}; for (const k of Object.keys(q)) o[k] = (o[k] || 0) + q[k]; set(QKEY, o); }
  }
  function drain() { const q = window.Store && get(QKEY); if (q) { try { localStorage.removeItem(QKEY); } catch (e) { return; } window.Store.addTime(q); } }
  const used = () => { const now = Date.now(); act = now; if (now - leaseT > 5e3) { leaseT = now; lease(true); } };
  ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"].forEach(e => addEventListener(e, used, { passive: true, capture: true }));
  addEventListener("blur", () => setTimeout(() => { const f = document.activeElement; if (f && f.tagName === "IFRAME") used(); }, 0));   // clicked into a video or an embedded page
  addEventListener("hashchange", () => { settle(); area = areaNow(); used(); }, true);
  // capture: before the store's own listeners, which write what is pending
  addEventListener("visibilitychange", () => {
    settle(); shown = document.visibilityState === "visible"; last = Date.now();
    if (shown) { used(); drain(); } else { flush(); const l = get(LKEY); if (l && l.id === me) set(LKEY, null); }
  }, true);
  addEventListener("pagehide", () => { settle(); flush(); }, true);
  addEventListener("pageshow", () => { last = Date.now(); });
  setInterval(() => { settle(); if (Date.now() - flushed >= FLUSH) flush(); }, TICK);
  if (shown) used();
  if (!window.Store) return;
  drain();

  /* ---------- the year grid ---------- */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), DAY = "Mon Tue Wed Thu Fri Sat Sun".split(" ");
  const NAMES = { roadmap: "Roadmap", desk: "Macro desk", review: "Review", notes: "Notes", materials: "Materials", mat: "Materials", lab: "Prediction labs", feed: "Weekly digest", ideas: "Ideas", mistakes: "Mistakes", "book/stochastic-notes": "Stochastic notes", "book/intraday-book": "Intraday book" };
  const wd = d => (d.getDay() + 6) % 7, plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const dur = s => { const m = Math.round(s / 60); return m < 1 ? (s > 0 ? "under 1 min" : "0 min") : m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + m % 60 + " min" : ""); };
  const level = s => s < 1 ? 0 : s < 900 ? 1 : s < 2700 ? 2 : s < 5400 ? 3 : 4;
  function days() {   // date -> {s, a}, all devices added up
    const o = {};
    for (const [k, e] of Object.entries(window.Store.load().time)) {
      const d = k.split("|")[0]; if (!/^\d{4}-\d\d-\d\d$/.test(d) || !e || !(e.s > 0)) continue;
      const x = o[d] = o[d] || { s: 0, a: {} }; x.s += e.s;
      for (const [a, s] of Object.entries(e.a || {})) if (s > 0) x.a[a] = (x.a[a] || 0) + s;
    }
    return o;
  }
  let sel = null, subj = () => "";
  const nice = d => { const [y, m, n] = d.split("-").map(Number); return DAY[wd(new Date(y, m - 1, n))] + " " + n + " " + MON[m - 1] + " " + y; };
  function parts(x) { const g = {}; for (const [a, s] of Object.entries(x.a)) { const n = a.startsWith("m/") ? subj(a.slice(2)) || "Lessons" : NAMES[a] || "Other pages"; g[n] = (g[n] || 0) + s; } return Object.entries(g).sort((a, b) => b[1] - a[1]); }
  function detail(D, old, d) {
    const x = D[d]; if (x) return `<b>${esc(nice(d))}: ${dur(x.s)}</b> · ${parts(x).map(([n, s]) => esc(n) + " " + dur(s)).join(" · ")}`;
    return `<b>${esc(nice(d))}:</b> ${old[d] ? "studied, before time was recorded" : "no study time"}`;
  }
  function panel(host, subjOf) {
    if (subjOf) subj = subjOf;
    const D = days(), old = window.Store.load().days, now = new Date(), today = ymd(now), first = plus(now, -wd(now) - 52 * 7);
    const sum = n => { let s = 0; for (let i = 0; i < n; i++) s += (D[ymd(plus(now, -i))] || { s: 0 }).s; return s; };
    if (!sel || sel > today || sel < ymd(first)) sel = today;
    const had = host.contains(document.activeElement) && document.activeElement.dataset.d, box = host.querySelector(".heat"), left = box ? box.scrollLeft : null, open = !!host.querySelector("details[open]");
    let months = "", cells = "", total = 0, n = 0, prev = -1;
    for (let w = 0; w < 53; w++) {
      const m = plus(first, w * 7).getMonth(); if (m !== prev) { if (w < 52 && plus(first, (w + 2) * 7).getMonth() === m) months += `<span style="grid-column:${w + 2}">${MON[m]}</span>`; prev = m; }
      for (let k = 0; k < 7; k++) {
        const d = ymd(plus(first, w * 7 + k)); if (d > today) continue;
        const x = D[d]; if (x) { total += x.s; n++; }
        cells += `<button type="button" data-d="${d}" class="l${x ? level(x.s) : 0}${!x && old[d] ? " was" : ""}" style="grid-area:${k + 2}/${w + 2}" tabindex="${d === sel ? 0 : -1}" aria-pressed="${d === sel}" aria-label="${esc(nice(d))}: ${x ? dur(x.s) : old[d] ? "studied, time not recorded" : "no study time"}"></button>`;
      }
    }
    const rows = Object.keys(D).sort().reverse().slice(0, 60);
    host.innerHTML = `<h2 class="section-h">Study time</h2><div class="card">
      <div class="rm-stats"><div><b>${dur((D[today] || { s: 0 }).s)}</b><span>Today</span></div><div><b>${dur(sum(wd(now) + 1))}</b><span>This week</span></div><div><b>${dur(sum(30))}</b><span>Last 30 days</span></div><div><b>${dur(total)}</b><span>Last 12 months, ${n} day${n === 1 ? "" : "s"}</span></div></div>
      <div class="heat" role="group" aria-label="Study time per day, last 12 months">${months}${[0, 2, 4].map(k => `<i style="grid-area:${k + 2}/1">${DAY[k]}</i>`).join("")}${cells}</div>
      <div class="heat-foot"><p class="heat-day" aria-live="polite">${detail(D, old, sel)}</p><p class="heat-key"><span>None</span><i class="l0"></i><i class="l1"></i>&lt;15<i class="l2"></i>15–45<i class="l3"></i>45–90<i class="l4"></i><span>90+ min</span><i class="l0 was"></i><span>studied, time not recorded</span></p></div>
      <p class="meta">Counted while this site is open in front of you and in use: it pauses 5 minutes after the last scroll, key or touch (a playing video may run longer). Every synced device adds to the day.</p>
      ${rows.length ? `<details${open ? " open" : ""}><summary>As a table</summary><div class="tbl"><table><thead><tr><th>Day</th><th>Time</th><th>On</th></tr></thead><tbody>${rows.map(d => `<tr><td>${esc(nice(d))}</td><td>${dur(D[d].s)}</td><td>${parts(D[d]).map(([a, s]) => esc(a) + " " + dur(s)).join(" · ")}</td></tr>`).join("")}</tbody></table></div></details>` : ""}</div>`;
    const heat = host.querySelector(".heat"), line = host.querySelector(".heat-day"), cell = d => heat.querySelector(`[data-d="${d}"]`);
    heat.scrollLeft = left == null ? heat.scrollWidth : left;
    const pick = (d, focus) => { const a = cell(sel), b = cell(d); if (!b) return; a.tabIndex = -1; a.setAttribute("aria-pressed", "false"); sel = d; b.tabIndex = 0; b.setAttribute("aria-pressed", "true"); line.innerHTML = detail(D, old, d); if (focus) b.focus(); };
    heat.addEventListener("click", e => { const d = e.target.dataset.d; if (d) pick(d); });
    heat.addEventListener("pointerover", e => { if (e.pointerType === "mouse") line.innerHTML = detail(D, old, e.target.dataset.d || sel); });
    heat.addEventListener("pointerleave", () => { line.innerHTML = detail(D, old, sel); });
    heat.addEventListener("keydown", e => { const s = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!s) return; e.preventDefault(); const [y, m, n] = sel.split("-").map(Number); pick(ymd(new Date(y, m - 1, n + s)), true); });
    if (had && cell(had)) cell(had).focus({ preventScroll: true });
  }
  window.LAB_TIME = { panel, flush: () => { settle(); flush(); } };
})();
