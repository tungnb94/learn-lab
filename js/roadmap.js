/* Roadmap tab (#/roadmap). The page code is public; the roadmap itself is private:
   it is served by the local helper (tools/ask-server.mjs) from learn-lab/local/roadmap/content.json,
   which is never committed. Progress (start date, ticks, weekly logs) is stored on this device and
   synced through the same helper as the notebook, last writer wins per entry. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const CKEY = "lab-rm-content", SKEY = "lab-rm-state", TABS = [["today", "Hôm nay"], ["plan", "Lộ trình & cổng"], ["log", "Nhật ký tuần"], ["week", "Khung tuần"], ["career", "Nghề nghiệp"], ["res", "Tài liệu"]];
  const helper = () => (window.LAB_HELPER && window.LAB_HELPER()) || { url: "http://127.0.0.1:8787", key: "" };
  async function api(p, opt) {
    opt = opt || {}; const h = helper(), headers = Object.assign({}, opt.headers); if (h.key) headers["x-lab-key"] = h.key;
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
    try { const r = await fetch(h.url + p, Object.assign({}, opt, { headers, signal: ctl.signal })); if (!r.ok) throw new Error(String(r.status)); return await r.json(); }
    finally { clearTimeout(tm); }
  }
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

  /* ---------- state ---------- */
  const blank = () => ({ start: { v: null, t: 0 }, done: {}, logs: {}, days: {}, move: {} });
  let C = load(CKEY, null), S = Object.assign(blank(), load(SKEY, {})), status = "", syncTimer = null, syncing = false, again = false;
  const now = () => Date.now();
  function merge(a, b) {
    const o = { start: (b.start && b.start.t > a.start.t) ? b.start : a.start, done: Object.assign({}, a.done), logs: Object.assign({}, a.logs), days: Object.assign({}, a.days), move: Object.assign({}, a.move) };
    for (const f of ["days", "move"]) for (const [k, d] of Object.entries(b[f] || {})) if (!o[f][k] || d.t > o[f][k].t) o[f][k] = d;   // an older helper drops these two: the device copy is kept
    for (const [k, d] of Object.entries(b.done || {})) if (!o.done[k] || d.t > o.done[k].t) o.done[k] = d;
    for (const [k, l] of Object.entries(b.logs || {})) if (!o.logs[k] || l.t > o.logs[k].t) o.logs[k] = l;
    return o;
  }
  const setStatus = t => { status = t; const el = $("#rmStatus"); if (el) el.textContent = t; };
  async function sync() {
    if (syncing) { again = true; return; }
    syncing = true;
    do {
      again = false;
      try { const r = await api("/api/roadmap/state", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(S) }); S = merge(S, r.state); save(SKEY, S); setStatus("Đã đồng bộ qua helper"); }
      catch (e) { setStatus(e.message === "401" ? "Helper từ chối key: dán lại địa chỉ helper trong Ask Claude › Helper address" : "Chưa kết nối helper: tiến độ lưu trên thiết bị này, sẽ đồng bộ khi helper chạy"); }
    } while (again);
    syncing = false;
  }
  const changed = () => { save(SKEY, S); clearTimeout(syncTimer); syncTimer = setTimeout(sync, 700); };
  const isDone = id => !!(S.done[id] && S.done[id].v);

  /* ---------- dates ---------- */
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parseYmd = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const mondayOf = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  function isoWeek(d) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(); return y + "-W" + pad(Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7)); }
  const fmtD = d => pad(d.getDate()) + "/" + pad(d.getMonth() + 1);
  const fmtH = h => (Math.round(h * 10) / 10).toString().replace(".", ",");
  const num = v => { const x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 ? Math.min(16, x) : 0; };
  const startDate = () => S.start.v ? parseYmd(S.start.v) : mondayOf(new Date());
  const weekIndex = (d = new Date()) => Math.floor((mondayOf(d) - mondayOf(startDate())) / (7 * 864e5));
  const phaseOf = w => w < 0 ? C.PHASES[0] : (C.PHASES.find(p => w >= p.w0 && w <= p.w1) || C.PHASES[C.PHASES.length - 1]);
  const todayIdx = () => (new Date().getDay() + 6) % 7;
  const logFor = (wk, create) => { if (!S.logs[wk] && create) S.logs[wk] = { h: Array(7).fill(0), planned: "", done: "", paper: "", block: "", next: "", t: 0 }; return S.logs[wk] || null; };
  const sumH = l => l ? l.h.reduce((a, b) => a + b, 0) : 0;
  let ALL = [];
  // Hours per normal week come from the roadmap (META.target); older content without it keeps 16.
  const TARGET = () => (C && C.META && C.META.target) || 16;
  // Planned rest (META.cycle): inside each quarter some weeks are light (about half the hours, nothing new)
  // and the last is a rest week for the quarterly review. Week 0 is preparation and never counts.
  function weekKind(w) {
    const cy = C && C.META && C.META.cycle;
    if (!cy || w < 1) return { k: "normal", t: "" };
    const q = (w - 1) % cy.len;
    return q === cy.rest ? { k: "rest", t: cy.restText || "" } : cy.light.includes(q) ? { k: "light", t: cy.lightText || "" } : { k: "normal", t: "" };
  }
  const weekTarget = w => { const k = weekKind(w).k, cy = C && C.META && C.META.cycle; return k === "rest" ? (cy.restH || 0) : k === "light" ? Math.round(TARGET()) / 2 : TARGET(); };
  // Where a task is studied inside this app: the roadmap's STUDY map first, then the task's own link or an
  // in-app material, if either points into the app (a #/ route or a page of this site such as the notes).
  const SITE = "https://tungnb94.github.io/learn-lab/";
  function inApp(u) {
    if (!u) return "";
    if (u.startsWith(SITE)) u = u.slice(SITE.length) || "#/";
    if (/^#\/[^\s<>"]*$/.test(u)) return u;
    return /^[\w\-./]+\.html(#[\w\-.]*)?$/.test(u) && !u.includes("..") ? u : "";
  }
  /* Reading list of a task (content READ, built from local/roadmap/read.mjs): groups of lessons and sections with
     their titles. "Học" opens the first lesson not ticked as done yet, so it moves on as the course is studied. */
  const readOf = id => (C.READ && C.READ[id]) || [];
  const lessonDone = x => !!(x.id && window.LAB_READ && window.LAB_READ(x.id));
  const nextOf = id => { const a = readOf(id).flatMap(g => g.r); return a.find(x => !lessonDone(x)) || a[0] || null; };
  function readHtml(id) {
    const G = readOf(id), a = G.flatMap(g => g.r).filter(x => inApp(x.h)); if (!a.length) return "";
    const it = x => `<a href="${esc(inApp(x.h))}"${x.h.startsWith("#") ? " data-go" : ' target="_blank" rel="noopener"'}>${lessonDone(x) ? "✓ " : ""}${esc(x.l)}</a>`;
    const rows = G.map(g => `<div class="rd-g">${g.g ? `<b>${esc(g.g)}</b>` : ""}${g.r.filter(x => inApp(x.h)).map(it).join("")}</div>`).join("");
    if (a.length <= 4 && !G.some(g => g.k)) return `<div class="rd">${rows}</div>`;
    const les = a.filter(x => x.id), nx = nextOf(id), dn = les.filter(lessonDone).length, course = les.length === a.length && !G.some(g => g.k);
    if (!course) return `<details class="rd"${a.length <= 12 ? " open" : ""}><summary>Đọc đúng chỗ (${a.length} mục)</summary>${rows}</details>`;
    return `<div class="rd"><div class="rd-n">${dn === les.length ? `Đã học hết ${dn} bài` : `Bài kế tiếp: ${it(nx)}`}</div><details><summary>Tất cả bài (đã học ${dn}/${les.length})</summary>${rows}</details></div>`;
  }
  function studyOf(id, u) {
    const r = nextOf(id); if (r && inApp(r.h)) return inApp(r.h);
    const s = C.STUDY && C.STUDY[id]; if (s && inApp(s)) return inApp(s);
    const a = inApp(u); if (a) return a;
    const m = ((C.MAT && C.MAT[id]) || []).find(x => x.k === "app" || x.k === "page");
    return m ? inApp(m.s) : "";
  }

  /* ---------- rendering ---------- */
  const link = (u, txt) => !u ? "" : u.startsWith("#") ? `<a href="${esc(u)}">${txt}</a>` : `<a href="${esc(u)}" target="_blank" rel="noopener">${txt}</a>`;
  /* Hour estimates (content HOURS and LANES, private): "~X giờ · khoảng N buổi" under each task, and how far each
     weekly lane runs behind the phase calendar. A lane's hours and session length may change by phase (hp, sp). */
  const laneOf = t => ((C && C.LANES) || []).find(L => t.ph === "tv" ? L.tv : !L.tv && (L.c || []).includes(t.c));
  const perPh = (v, o, ph) => o && o[ph] !== undefined ? o[ph] : v;
  function hoursTxt(t) {
    const e = C && C.HOURS && C.HOURS[t.id]; if (!e || !e.h) return "";
    const L = laneOf(t), s = L ? perPh(L.s, L.sp, t.ph) : 0;
    return `~${fmtH(e.h)} giờ` + (s ? ` · khoảng ${Math.max(1, Math.round(e.h / s))} buổi` : "");
  }
  const taskLi = (t, sub) => `<li class="rm-task${t.c === "gate" ? " gate" : ""}${isDone(t.id) ? " done" : ""}"><input type="checkbox" id="rmt-${t.id}" data-t="${t.id}"${isDone(t.id) ? " checked" : ""}><div class="rm-tx"><label for="rmt-${t.id}"><span>${esc(t.t)}</span>${t.n ? `<span class="n">${esc(t.n)}</span>` : ""}${hoursTxt(t) ? `<span class="n rm-hrs">${hoursTxt(t)}</span>` : ""}</label>${readHtml(t.id)}${sub || ""}</div>${t.s ? `<a class="rm-do" href="${esc(t.s)}" title="Mở phần cần học trong app">Học ▶</a>` : ""}<a class="rm-do" href="#/roadmap/do/${esc(t.id)}" title="Mở bàn làm việc: tài liệu, ghi chép, Claude, Python">Làm ▶</a>${t.u && !inApp(t.u) ? link(t.u, "Mở ↗") : ""}</li>`;
  const pbar = p => `<div class="bar-track"><span style="width:${Math.round(p * 100)}%"></span></div>`;

  function header() {
    const w = weekIndex(), p = phaseOf(w), lg = logFor(isoWeek(new Date())), n = ALL.filter(t => isDone(t.id)).length, max = C.PHASES[C.PHASES.length - 1].w1 || 130, x = v => Math.min(100, v / max * 100);
    let rail = C.PHASES.map(ph => { const a = x(ph.w0), b = x(ph.w1 + 1), cls = w > ph.w1 ? " done" : (w >= ph.w0 && w <= ph.w1 ? " cur" : ""); return `<div class="seg${cls}" style="left:${a}%;width:max(4px,calc(${b - a}% - 2px))"></div>` + (ph.k !== "w0" ? `<span class="rm-lab" style="left:${a}%">${esc(ph.name.replace("Phase ", "P").replace("Stage ", "S"))}</span>` : ""); }).join("");
    if (w >= 0) rail += `<div class="pin" style="left:${x(Math.min(w, max))}%"></div>`;
    return `<header class="mod-h rm-head"><p class="meta">${esc(C.META.eyebrow)}</p><h1>${esc(C.META.title)}</h1><p class="lede">${esc(C.META.lede)}</p>
      <div class="rm-start"><label for="rmStart">Ngày bắt đầu tuần 0</label><input type="date" id="rmStart" value="${ymd(startDate())}"><span class="meta" id="rmStatus">${esc(status)}</span></div>
      <div class="rm-stats"><div class="card"><b>${w < 0 ? "–" : w}</b><span>${w < 0 ? "Còn " + (-w) + " tuần" : "Tuần thứ"}</span></div><div class="card"><b>${esc(p.name)}</b><span>${esc(p.sub)}</span></div><div class="card"><b>${fmtH(sumH(lg))}</b><span>Giờ học tuần này / ${fmtH(weekTarget(w))}</span></div><div class="card"><b>${n}/${ALL.length}</b><span>Việc đã xong</span></div></div>
      <div class="rm-rail" aria-hidden="true">${rail}</div>
      <p class="meta">${S.start.v ? `Bạn đang ở tuần ${Math.max(0, w)}, ${esc(p.name)}${p.months ? " (" + esc(p.months) + ")" : ""}.` : "Chưa chọn ngày bắt đầu nên tạm coi tuần này là tuần 0."}</p></header>`;
  }
  function tabs(tab) { return `<nav class="tabs" aria-label="Các mục lộ trình">${TABS.map(([k, l]) => `<a href="#/roadmap/${k}" class="${k === tab ? "on" : ""}"${k === tab ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`; }

  // Today's study block and the unfinished tasks of the current phase that belong to it (also used by the daily notice, js/today.js).
  /* Day plans and missed sessions. The first time a study day's plan is shown, its tasks are kept (S.days[date]).
     A planned day that ends with no hours logged and nothing ticked is missed: its unfinished tasks move to the
     same weekday next week, and again a week later if that day passes too. The person can pick another date or
     send a task back to the normal queue (S.move[id]); the latest of plan and choice wins. */
  const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
  const dayIdx = s => (parseYmd(s).getDay() + 6) % 7;
  const dayLabel = s => `${C.SLOTS[dayIdx(s)].d} ${fmtD(parseYmd(s))}`;
  const PLAN_N = 3;
  function attended(day) {
    const lg = logFor(isoWeek(parseYmd(day)));
    return !!(lg && lg.h[dayIdx(day)] > 0) || Object.values(S.done).some(d => d.v && ymd(new Date(d.t)) === day);
  }
  const rollTo = (d, today) => { while (ymd(d) < today) d = addDays(d, 7); return ymd(d); };
  function moves() {   // id -> { d: date it is due, from: the missed day, user: moved by hand }
    const today = ymd(new Date()), out = {}, seen = {};
    for (const day of Object.keys(S.days).sort()) {
      const P = S.days[day];
      for (const id of P.ids) {
        seen[id] = Math.max(seen[id] || 0, P.t || 0);
        if (day >= today) continue;
        if (attended(day)) delete out[id];
        else out[id] = { d: rollTo(addDays(parseYmd(day), 7), today), from: day, user: false };
      }
    }
    for (const [id, m] of Object.entries(S.move)) {
      if (!(m.t > (seen[id] || 0))) continue;   // a later day plan already took the task in
      if (!m.d) { delete out[id]; continue; }
      out[id] = { d: rollTo(parseYmd(m.d), today), from: out[id] ? out[id].from : "", user: true };
    }
    for (const id of Object.keys(out)) if (isDone(id) || !ALL.some(t => t.id === id)) delete out[id];
    return out;
  }
  const optional = t => /^\((Tuỳ chọn|Khi cần|Tra cứu)\)/.test(t.t);
  /* Math as courses (content MATH): Thursday takes the theory of the first course whose required theory is unfinished,
     Sunday the exercises of the courses started so far, interleaved with the pen-and-paper books of the phases reached.
     Courses are not tied to the phase calendar: a course that runs late simply continues. */
  const effW = (a, b) => { let n = 0; for (let w = Math.max(a, 1); w <= b; w++) { const k = weekKind(w).k; n += k === "rest" ? 0 : k === "light" ? 0.5 : 1; } return n; };
  function laneStatus() {
    if (!C.HOURS || !C.LANES || !C.LANES.length) return [];
    const w = Math.max(1, weekIndex()), p = phaseOf(w), idx = C.PHASES.indexOf(p), rank = t => C.PHASES.findIndex(x => x.k === t.ph);
    return C.LANES.map(L => {
      const open = ALL.filter(t => laneOf(t) === L && !isDone(t.id) && !optional(t) && (L.tv || (rank(t) >= 0 && rank(t) <= idx)));
      const rem = open.reduce((a, t) => a + ((C.HOURS[t.id] || {}).h || 0), 0), hNow = perPh(L.h, L.hp, p.k), rate = hNow * 10.5 / 13;
      if (L.tv) return { L, late: 0, txt: `còn ~${fmtH(rem)} giờ, khoảng ${Math.ceil(rem / rate)} tuần ở ${fmtH(hNow)} giờ/tuần` };
      const cap = hNow * effW(w, p.w1), late = rem > cap ? Math.ceil((rem - cap) / rate) : 0;
      return { L, late, txt: late ? `trễ khoảng ${late} tuần: còn ~${fmtH(rem)} giờ tới hết ${p.name}, làn có ~${fmtH(cap)} giờ` : `kịp: còn ~${fmtH(rem)} giờ, làn có ~${fmtH(cap)} giờ tới hết ${p.name}` };
    });
  }
  function mathLanes(idx) {
    const M = C.MATH; if (!M || !M.courses) return null;
    const byId = id => ALL.find(t => t.id === id), req = id => { const t = byId(id); return !!t && !optional(t); };
    const rank = t => C.PHASES.findIndex(x => x.k === t.ph);
    const curI = M.courses.findIndex(c => c.th.some(id => req(id) && !isDone(id)));
    const courses = M.courses.map((c, k) => { const thR = c.th.filter(req), exR = c.ex.filter(req); return { k: c.k, name: c.name, thD: thR.filter(isDone).length, thN: thR.length, exD: exR.filter(isDone).length, exN: exR.length, cur: k === curI }; });
    const started = curI < 0 ? M.courses.length : curI + 1;
    const th = curI < 0 ? [] : M.courses[curI].th.filter(id => !isDone(id)).sort((a, b) => req(b) - req(a)).map(byId).filter(Boolean);
    const exC = M.courses.slice(0, started).flatMap(c => c.ex).filter(id => req(id) && !isDone(id)).map(byId);
    const exM = M.more.map(byId).filter(t => t && !isDone(t.id) && !optional(t) && rank(t) <= idx);
    const ex = []; for (let k = 0; k < Math.max(exC.length, exM.length); k++) { if (exC[k]) ex.push(exC[k]); if (exM[k]) ex.push(exM[k]); }
    const more = M.more.map(byId).filter(t => t && !optional(t));
    return { cur: curI < 0 ? null : courses[curI], courses, th, ex, moreD: more.filter(t => isDone(t.id)).length, moreN: more.length };
  }
  function plan() {
    const i = todayIdx(), s = C.SLOTS[i], w = weekIndex(), p = phaseOf(w), idx = C.PHASES.indexOf(p), lg = logFor(isoWeek(new Date())), today = ymd(new Date());
    let cats = s.c.slice(); if (p.k === "w0" || cats.length) cats.unshift("setup");   // unfinished setup work rides along on every study day
    const rank = t => C.PHASES.findIndex(x => x.k === t.ph);
    // Unfinished tasks of earlier phases come first, so a phase that ends on the calendar does not drop them (optional ones are left out).
    const earlier = ALL.filter(t => rank(t) >= 0 && rank(t) < idx && cats.includes(t.c) && !isDone(t.id) && !optional(t) && t.c !== "gate");
    let pool = earlier.concat(ALL.filter(t => t.ph === p.k && cats.includes(t.c) && !isDone(t.id))), note = earlier.length ? `Còn ${earlier.length} việc chưa xong của giai đoạn trước, xếp lên đầu; sau đó là ${p.name}.` : `Lấy từ ${p.name}, các việc chưa xong thuộc nhóm của buổi hôm nay.`;
    if (!pool.length && s.c.length && C.PHASES[idx + 1]) { pool = ALL.filter(t => t.ph === C.PHASES[idx + 1].k && cats.includes(t.c) && !isDone(t.id)); note = `Nhóm này của ${p.name} đã xong. Gợi ý xem trước ${C.PHASES[idx + 1].name}.`; }
    if (!s.c.length) note = "Hôm nay là ngày dự phòng. Nếu còn việc tồn trong tuần, làm ở đây.";
    // Math and exercises come from the course lanes, not from the phase.
    const L = mathLanes(idx); let math = "";
    if (L) {
      const lane = (cats.includes("math") ? L.th : []).concat(cats.includes("pp") ? L.ex : []);
      const rest = pool.filter(t => t.c !== "math" && t.c !== "pp");
      pool = rest.filter(t => t.c === "setup").concat(lane, rest.filter(t => t.c !== "setup"));
      if (cats.includes("math")) math = L.cur ? `Toán · ${L.cur.k} ${L.cur.name} · lý thuyết ${L.cur.thD}/${L.cur.thN}` : "Toán · đã xong lý thuyết các course";
      if (cats.includes("pp")) math = L.cur ? `Toán · chứng minh ${L.cur.k} ${L.cur.name} ${L.cur.exD}/${L.cur.exN} · sổ giấy bút ${L.moreD}/${L.moreN}` : `Toán · chứng minh và sổ giấy bút ${L.moreD}/${L.moreN}`;
    }
    /* The separate lane (content TV) is not tied to the quant phases: its day takes the lane's unfinished tasks in
       their listed order, two lane tasks then one kid-app task, since the kid app gets about one hour every two weeks. */
    if (cats.includes("tv")) {
      const lane = ALL.filter(t => t.ph === "tv" && !isDone(t.id) && !optional(t)), kid = pool.filter(t => t.c === "kid"), mix = [];
      for (let a = 0, b = 0; a < lane.length || b < kid.length;) { if (a < lane.length) mix.push(lane[a++]); if (a < lane.length) mix.push(lane[a++]); if (b < kid.length) mix.push(kid[b++]); }
      pool = pool.filter(t => t.c !== "kid" && t.c !== "tv").concat(mix);
      if (s.c.length) note = `Làn ${(C.TV && C.TV.name) || "riêng"} không theo giai đoạn: lấy việc chưa xong theo thứ tự của làn, xen việc của app cho bé.`;
    }
    const kind = weekKind(w);
    if (kind.k === "rest") {   // the quarterly review comes first in a rest week
      const qr = ALL.filter(t => t.ph === p.k && /^qr-/.test(t.id) && !isDone(t.id));
      pool = qr.concat(pool.filter(t => !qr.includes(t)));
    }
    // Today's plan: tasks moved to today first, then the queue, minus tasks moved to a later date.
    const mv = moves(), byId = id => ALL.find(t => t.id === id);
    const dueToday = Object.keys(mv).filter(id => mv[id].d === today), later = new Set(Object.keys(mv).filter(id => mv[id].d > today));
    let snap = S.days[today];
    if (!snap && S.start.v && w >= 0) {
      const ids = dueToday.concat(pool.map(t => t.id).filter(id => !later.has(id) && !dueToday.includes(id)).slice(0, s.c.length ? PLAN_N : 0));
      if (ids.length) {
        snap = S.days[today] = { ids, t: now() };
        const old = ymd(addDays(new Date(), -120)); for (const k of Object.keys(S.days)) if (k < old) delete S.days[k];
        changed();
      }
    }
    const away = id => S.move[id] && S.move[id].t > (snap ? snap.t : 0) && S.move[id].d !== today;
    const planned = (snap ? snap.ids : []).filter(id => !away(id) && !(mv[id] && mv[id].d > today));
    for (const id of dueToday) if (!planned.includes(id)) planned.push(id);
    const tasks = planned.map(byId).filter(Boolean);
    const extra = pool.filter(t => !planned.includes(t.id) && !later.has(t.id));
    const upcoming = Object.keys(mv).filter(id => mv[id].d > today).sort((a, b) => mv[a].d < mv[b].d ? -1 : 1).map(byId).filter(Boolean);
    return { i, s, p, idx, lg, cats, pool, tasks, extra, upcoming, mv, note, kind, math, L, target: weekTarget(w), week: Math.max(0, w), started: !!S.start.v };
  }
  // The "moved from" line and the move control shown under a task.
  const fromNote = (P, id) => P.mv[id] && P.mv[id].from ? `Dời từ ${dayLabel(P.mv[id].from)} (buổi bị lỡ)` : P.mv[id] && P.mv[id].user ? "Bạn đã dời sang hôm nay" : "";
  function moveCtl(P, t) {
    const today = ymd(new Date()), m = P.mv[t.id], def = m && m.d > today ? m.d : ymd(addDays(new Date(), 7));
    const when = m && m.d > today ? `<span class="n">Hẹn ${dayLabel(m.d)}${m.from ? `, dời từ ${dayLabel(m.from)}` : ""}</span>` : (fromNote(P, t.id) ? `<span class="n">${esc(fromNote(P, t.id))}</span>` : "");
    return `${when}<details class="rm-mv"><summary>Dời sang ngày khác</summary><span class="rm-mvrow"><input type="date" data-mv="${esc(t.id)}" value="${def}" min="${today}" aria-label="Ngày làm việc này"> ${m ? `<button class="btn small" type="button" data-mvq="${esc(t.id)}">Về hàng đợi</button>` : ""}</span></details>`;
  }
  const kindLabel = k => k === "rest" ? "Tuần nghỉ" : k === "light" ? "Tuần nhẹ" : "";
  function vToday() {
    const P = plan(), { i, s, p, lg, tasks, extra, upcoming, note, kind, target } = P;
    const gates = ALL.filter(t => t.ph === p.k && t.c === "gate"), li = t => taskLi(t, moveCtl(P, t));
    const planCard = `<div class="card rm-plan"><h3>Kế hoạch buổi hôm nay</h3><p class="meta">${esc(note)} Buổi đã có kế hoạch mà không ghi giờ và không tích việc nào thì tính là bị lỡ: việc chưa xong tự dời sang cùng thứ tuần sau. Muốn chọn ngày khác, bấm “Dời sang ngày khác”.</p>
        ${tasks.length ? `<ul class="rm-tasks">${tasks.map(li).join("")}</ul>` : `<p>${P.started ? "Hôm nay không có việc lên lịch." : "Đặt ngày bắt đầu tuần 0 ở trên để app bắt đầu lên kế hoạch từng buổi."}</p>`}
        ${extra.length && s.c.length ? `<h4>Nếu còn thời gian</h4><ul class="rm-tasks">${extra.slice(0, Math.max(2, 5 - tasks.length)).map(t => taskLi(t)).join("")}</ul>` : ""}</div>`;
    const upCard = upcoming.length ? `<div class="card rm-up"><h3>Việc đã dời</h3><p class="meta">Mỗi việc hiện lại đúng ngày hẹn. Đổi ngày, hoặc trả về hàng đợi để nó vào buổi kế tiếp cùng nhóm.</p><ul class="rm-tasks">${upcoming.map(li).join("")}</ul></div>` : "";
    return `${kind.k !== "normal" ? `<div class="card rm-kind ${kind.k}"><b>${kindLabel(kind.k)}</b> · ${esc(kind.t)}</div>` : ""}<div class="card rm-slot"><p class="meta">${s.h ? s.h + " giờ theo khung" : "Không tính giờ"} · ${esc(s.d)} ${fmtD(new Date())}</p><h2>${esc(s.t)}</h2>${P.math ? `<p class="rm-math"><b>${esc(P.math)}</b></p>` : ""}<p>${esc(s.x)}</p>${laneStatus().filter(x => x.late && (x.L.tv ? s.c.includes("tv") : x.L.c.some(c => s.c.includes(c)))).map(x => `<p class="rm-warn">${esc(x.L.name)}: ${esc(x.txt)}.</p>`).join("")}
        <div class="rm-row"><label for="rmTodayH">Giờ đã học hôm nay</label><input type="number" id="rmTodayH" min="0" max="16" step="0.5" inputmode="decimal" value="${lg && lg.h[i] ? lg.h[i] : ""}"><span class="meta">Tuần này: ${fmtH(sumH(lg))} / ${fmtH(target)} giờ</span></div></div>
      ${planCard}${upCard}
      ${gates.length ? `<div class="card"><h3>Cổng của giai đoạn hiện tại</h3><p class="meta">Tự đánh giá hằng tháng. Chỉ sang giai đoạn sau khi qua hết các cổng.</p><ul class="rm-tasks">${gates.map(t => taskLi(t)).join("")}</ul></div>` : ""}`;
  }
  function vPlan() {
    const cur = phaseOf(weekIndex());
    const L = mathLanes(C.PHASES.indexOf(cur));
    const mathCard = L ? `<div class="card rm-mathcard"><h3>Toán theo course</h3><p class="meta">Thứ 5 học lý thuyết của course đang học, Chủ nhật chứng minh các định lý của course đó (kèm vài phép tính tay cỡ nhỏ) và sổ giấy bút. Xong lý thuyết (không tính việc Tuỳ chọn, Khi cần, Tra cứu) thì sang course sau.</p><ol class="rm-courses">${L.courses.map(c => `<li class="${c.cur ? "cur" : c.thD === c.thN && c.exD === c.exN ? "done" : ""}"><b>${esc(c.k)} ${esc(c.name)}</b>${c.cur ? ' <span class="chip on">Đang học</span>' : ""}<span class="meta">Lý thuyết ${c.thD}/${c.thN} · chứng minh ${c.exD}/${c.exN}</span></li>`).join("")}</ol><p class="meta">Sổ chứng minh ML/RL đi cùng các giai đoạn: ${L.moreD}/${L.moreN} phần lõi.</p></div>` : "";
    const TVL = ALL.filter(t => t.ph === "tv"), tvD = TVL.filter(t => isDone(t.id)).length;
    const tvCard = TVL.length ? `<details class="card rm-phase" id="rmph-tv"><summary><b>Làn ${esc((C.TV && C.TV.name) || "riêng")}</b> <span class="meta">${tvD}/${TVL.length}</span>
        <span class="chips"><span class="chip">Thứ 6 · không theo giai đoạn</span></span>${pbar(tvD / TVL.length)}</summary><div class="rm-pbody">${C.TV && C.TV.note ? `<p class="meta">${esc(C.TV.note)}</p>` : ""}<ul class="rm-tasks">${TVL.map(t => taskLi(t)).join("")}</ul></div></details>` : "";
    const LS = laneStatus(), laneCard = LS.length ? `<div class="card rm-lanes"><h3>Tiến độ các làn</h3><p class="meta">Ước theo số giờ của từng việc chưa xong (không tính việc tuỳ chọn), so với giờ còn lại của làn tới hết giai đoạn hiện tại. Tuần nhẹ tính nửa, tuần nghỉ không tính. Làn ${esc((C.TV && C.TV.name) || "riêng")} không theo giai đoạn.</p><ul class="rm-lanel">${LS.map(x => `<li class="${x.late ? "late" : ""}"><b>${esc(x.L.name)}</b> · ${esc(x.txt)}</li>`).join("")}</ul></div>` : "";
    return `<div class="card"><p>${C.META.phasesNote}</p></div>` + laneCard + mathCard + tvCard + C.PHASES.map(p => {
      const ts = ALL.filter(t => t.ph === p.k), dn = ts.filter(t => isDone(t.id)).length, gs = ts.filter(t => t.c === "gate"), gd = gs.filter(t => isDone(t.id)).length;
      const weeks = p.k === "w0" ? "Tuần 0" : `Tuần ${p.w0}–${p.w1}${p.k === "pm" ? "+" : ""}`;
      const body = C.ORDER.map(c => { const g = ts.filter(t => t.c === c); return g.length ? `<div><p class="rm-gh">${esc(C.CAT[c])}</p><ul class="rm-tasks">${g.map(t => taskLi(t)).join("")}</ul></div>` : ""; }).join("");
      return `<details class="card rm-phase" id="rmph-${p.k}"${p === cur ? " open" : ""}><summary><b>${esc(p.name)} · ${esc(p.sub)}</b> <span class="meta">${dn}/${ts.length}</span>
        <span class="chips">${p === cur ? '<span class="chip on">Đang ở đây</span>' : ""}<span class="chip">${esc(p.months || "Một tuần")} · ${weeks}</span>${gs.length ? `<span class="chip gate">Cổng ${gd}/${gs.length}</span>` : ""}</span>${pbar(dn / ts.length)}</summary><div class="rm-pbody">${body}</div></details>`;
    }).join("");
  }
  let logMon = mondayOf(new Date());
  const LF = [["planned", "Kế hoạch tuần này (từ tuần trước)"], ["done", "Đã làm (Stage A · Stage B/tài chính · Toán · Lập trình)"], ["paper", "Paper đáng chú ý trong digest tuần, kèm 1 dòng rút ra"], ["block", "Vướng mắc, chỗ chưa hiểu"], ["next", "Kế hoạch tuần sau"]];
  function vLog() {
    const wk = isoWeek(logMon), lg = logFor(wk) || { h: Array(7).fill(0) }, end = new Date(logMon); end.setDate(end.getDate() + 6);
    const wi = weekIndex(logMon), tot = sumH(lg) - lg.h[4];
    const N = 12, weeks = []; for (let k = N - 1; k >= 0; k--) { const d = mondayOf(new Date()); d.setDate(d.getDate() - 7 * k); weeks.push(d); }
    const vals = weeks.map(d => sumH(logFor(isoWeek(d)))), yMax = Math.max(20, Math.ceil(Math.max(...vals) / 4) * 4), W = 640, H = 200, pl = 30, pb = 24, bw = (W - pl - 6) / N, y = v => 8 + (1 - v / yMax) * (H - 8 - pb);
    let g = ""; for (let v = 0; v <= yMax; v += 4) g += `<line x1="${pl}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${pl - 5}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
    vals.forEach((v, k) => { const x0 = pl + k * bw + bw * .18, w = bw * .64; g += `<rect x="${x0}" y="${y(v)}" width="${w}" height="${Math.max(0, y(0) - y(v))}" rx="3" class="${v >= weekTarget(weekIndex(weeks[k])) && v > 0 ? "ok" : k === N - 1 ? "cur" : ""}"><title>${isoWeek(weeks[k])}: ${fmtH(v)} giờ</title></rect>`; if (k % 2 === (N - 1) % 2) g += `<text x="${x0 + w / 2}" y="${H - 7}" text-anchor="middle">${fmtD(weeks[k])}</text>`; });
    g += `<line x1="${pl}" x2="${W - 6}" y1="${y(TARGET())}" y2="${y(TARGET())}" class="target"/>`;
    return `<div class="card"><div class="rm-row" style="justify-content:space-between"><h3>Nhật ký tuần ${esc(wk)}</h3><span><button class="btn small" type="button" id="rmPrev">‹ Tuần trước</button> <button class="btn small" type="button" id="rmNext">Tuần sau ›</button></span></div>
        <p class="meta">${fmtD(logMon)} – ${fmtD(end)}${wi >= 0 ? ` · tuần ${wi} của lộ trình, ${esc(phaseOf(wi).name)}` : " · trước ngày bắt đầu"}</p>
        <div class="rm-hours">${C.SLOTS.map((s, k) => `<label>${esc(s.d)}<input type="number" data-h="${k}" min="0" max="16" step="0.5" inputmode="decimal" value="${lg.h[k] || ""}" placeholder="${s.h || 0}"></label>`).join("")}</div>
        <p><b id="rmTot">${fmtH(tot)}</b> <span class="meta">/ ${fmtH(weekTarget(wi))} giờ${kindLabel(weekKind(wi).k) ? " (" + kindLabel(weekKind(wi).k).toLowerCase() + ")" : ""}. Thứ 6 là ngày dự phòng, không tính vào khung.</span></p>
        ${LF.map(([k, l]) => `<label class="rm-field">${l}<textarea data-f="${k}">${esc(lg[k] || "")}</textarea></label>`).join("")}
        <p><button class="btn primary" type="button" id="rmCopy">Sao chép dạng Markdown</button> <span class="meta" id="rmCopyMsg">Dán vào progress_log.md trong thư mục roadmap.</span></p></div>
      <div class="card"><h3>Giờ học 12 tuần gần nhất</h3><svg class="rm-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Giờ học 12 tuần gần nhất">${g}</svg><p class="meta">Cột xanh lá là tuần đạt mục tiêu của tuần đó (tuần nhẹ và tuần nghỉ có mục tiêu thấp hơn); đường ngang là mục tiêu ${fmtH(TARGET())} giờ của tuần bình thường.</p></div>`;
  }
  function vWeek() {
    const i = todayIdx();
    return `<div class="card"><h3>Khung tuần bình thường, ${fmtH(TARGET())} giờ</h3><p class="meta">Hàng tô màu là hôm nay.</p>
      <div class="rm-tbl"><table><thead><tr><th>Buổi</th><th>Giờ</th><th>Nội dung</th></tr></thead><tbody>${C.SLOTS.map((s, k) => `<tr${k === i ? ' class="today"' : ""}><td><b>${esc(s.d)}</b></td><td>${s.h || "–"}</td><td>${esc(s.t)}<br><span class="meta">${esc(s.x)}</span></td></tr>`).join("")}<tr><td><b>Tổng</b></td><td>${fmtH(TARGET())}</td><td class="meta">${fmtH(C.SLOTS.slice(0, 5).reduce((a, s) => a + (s.h || 0), 0))} giờ buổi tối + ${fmtH(C.SLOTS.slice(5).reduce((a, s) => a + (s.h || 0), 0))} giờ cuối tuần</td></tr></tbody></table></div></div><div class="grid two">${C.WEEK_HTML}</div>`;
  }
  const vCareer = () => `<div class="grid two">${C.CAREER_HTML}</div>`;
  const vRes = () => `<div class="grid two">${C.RES.map(([h, items]) => `<div class="card"><h3>${esc(h)}</h3><ul>${items.map(([t, u]) => `<li>${u ? link(u, esc(t)) : esc(t)}</li>`).join("")}</ul></div>`).join("")}</div>`;

  /* ---------- page ---------- */
  let root = null, tab = "today";
  function draw() {
    if (!root || !C) return;
    const open = $$("details.rm-phase[open]", root).map(d => d.id), first = !root.querySelector(".rm-head");
    const body = { today: vToday, plan: vPlan, log: vLog, week: vWeek, career: vCareer, res: vRes }[tab]();
    root.innerHTML = header() + tabs(tab) + `<section class="rm-view">${body}</section><p class="meta rm-foot">${esc(C.META.source)} Nội dung này chỉ nằm trên máy bạn (learn-lab/local/roadmap) và được helper gửi tới app.</p>`;
    if (!first && tab === "plan") $$("details.rm-phase", root).forEach(d => { d.open = open.includes(d.id); });
    bind();
  }
  function bind() {
    $("#rmStart", root).addEventListener("change", e => { if (!e.target.value) return; S.start = { v: ymd(mondayOf(parseYmd(e.target.value))), t: now() }; changed(); draw(); });
    $$("input[data-t]", root).forEach(cb => cb.addEventListener("change", () => { S.done[cb.dataset.t] = { v: cb.checked, t: now() }; changed(); draw(); }));
    $$("input[data-mv]", root).forEach(inp => inp.addEventListener("change", () => { if (!/^\d{4}-\d{2}-\d{2}$/.test(inp.value)) return; moveTask(inp.dataset.mv, inp.value); draw(); }));
    $$("[data-mvq]", root).forEach(b => b.addEventListener("click", () => { moveTask(b.dataset.mvq, null); draw(); }));
    const th = $("#rmTodayH", root);
    if (th) th.addEventListener("change", () => { const lg = logFor(isoWeek(new Date()), true); lg.h[todayIdx()] = num(th.value); lg.t = now(); changed(); draw(); });
    $$("input[data-h]", root).forEach(inp => inp.addEventListener("input", () => { const lg = logFor(isoWeek(logMon), true); lg.h[+inp.dataset.h] = num(inp.value); lg.t = now(); $("#rmTot", root).textContent = fmtH(sumH(lg) - lg.h[4]); changed(); }));
    $$("textarea[data-f]", root).forEach(ta => ta.addEventListener("input", () => { const lg = logFor(isoWeek(logMon), true); lg[ta.dataset.f] = ta.value; lg.t = now(); changed(); }));
    const pv = $("#rmPrev", root), nx = $("#rmNext", root);
    if (pv) pv.addEventListener("click", () => { logMon.setDate(logMon.getDate() - 7); draw(); });
    if (nx) nx.addEventListener("click", () => { logMon.setDate(logMon.getDate() + 7); draw(); });
    const cp = $("#rmCopy", root);
    if (cp) cp.addEventListener("click", () => {
      const wk = isoWeek(logMon), lg = logFor(wk) || { h: Array(7).fill(0) }, wi = weekIndex(logMon), p = phaseOf(Math.max(0, wi)), H = lg.h;
      const month = Math.max(1, Math.floor(Math.max(0, wi) / 4.35) + 1), tot = sumH(lg) - H[4];
      const md = `## ${wk} — ${p.name}, Month ${month}\n\n**Planned (from last week):**\n${lg.planned || "-"}\n\n**Hours logged:** ${fmtH(tot)} / ${fmtH(weekTarget(wi))}   (Mon ${fmtH(H[0])}, Tue ${fmtH(H[1])}, Wed ${fmtH(H[2])}, Thu ${fmtH(H[3])}, Sat ${fmtH(H[5])}, Sun ${fmtH(H[6])})\n\n**Done:**\n${lg.done || "-"}\n\n**Digest paper of the week:** ${lg.paper || "-"}\n\n**Blockers / what didn't stick:**\n${lg.block || "-"}\n\n**Next week plan:**\n${lg.next || "-"}\n`;
      const msg = $("#rmCopyMsg", root);
      (navigator.clipboard ? navigator.clipboard.writeText(md) : Promise.reject()).then(() => { msg.textContent = "Đã sao chép. Dán vào progress_log.md, dưới dòng “Entries below”."; }, () => { msg.textContent = "Trình duyệt chặn sao chép; bản Markdown ở ô dưới."; const ta = document.createElement("textarea"); ta.value = md; ta.readOnly = true; ta.style.minHeight = "180px"; msg.after(ta); ta.select(); });
    });
  }
  function noContent(main, why) {
    main.innerHTML = `<header class="mod-h"><h1>Roadmap</h1><p class="lede">Lộ trình là dữ liệu riêng: nó không nằm trên trang public mà nằm trên máy của bạn và được helper gửi tới app.</p></header>
      <div class="card"><h3>Chưa lấy được lộ trình</h3><p>${esc(why)}</p><ol><li>Trên máy tính: chạy <code>ask-claude.cmd</code> trong thư mục learn-lab (helper phải là bản mới, có <code>/api/roadmap</code>).</li><li>Trên điện thoại hoặc máy khác: bật Tailscale và dán địa chỉ helper (có <code>?key=</code>) vào Ask Claude › Helper address.</li><li>Mở lại tab này. Sau lần đầu, nội dung được lưu trên thiết bị để xem cả khi offline.</li></ol>
      <p><button class="btn primary" type="button" id="rmRetry">Thử lại</button></p></div>`;
    $("#rmRetry").addEventListener("click", () => view(main, tab));
  }
  const prep = () => {
    const mk = ph => t => ({ id: t[0], c: t[1], t: t[2], u: t[3] || "", n: t[4] || "", d: (C.LEAD && C.LEAD[t[0]]) || null, ph, get s() { return studyOf(t[0], t[3] || ""); } });
    ALL = C.PHASES.flatMap(p => p.tasks.map(mk(p.k))).concat(((C.TV && C.TV.tasks) || []).map(mk("tv")));   // ph "tv": the separate lane, outside the phases
  };
  // #/roadmap/do/<id>: the workspace of one task (js/work.js), where the material is read and the work is done inside the app.
  async function doView(main, id) {
    root = null;
    const show = () => {
      prep(); const t = ALL.find(x => x.id === id);
      if (!t || !window.LAB_WORK) { main.innerHTML = `<nav class="crumbs"><a href="#/roadmap/today">Roadmap</a></nav><div class="card"><h3>Không tìm thấy việc này</h3><p>Việc “${esc(id || "")}” không có trong lộ trình hiện tại. <a href="#/roadmap/plan">Xem lộ trình</a>.</p></div>`; return; }
      const p = C.PHASES.find(x => x.k === t.ph), s = C.SLOTS[todayIdx()];
      window.LAB_WORK.view(main, { task: t, phase: p ? p.name : "Làn " + ((C.TV && C.TV.name) || "riêng"), cat: C.CAT[t.c] || "", titles: Object.fromEntries(ALL.map(x => [x.id, x.t])), mats: (C.MAT && C.MAT[t.id]) || [], slot: s });
    };
    const here = () => location.hash === "#/roadmap/do/" + id;
    if (C) show(); else main.innerHTML = `<p class="meta">Đang lấy lộ trình từ helper…</p>`;
    try {
      const fresh = await api("/api/roadmap"), had = !!C;
      if (!C || fresh.version !== C.version) { C = fresh; save(CKEY, C); if (!had && here()) show(); }
      try { const r = await api("/api/roadmap/state"); S = merge(S, r.state); save(SKEY, S); sync(); if (here() && window.LAB_WORK) window.LAB_WORK.refresh(); } catch (e) { }
    } catch (e) { if (!C && here()) noContent(main, e.message === "401" ? "Helper từ chối key." : "Không kết nối được helper."); }
  }
  async function view(main, sub, arg) {
    if (sub === "do") return doView(main, arg);
    tab = TABS.some(t => t[0] === sub) ? sub : "today"; root = main;
    if (C) { prep(); draw(); } else main.innerHTML = `<p class="meta">Đang lấy lộ trình từ helper…</p>`;
    try {
      const fresh = await api("/api/roadmap");
      if (!C || fresh.version !== C.version) { C = fresh; save(CKEY, C); prep(); if (root === main && location.hash.startsWith("#/roadmap")) draw(); }
      try { const r = await api("/api/roadmap/state"); S = merge(S, r.state); save(SKEY, S); sync(); if (root === main && location.hash.startsWith("#/roadmap")) draw(); } catch (e) { }
    } catch (e) {
      if (!C) return noContent(main, e.message === "401" ? "Helper từ chối key." : e.message === "404" ? "Helper chạy nhưng chưa có local/roadmap/content.json (chạy node local/roadmap/build.mjs)." : "Không kết nối được helper.");
      setStatus("Đang dùng bản lưu trên thiết bị (helper chưa chạy)");
    }
  }
  // For the daily notice: today's plan from the copy on this device, refreshed from the helper when it can be reached.
  async function today() {
    let err = "";
    try {
      const fresh = await api("/api/roadmap"); if (!C || fresh.version !== C.version) { C = fresh; save(CKEY, C); }
      try { const r = await api("/api/roadmap/state"); S = merge(S, r.state); save(SKEY, S); } catch (e) { }
    } catch (e) { err = e.message === "401" ? "Helper từ chối key." : "Không kết nối được helper."; }
    if (!C) return { ok: false, err: err || "Chưa có lộ trình trên thiết bị này." };
    prep(); const P = plan();
    return { ok: true, offline: !!err, slot: P.s, phase: P.p.name, week: P.week, started: P.started, note: P.note, tasks: P.tasks.map(t => ({ id: t.id, t: t.t, u: t.u, s: t.s, r: readHtml(t.id), gate: t.c === "gate", done: isDone(t.id), from: fromNote(P, t.id) })), kind: P.kind, target: P.target, math: P.math,
      left: P.tasks.length + (P.s.c.length ? P.extra.length : 0), moved: P.upcoming.length, hToday: P.lg ? P.lg.h[P.i] || 0 : 0, hWeek: sumH(P.lg) };
  }
  function tick(id, v) { S.done[id] = { v: !!v, t: now() }; changed(); }
  function moveTask(id, d) { S.move[id] = { d: d || null, t: now() }; changed(); }
  // Hours from the workspace timer go to today's cell of this week's log, the same number the Roadmap tab shows.
  function addHours(h) { const lg = logFor(isoWeek(new Date()), true), i = todayIdx(); lg.h[i] = Math.min(16, Math.round((lg.h[i] + h) * 100) / 100); lg.t = now(); changed(); return lg.h[i]; }
  const hours = () => { const lg = logFor(isoWeek(new Date())); return { today: lg ? lg.h[todayIdx()] || 0 : 0, week: sumH(lg) }; };
  // The tasks that use a lesson (reading lists, READ), for the end of the lesson page. From the copy on this device, no request.
  function forLesson(id) {
    if (!C || !C.READ) return [];
    try { prep(); } catch (e) { return []; }
    return ALL.map(t => { const g = readOf(t.id).find(g => g.r.some(x => x.id === id)); return g && { t: t.t, h: "#/roadmap/do/" + t.id, g: g.k ? g.g : "", done: isDone(t.id) }; }).filter(Boolean).slice(0, 4);
  }
  window.LAB_ROADMAP = { forLesson, view, today, tick, isDone, addHours, hours, api };
})();
