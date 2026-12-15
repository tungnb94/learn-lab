/* Macro desk (#/desk): case studies cut at a date, live forecasts, and a calibration journal.
   Content: data/macro-flows/cases/*.js (LAB.cases), data/macro-flows/live.js (LAB.live), data/macro-flows/resolutions.js (LAB.liveRes),
   built by tools/macro-data/build.mjs. Your answers and forecasts are private: stored on this device and synced through the
   local helper (tools/ask-server.mjs, /api/desk/state), last writer wins per case and per question. Never in the repo. */
(function () {
  "use strict";
  const D = window.LAB_DESK_DATA = window.LAB_DESK_DATA || { cases: [], live: [], res: {} };
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SKEY = "lab-desk-v1";
  const RUBRIC = [
    ["mechanism", "Mechanism", "Named the transmission channel (who sells, who funds, what breaks) rather than a label."],
    ["magnitude", "Magnitude", "Had a view on size, in the units your investors use, not only direction."],
    ["timing", "Timing", "Said what would happen first and over what horizon."],
    ["alternatives", "Alternatives", "Wrote down at least one competing story and what would tell them apart."],
    ["action", "Action", "Position and hedge sized to the uncertainty, with an exit trigger stated in advance."]
  ];
  const LEVEL = ["Missing", "Partial", "Clear"];

  /* ---------- state + sync (same pattern as the roadmap tab) ---------- */
  const load = () => { try { const v = JSON.parse(localStorage.getItem(SKEY)); return v && typeof v === "object" ? v : null; } catch (e) { return null; } };
  let S = Object.assign({ cases: {}, live: {} }, load() || {}), syncTimer = null, syncing = false, again = false, status = "";
  const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) { } };
  const helper = () => (window.LAB_HELPER && window.LAB_HELPER()) || { url: "http://127.0.0.1:8787", key: "" };
  function merge(a, b) {
    const o = { cases: Object.assign({}, a.cases), live: Object.assign({}, a.live) };
    for (const f of ["cases", "live"]) for (const [k, v] of Object.entries((b || {})[f] || {})) if (!o[f][k] || (v.t || 0) > (o[f][k].t || 0)) o[f][k] = v;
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
        const r = await fetch(h.url + "/api/desk/state", { method: "POST", headers, body: JSON.stringify(S), signal: ctl.signal });
        if (!r.ok) throw new Error(String(r.status));
        S = merge(S, (await r.json()).state); persist(); setStatus("Synced through the helper");
      } catch (e) { setStatus(e.message === "401" ? "The helper refused the key: paste the helper address again in Ask Claude › Helper address" : "Helper not reachable: saved on this device, will sync when the helper runs"); }
      finally { clearTimeout(tm); }
    } while (again);
    syncing = false;
  }
  const setStatus = t => { status = t; const el = $("#dkStatus"); if (el) el.textContent = t; };
  const changed = () => { persist(); clearTimeout(syncTimer); syncTimer = setTimeout(sync, 700); };
  const now = () => Date.now();
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };   // local date

  /* ---------- scoring ---------- */
  const brier = (p, o) => (p - o) * (p - o);
  function allScored() {   // every probability that has an outcome: [{src, id, label, p, o, date, topic}]
    const out = [];
    for (const c of D.cases) {
      const st = S.cases[c.id]; if (!st || !st.done) continue;
      const stages = st.p || [];
      c.predictions.forEach(q => {
        const first = stages[0] && stages[0][q.id];
        if (typeof first === "number") out.push({ src: "case", id: c.id + ":" + q.id, label: q.prompt, p: first, o: q.outcome, date: st.doneOn || "", topic: (c.tags || [])[0] || "case" });
      });
    }
    for (const q of D.live) {
      const st = S.live[q.id], o = outcomeOf(q); if (!st || typeof st.p !== "number" || o == null) continue;
      out.push({ src: "live", id: q.id, label: q.prompt, p: st.p, o, date: q.resolveBy, topic: q.topic });
    }
    return out;
  }
  function outcomeOf(q) {
    const r = D.res[q.id]; if (r && (r.outcome === 0 || r.outcome === 1)) return r.outcome;
    const st = S.live[q.id]; if (st && (st.mo === 0 || st.mo === 1)) return st.mo;
    return null;
  }
  const fmtP = p => Math.round(p * 100) + "%";
  const fmtB = b => b.toFixed(3);

  /* ---------- charts (one series per chart, one axis, hover readout) ---------- */
  const isBlind = c => c && c.mode === "blind";
  const xNum = x => typeof x === "number" ? x : Date.parse(x + "T00:00:00Z") / 864e5;
  const xLab = x => typeof x === "number" ? (x === 0 ? "t0" : x > 0 ? "t+" + x : "t−" + (-x)) : x.slice(8) === "01" ? x.slice(0, 7) : x;
  const fmtV = v => Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2);
  function chart(s, opt) {
    opt = opt || {};
    const pts = s.points || []; if (pts.length < 2) return "";
    const W = 320, H = 150, L = 38, R = 8, T = 10, B = 22;
    const xs = pts.map(p => xNum(p[0])), ys = pts.map(p => p[1]);
    let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (y0 === y1) { y0 -= 1; y1 += 1; } const pad = (y1 - y0) * 0.08; y0 -= pad; y1 += pad;
    const X = x => L + (x - x0) / ((x1 - x0) || 1) * (W - L - R), Y = y => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
    const ticks = []; const step = (y1 - y0) / 3; for (let k = 0; k <= 3; k++) ticks.push(y0 + step * k);
    const mark = opt.mark != null ? xNum(opt.mark) : null;
    const path = pts.map((p, i) => (i ? "L" : "M") + X(xs[i]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("");
    const after = mark != null && mark < x1 ? `<rect x="${X(mark).toFixed(1)}" y="${T}" width="${(X(x1) - X(mark)).toFixed(1)}" height="${H - T - B}" class="dk-after"/>` : "";
    const data = esc(JSON.stringify(pts.map(p => [xLab(p[0]), p[1]])));
    return `<figure class="dk-chart" data-pts="${data}" data-x="${esc(JSON.stringify(xs.map(X)))}" data-unit="${esc(s.unit || "")}">
      <figcaption><b>${esc(s.label)}</b>${s.unit ? ` <span class="meta">(${esc(s.unit)})</span>` : ""}</figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.label)}: ${esc(xLab(pts[0][0]))} ${fmtV(ys[0])} to ${esc(xLab(pts[pts.length - 1][0]))} ${fmtV(ys[ys.length - 1])}">
        ${after}
        ${ticks.map(t => `<line x1="${L}" x2="${W - R}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" class="dk-grid"/><text x="${L - 4}" y="${(Y(t) + 3).toFixed(1)}" class="dk-tick" text-anchor="end">${fmtV(t)}</text>`).join("")}
        <text x="${L}" y="${H - 6}" class="dk-tick">${esc(xLab(pts[0][0]))}</text><text x="${W - R}" y="${H - 6}" class="dk-tick" text-anchor="end">${esc(xLab(pts[pts.length - 1][0]))}</text>
        ${mark != null && mark >= x0 && mark <= x1 ? `<line x1="${X(mark).toFixed(1)}" x2="${X(mark).toFixed(1)}" y1="${T}" y2="${H - B}" class="dk-mark"/><text x="${(X(mark) + 3).toFixed(1)}" y="${T + 9}" class="dk-tick">${opt.markLabel || "T"}</text>` : ""}
        <path d="${path}" class="dk-line"/>
        <circle r="4" class="dk-dot" cx="-10" cy="-10"/>
      </svg><p class="dk-read meta" aria-live="off">&nbsp;</p>
      ${s.note ? `<p class="meta">${esc(s.note)}</p>` : ""}<p class="dk-src">${esc(s.source || "")}</p></figure>`;
  }
  function charts(list, opt) {
    const groups = {}; (list || []).forEach(s => { (groups[s.group || ""] = groups[s.group || ""] || []).push(s); });
    return Object.entries(groups).map(([g, ss]) => `${g ? `<h4 class="dk-g">${esc(g)}</h4>` : ""}<div class="dk-charts">${ss.map(s => chart(s, opt)).join("")}</div>`).join("");
  }
  function hookCharts(root) {
    $$(".dk-chart", root).forEach(f => {
      const svg = $("svg", f), dot = $(".dk-dot", f), read = $(".dk-read", f), pts = JSON.parse(f.dataset.pts), xs = JSON.parse(f.dataset.x), unit = f.dataset.unit;
      const pathEl = $(".dk-line", f);
      const at = e => {
        const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 320;
        let k = 0; for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - x) < Math.abs(xs[k] - x)) k = i;
        const seg = pathEl.getAttribute("d").split(/[ML]/).filter(Boolean)[k].split(" ");
        dot.setAttribute("cx", seg[0]); dot.setAttribute("cy", seg[1]);
        read.textContent = `${pts[k][0]}: ${fmtV(pts[k][1])}${unit && unit !== "index" ? " " + unit : ""}`;
      };
      svg.addEventListener("pointermove", at); svg.addEventListener("pointerdown", at);
      svg.addEventListener("pointerleave", () => { dot.setAttribute("cx", -10); read.innerHTML = "&nbsp;"; });
    });
  }

  /* ---------- discussion (Socratic mode of the Ask Claude panel) ---------- */
  function discussBtn(kind, id, title, stateFn) {
    const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = "Discuss with Claude (Socratic)";
    b.addEventListener("click", () => { if (window.LAB_ASK && window.LAB_ASK.discuss) window.LAB_ASK.discuss({ kind, id, title, state: stateFn }); });
    return b;
  }

  /* ---------- views ---------- */
  const crumbs = extra => `<nav class="crumbs"><a href="#/">Home</a><span>›</span><a href="#/s/macro-flows">Macro &amp; capital flows</a><span>›</span>${extra}</nav>`;
  function tabs(on) {
    return `<div class="seg">${[["", "Desk"], ["live", "Live forecasts"], ["cases", "Cases"], ["journal", "Calibration journal"]].map(([k, t]) => `<a href="#/desk${k ? "/" + k : ""}" class="${on === k ? "on" : ""}">${t}</a>`).join("")}</div>`;
  }
  const liveOpen = () => D.live.filter(q => outcomeOf(q) == null);
  const needsCall = q => !S.live[q.id] || typeof S.live[q.id].p !== "number";
  const due = q => q.resolveBy <= today() && outcomeOf(q) == null;

  function viewHome(main) {
    const sc = allScored(), mb = sc.length ? sc.reduce((a, x) => a + brier(x.p, x.o), 0) / sc.length : null;
    const todo = D.live.filter(q => needsCall(q) && q.resolveBy > today()), dueQ = D.live.filter(q => due(q) && !needsCall(q));
    main.innerHTML = `${crumbs("<span>Desk</span>")}
      <header class="mod-h"><h1>Macro desk</h1><p class="lede">Decide with what you have, put a probability on it, then let the outcome grade you. Cases are cut at a date; live questions are about now. Claude discusses each one Socratically: it asks, it does not tell.</p></header>
      ${tabs("")}
      <div class="dk-stats">
        <div class="card"><b>${todo.length}</b><span>live questions waiting for your call</span></div>
        <div class="card"><b>${dueQ.length}</b><span>forecasts past their date, to resolve</span></div>
        <div class="card"><b>${sc.length}</b><span>scored probabilities</span></div>
        <div class="card"><b>${mb == null ? "—" : fmtB(mb)}</b><span>mean Brier (0.25 = always saying 50%)</span></div>
      </div>
      <div class="grid two">
        <a class="card linkcard" href="#/desk/live"><h3>Live forecasts</h3><p>${D.live.length} question(s) about markets and the economy now, each with a date and a rule that settles it.</p></a>
        <a class="card linkcard" href="#/desk/cases"><h3>Cases</h3><p>${D.cases.length} case(s): the data stop at T, you commit, then the next weeks are revealed.</p></a>
        <a class="card linkcard" href="#/desk/journal"><h3>Calibration journal</h3><p>Are your 70%s right 70% of the time? It needs about 50 resolved forecasts before it means much.</p></a>
      </div>
      <p class="meta" id="dkStatus">${esc(status)}</p>`;
  }

  function viewCases(main) {
    main.innerHTML = `${crumbs("<span>Cases</span>")}<header class="mod-h"><h1>Cases</h1><p class="lede">Blind cases hide the country and the dates; dated cases show the date but not the event. Either way, the charts stop at what was public on day T.</p></header>${tabs("cases")}
      <div class="grid">${D.cases.map(c => { const st = S.cases[c.id] || {}; const stage = st.done ? "Debriefed" : st.stage ? `Step ${st.stage + 1}` : "Not started";
        return `<a class="card linkcard" href="#/desk/case/${c.id}"><p class="eyebrow">${c.mode === "blind" ? "Blind case" : "Dated case · " + esc(c.asOf)}</p><h3>${esc(c.title)}</h3><p class="meta">${c.minutes} min · horizon ${esc(c.horizon)} · ${esc(stage)}</p><p class="meta">${(c.tags || []).map(esc).join(" · ")}</p></a>`; }).join("") || `<p class="meta">No cases yet.</p>`}</div>`;
  }

  function predInputs(c, list, values, locked, name) {
    return `<ol class="dk-preds">${list.map(q => { const v = values && typeof values[q.id] === "number" ? Math.round(values[q.id] * 100) : "";
      return `<li><p>${q.prompt}</p><label class="dk-p">Probability <input type="number" min="1" max="99" step="1" inputmode="numeric" data-${name}="${q.id}" value="${v}" ${locked ? "disabled" : ""}> %</label></li>`; }).join("")}</ol>`;
  }
  function readPreds(root, name) {
    const o = {}; let ok = true;
    $$(`[data-${name}]`, root).forEach(i => { const v = parseFloat(i.value); if (!(v >= 1 && v <= 99)) ok = false; else o[i.getAttribute(`data-${name}`)] = v / 100; });
    return ok ? o : null;
  }

  function viewCase(main, id) {
    const c = D.cases.find(x => x.id === id); if (!c) { main.innerHTML = `${crumbs("<span>Case</span>")}<p>Case not found.</p>`; return; }
    const st = S.cases[id] = S.cases[id] || { stage: 0, p: [], txt: [], t: 0 };
    st.p = st.p || []; st.txt = st.txt || [];
    const L = c.layers.length, stage = st.stage || 0;         // 0 = brief; 1..L = layers; L+1 = outcome
    const mark = isBlind(c) ? 0 : c.asOf;
    const save = () => { st.t = now(); changed(); };
    const lastP = st.p[Math.min(stage, st.p.length - 1)] || {};
    const block = (k) => {
      if (k === 0) return `
        <section class="card dk-sec"><h2>Brief · day T</h2>${c.role ? `<div class="dk-role">${c.role}</div>` : ""}<div class="prose">${c.brief}</div>
          ${c.news.length ? `<h3>News</h3><ul class="dk-news">${c.news.map(n => `<li><span class="badge">${esc(n.when)}</span> ${n.html}</li>`).join("")}</ul>` : ""}
          <h3>What the market is pricing</h3><ul>${c.priced.map(x => `<li>${x}</li>`).join("")}</ul>
          <h3>What you do NOT have</h3><ul class="dk-missing">${c.missing.map(x => `<li>${x}</li>`).join("")}</ul></section>
        <section class="card dk-sec"><h2>Data to day T</h2>${charts(c.series, { mark, markLabel: "T" })}</section>`;
      const l = c.layers[k - 1];
      return `<section class="card dk-sec dk-layer"><h2>${esc(l.title)} <span class="meta">${esc(l.when)}</span></h2><div class="prose">${l.html}</div>${l.series.length ? charts(l.series, { mark, markLabel: "T" }) : ""}</section>`;
    };
    let html = `${crumbs(`<a href="#/desk/cases">Cases</a><span>›</span><span>${esc(c.title)}</span>`)}
      <header class="mod-h"><p class="eyebrow">${isBlind(c) ? "Blind case" : "Dated case · as of " + esc(c.asOf)} · horizon ${esc(c.horizon)}</p><h1>${esc(c.title)}</h1>
      <p class="lede">Read the brief, write your analysis, commit probabilities and a position. The next layer opens only after you commit; committed numbers cannot be changed.</p></header>
      <ol class="dk-steps">${["Brief", ...c.layers.map(l => l.title), "Outcome & debrief"].map((t, k) => `<li class="${k < stage ? "done" : k === stage ? "on" : ""}">${esc(t)}</li>`).join("")}</ol>`;
    for (let k = 0; k <= Math.min(stage, L); k++) {
      html += block(k);
      const committed = k < stage, P = st.p[k] || {}, T = st.txt[k] || {};
      if (k === 0) html += `
        <section class="card dk-sec dk-commit" data-k="0"><h2>Your call at T</h2>
          <label class="notes">Analysis: mechanism, scenarios, what would change your mind<textarea rows="7" data-f="analysis" ${committed ? "disabled" : ""}>${esc(T.analysis || "")}</textarea></label>
          <h3>Probabilities</h3>${predInputs(c, c.predictions, committed ? P : (st.draft || {})[0], committed, "p0")}
          ${c.voi ? `<label class="notes">${esc(c.voi.prompt)}<textarea rows="4" data-f="voi" ${committed ? "disabled" : ""}>${esc(T.voi || "")}</textarea></label>` : ""}
          <label class="notes">${esc(c.action.prompt)}<textarea rows="5" data-f="action" ${committed ? "disabled" : ""}>${esc(T.action || "")}</textarea></label>
          <div class="row" data-disc="0">${committed ? `<span class="meta">Committed ${esc(st.at && st.at[0] || "")}</span>` : `<button class="btn primary" type="button" data-commit="0">Commit and open the next step</button>`}</div><p class="meta dk-err" hidden></p></section>`;
      else {
        const l = c.layers[k - 1];
        html += `<section class="card dk-sec dk-commit" data-k="${k}"><h2>Update</h2>
          <label class="notes">${esc(l.ask || "What changed in your view, and why?")}<textarea rows="5" data-f="update" ${committed ? "disabled" : ""}>${esc(T.update || "")}</textarea></label>
          <h3>Updated probabilities</h3>${predInputs(c, c.predictions, committed ? P : ((st.draft || {})[k] || st.p[k - 1]), committed, "p" + k)}
          <div class="row" data-disc="${k}">${committed ? `<span class="meta">Committed ${esc(st.at && st.at[k] || "")}</span>` : `<button class="btn primary" type="button" data-commit="${k}">Commit and open the next step</button>`}</div><p class="meta dk-err" hidden></p></section>`;
      }
    }
    if (stage > L) html += outcomeHTML(c, st, mark);
    main.innerHTML = html;
    hookCharts(main);
    // text autosave while not committed
    $$(".dk-commit", main).forEach(sec => {
      const k = +sec.dataset.k;
      $$("textarea[data-f]", sec).forEach(t => t.addEventListener("input", () => { st.txt[k] = st.txt[k] || {}; st.txt[k][t.dataset.f] = t.value; save(); }));
      $$("input[type=number]", sec).forEach(i => i.addEventListener("change", () => { const v = readPredsLoose(sec, "p" + k); st.draft = st.draft || {}; st.draft[k] = v; save(); }));
      const row = $(`[data-disc]`, sec); row.appendChild(discussBtn("case", c.id, c.title, () => discState(c, st)));
    });
    $$("[data-commit]", main).forEach(b => b.addEventListener("click", () => {
      const k = +b.dataset.commit, sec = b.closest(".dk-commit"), errEl = $(".dk-err", sec);
      const P = readPreds(sec, "p" + k), T = st.txt[k] || {};
      const need = k === 0 ? [[(T.analysis || "").trim().length >= 80, "Write at least a few sentences of analysis."], [(T.action || "").trim().length >= 20, "Say what you would do with the position."]] : [[(T.update || "").trim().length >= 20, "Say what changed (or why nothing did)."]];
      const miss = need.filter(x => !x[0]).map(x => x[1]); if (!P) miss.unshift("Give every probability as a whole number from 1 to 99.");
      if (miss.length) { errEl.hidden = false; errEl.textContent = miss.join(" "); return; }
      st.p[k] = P; st.at = st.at || []; st.at[k] = today(); st.stage = k + 1; save(); viewCase(main, id);
      const nx = $$(".dk-sec", main).slice(-1)[0]; if (nx) nx.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    if (stage > L) hookOutcome(main, c, st, save);
  }
  function readPredsLoose(root, name) { const o = {}; $$(`[data-${name}]`, root).forEach(i => { const v = parseFloat(i.value); if (v >= 1 && v <= 99) o[i.getAttribute(`data-${name}`)] = v / 100; }); return o; }
  function discState(c, st) {
    const stage = st.stage || 0, L = c.layers.length;
    const where = stage === 0 ? "reading the brief at T, not yet committed" : stage <= L ? `committed at T; now at layer ${stage} ("${c.layers[stage - 1].title}"), not yet committed to the update` : "has seen the outcome and the debrief";
    const committed = (st.p || []).map((P, k) => `${k === 0 ? "At T" : "After layer " + k}: ` + c.predictions.map(q => `${q.id}=${P && typeof P[q.id] === "number" ? Math.round(P[q.id] * 100) + "%" : "?"}`).join(", ")).join("\n");
    const txt = (st.txt || []).map((T, k) => T ? Object.entries(T).map(([f, v]) => `[${k === 0 ? "T" : "layer " + k} ${f}] ${String(v).slice(0, 1500)}`).join("\n") : "").filter(Boolean).join("\n");
    return { stage, revealed: stage > L ? "all" : stage === 0 ? "brief only" : `brief and layers 1..${stage}`, where, committed, notes: txt.slice(0, 5000) };
  }
  function outcomeHTML(c, st, mark) {
    const P0 = st.p[0] || {}, PL = st.p[st.p.length - 1] || {};
    const rows = c.predictions.map(q => { const a = P0[q.id], b = PL[q.id]; return `<tr><td>${q.prompt}<br><span class="meta">${esc(q.note)}</span></td><td>${q.outcome ? "Yes" : "No"}</td><td>${typeof a === "number" ? fmtP(a) : "—"}</td><td>${typeof b === "number" ? fmtP(b) : "—"}</td><td>${typeof a === "number" ? fmtB(brier(a, q.outcome)) : "—"}</td></tr>`; }).join("");
    const mean = arr => arr.length ? arr.reduce((x, y) => x + y, 0) / arr.length : null;
    const b0 = mean(c.predictions.filter(q => typeof P0[q.id] === "number").map(q => brier(P0[q.id], q.outcome)));
    const b1 = mean(c.predictions.filter(q => typeof PL[q.id] === "number").map(q => brier(PL[q.id], q.outcome)));
    const d = c.debrief, R = st.rubric || {};
    return `<section class="card dk-sec dk-out"><h2>Outcome <span class="meta">${esc(c.outcome.when)}</span></h2>${c.reveal ? `<p class="dk-reveal"><b>Revealed:</b> ${esc(c.reveal)}</p>` : ""}
        <div class="prose">${c.outcome.html}</div>${charts(c.outcome.series, { mark, markLabel: "T" })}
        <h3>Your probabilities against what happened</h3>
        <div class="dk-tablewrap"><table class="dk-table"><thead><tr><th>Statement</th><th>Happened</th><th>At T</th><th>Last update</th><th>Brier at T</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="meta">Mean Brier at T: <b>${b0 == null ? "—" : fmtB(b0)}</b>${b1 != null && st.p.length > 1 ? ` · after your last update: <b>${fmtB(b1)}</b>` : ""} · 0.25 is what "50% on everything" scores. A good process can still lose on a single case; the journal judges you on many.</p></section>
      <section class="card dk-sec"><h2>Debrief</h2>
        <h3>Competing explanations</h3>${d.hypotheses.map((h, k) => `<div class="dk-hyp"><p><b>H${k + 1}.</b> ${h.claim}</p><div class="dk-hyp-ev"><div><h4>For</h4><ul>${h.for.map(x => `<li>${x}</li>`).join("")}</ul></div><div><h4>Against</h4><ul>${h.against.map(x => `<li>${x}</li>`).join("")}</ul></div></div></div>`).join("")}
        <h3>Signals that were there at T</h3><ul>${d.missedSignals.map(x => `<li>${x}</li>`).join("")}</ul>
        <h3>Traps</h3><ul>${d.traps.map(x => `<li>${x}</li>`).join("")}</ul>
        <h3>Base rates</h3><ul>${d.baseRates.map(x => `<li>${x}</li>`).join("")}</ul>
        <h3>Sources</h3><ul class="refs">${c.sources.map(s => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label)}</li>`).join("")}</ul></section>
      <section class="card dk-sec"><h2>Grade your reasoning, not the result</h2>
        <div class="dk-rubric">${RUBRIC.map(([k, t, help]) => `<div class="dk-rrow"><div><b>${t}</b><p class="meta">${help}</p></div><div class="seg small">${LEVEL.map((lv, j) => `<button type="button" data-rk="${k}" data-rv="${j}" class="${R[k] === j ? "on" : ""}">${lv}</button>`).join("")}</div></div>`).join("")}</div>
        <label class="notes">What did my reasoning miss? (saved to the misconception log, comes back in review)<textarea rows="3" id="dkMis" placeholder="e.g. I judged the trade in local currency; my investors are in dollars."></textarea></label>
        <div class="row"><button class="btn" type="button" id="dkMisSave">Save to misconception log</button><span class="meta" id="dkMisMsg"></span></div>
        <div class="row" id="dkDiscEnd"></div></section>`;
  }
  function hookOutcome(main, c, st, save) {
    if (!st.done) { st.done = true; st.doneOn = today(); save(); }
    $$("[data-rk]", main).forEach(b => b.addEventListener("click", () => { st.rubric = st.rubric || {}; st.rubric[b.dataset.rk] = +b.dataset.rv; save(); $$(`[data-rk="${b.dataset.rk}"]`, main).forEach(x => x.classList.toggle("on", x === b)); }));
    $("#dkMisSave").addEventListener("click", () => {
      const t = $("#dkMis").value.trim(); if (!t || !window.Store) return;
      const s = Store.load(), mid = Store.uid("m"); s.mis[mid] = { qid: c.id, unit: "macro-flows", prompt: "Macro desk · " + c.title, text: t, date: Store.today() }; Store.save(); Store.schedule("M:" + mid, 1);
      $("#dkMis").value = ""; $("#dkMisMsg").textContent = "Saved. It will come back in Review.";
    });
    $("#dkDiscEnd").appendChild(discussBtn("case", c.id, c.title, () => discState(c, st)));
  }

  /* ---------- live forecasts ---------- */
  function viewLive(main) {
    const open = D.live.filter(q => outcomeOf(q) == null).sort((a, b) => a.resolveBy.localeCompare(b.resolveBy));
    const closed = D.live.filter(q => outcomeOf(q) != null).sort((a, b) => b.resolveBy.localeCompare(a.resolveBy));
    main.innerHTML = `${crumbs("<span>Live forecasts</span>")}<header class="mod-h"><h1>Live forecasts</h1><p class="lede">Questions about now. Each has a date and a rule that settles it. Put a probability on it, write why, and say what you would do; once committed it is locked. Numeric rules are settled from FRED by <code>tools/macro-data/resolve-live.mjs</code>; the rest you settle yourself, honestly.</p></header>${tabs("live")}
      <p class="meta" id="dkStatus">${esc(status)}</p>
      ${open.map(q => liveCard(q)).join("") || `<p class="meta">No open questions. Ask Claude Code for this week's set.</p>`}
      ${closed.length ? `<h2 class="section-h">Settled</h2>${closed.map(q => liveCard(q)).join("")}` : ""}`;
    hookCharts(main);
    $$(".dk-live", main).forEach(card => {
      const id = card.dataset.id, q = D.live.find(x => x.id === id), st = S.live[id] = S.live[id] || { t: 0 };
      const save = () => { st.t = now(); changed(); };
      $$("textarea[data-f]", card).forEach(t => t.addEventListener("input", () => { st[t.dataset.f] = t.value; save(); }));
      const c = $("[data-lc]", card);
      if (c) c.addEventListener("click", () => {
        const v = parseFloat($("input[type=number]", card).value), err = $(".dk-err", card);
        if (!(v >= 1 && v <= 99)) { err.hidden = false; err.textContent = "Give a whole-number probability from 1 to 99."; return; }
        if ((st.why || "").trim().length < 20) { err.hidden = false; err.textContent = "Write a sentence or two on why."; return; }
        st.p = v / 100; st.at = today(); save(); viewLive(main);
      });
      $$("[data-mo]", card).forEach(b => b.addEventListener("click", () => { st.mo = +b.dataset.mo; st.mt = today(); save(); viewLive(main); }));
      $(".row.disc", card).appendChild(discussBtn("live", id, q.prompt.replace(/<[^>]+>/g, "").slice(0, 80), () => ({ stage: typeof st.p === "number" ? 1 : 0, where: typeof st.p === "number" ? `committed ${Math.round(st.p * 100)}% on ${st.at}` : "not yet committed", committed: typeof st.p === "number" ? `${Math.round(st.p * 100)}%` : "", notes: [st.why && "Why: " + st.why, st.action && "Action: " + st.action].filter(Boolean).join("\n").slice(0, 4000), revealed: outcomeOf(q) == null ? "question only" : "settled" })));
    });
  }
  function liveCard(q) {
    const st = S.live[q.id] || {}, locked = typeof st.p === "number", o = outcomeOf(q), r = D.res[q.id];
    const isDue = q.resolveBy <= today();
    return `<article class="card dk-live" data-id="${q.id}">
      <div class="pane-h"><span class="badge">${esc(q.topic)}</span><span class="meta">opened ${esc(q.opened)} · settles ${esc(q.resolveBy)}</span></div>
      <h3 class="dk-q">${q.prompt}</h3>
      <p class="meta"><b>Settled by:</b> ${esc(q.criterion.text)}</p>
      <details${locked ? "" : " open"}><summary>Context, data and what is priced</summary><div class="prose">${q.context}</div>
        <h4>What the market is pricing</h4><ul>${[].concat(q.priced).map(x => `<li>${x}</li>`).join("")}</ul>
        ${charts(q.series)}
        ${q.sources.length ? `<ul class="refs">${q.sources.map(s => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label)}</li>`).join("")}</ul>` : ""}</details>
      <div class="dk-call">
        <label class="dk-p">Your probability <input type="number" min="1" max="99" step="1" inputmode="numeric" value="${locked ? Math.round(st.p * 100) : ""}" ${locked ? "disabled" : ""}> %</label>
        <label class="notes">Why<textarea rows="3" data-f="why" ${locked ? "disabled" : ""}>${esc(st.why || "")}</textarea></label>
        <label class="notes">What you would do (position, hedge, trigger)<textarea rows="2" data-f="action" ${locked ? "disabled" : ""}>${esc(st.action || "")}</textarea></label>
        ${locked ? `<p class="meta">Committed ${esc(st.at || "")}</p>` : `<button class="btn primary" type="button" data-lc>Commit</button>`}<p class="meta dk-err" hidden></p>
      </div>
      ${o != null ? `<p class="dk-res ${o ? "yes" : "no"}"><b>${o ? "Happened" : "Did not happen"}</b>${r && r.value != null ? ` · value ${esc(String(r.value))}${r.date ? " on " + esc(r.date) : ""}` : st.mo != null ? " · settled by you" : ""}${locked ? ` · your Brier ${fmtB(brier(st.p, o))}` : ""}</p>`
        : isDue && locked && q.criterion.type === "manual" ? `<div class="row"><span class="meta">Past its date. Did it happen?</span><button class="btn good" type="button" data-mo="1">Yes</button><button class="btn bad" type="button" data-mo="0">No</button></div>`
        : isDue && locked ? `<p class="meta">Past its date: run <code>node tools/macro-data/resolve-live.mjs</code> to settle it from FRED.</p>` : ""}
      <div class="row disc"></div></article>`;
  }

  /* ---------- journal ---------- */
  function viewJournal(main) {
    const sc = allScored().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const bins = Array.from({ length: 10 }, () => ({ n: 0, hit: 0, p: 0 }));
    sc.forEach(x => { const k = Math.min(9, Math.floor(x.p * 10)); bins[k].n++; bins[k].hit += x.o; bins[k].p += x.p; });
    const mb = sc.length ? sc.reduce((a, x) => a + brier(x.p, x.o), 0) / sc.length : null;
    const base = sc.length ? sc.reduce((a, x) => a + x.o, 0) / sc.length : null;
    const topics = {}; sc.forEach(x => { const t = topics[x.topic] = topics[x.topic] || { n: 0, b: 0 }; t.n++; t.b += brier(x.p, x.o); });
    const W = 300, H = 300, P = 34, X = v => P + v * (W - P - 10), Y = v => H - P - v * (H - P - 10);
    const dots = bins.map(b => b.n ? `<circle cx="${X(b.p / b.n).toFixed(1)}" cy="${Y(b.hit / b.n).toFixed(1)}" r="${Math.min(12, 4 + Math.sqrt(b.n) * 1.6).toFixed(1)}" class="dk-cal"><title>said ${fmtP(b.p / b.n)} on average · happened ${fmtP(b.hit / b.n)} · n=${b.n}</title></circle>` : "").join("");
    main.innerHTML = `${crumbs("<span>Calibration journal</span>")}<header class="mod-h"><h1>Calibration journal</h1><p class="lede">Every probability you committed that has an outcome: the first call on each case (at T) and each live forecast. Dots on the diagonal mean that what you call 70% happens about 70% of the time.</p></header>${tabs("journal")}
      <div class="dk-stats"><div class="card"><b>${sc.length}</b><span>scored probabilities</span></div><div class="card"><b>${mb == null ? "—" : fmtB(mb)}</b><span>your mean Brier</span></div>
        <div class="card"><b>${base == null ? "—" : fmtB(base * (1 - base))}</b><span>Brier of always saying the base rate (${base == null ? "—" : fmtP(base)})</span></div></div>
      ${sc.length < 50 ? `<p class="meta">With ${sc.length} outcome(s) the picture is mostly noise; read it after about 50.</p>` : ""}
      <div class="grid two"><figure class="card"><figcaption><b>Calibration</b> <span class="meta">(dot size = number of forecasts)</span></figcaption>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Calibration chart">
          ${[0, .25, .5, .75, 1].map(v => `<line x1="${X(0)}" x2="${X(1)}" y1="${Y(v)}" y2="${Y(v)}" class="dk-grid"/><text x="${P - 4}" y="${Y(v) + 3}" class="dk-tick" text-anchor="end">${v * 100}%</text><text x="${X(v)}" y="${H - P + 14}" class="dk-tick" text-anchor="middle">${v * 100}%</text>`).join("")}
          <line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" class="dk-diag"/>${dots}
          <text x="${X(.5)}" y="${H - 4}" class="dk-tick" text-anchor="middle">your probability</text><text x="10" y="${Y(.5)}" class="dk-tick" transform="rotate(-90 10 ${Y(.5)})" text-anchor="middle">how often it happened</text></svg></figure>
        <div class="card"><h3>By topic</h3>${Object.keys(topics).length ? `<table class="dk-table"><thead><tr><th>Topic</th><th>n</th><th>Brier</th></tr></thead><tbody>${Object.entries(topics).map(([t, v]) => `<tr><td>${esc(t)}</td><td>${v.n}</td><td>${fmtB(v.b / v.n)}</td></tr>`).join("")}</tbody></table>` : `<p class="meta">Nothing scored yet.</p>`}</div></div>
      <h2 class="section-h">All scored</h2>
      <div class="dk-tablewrap"><table class="dk-table"><thead><tr><th>Date</th><th>Statement</th><th>You</th><th>Outcome</th><th>Brier</th></tr></thead><tbody>${sc.map(x => `<tr><td>${esc(x.date)}</td><td>${x.label.replace(/<[^>]+>/g, "").slice(0, 160)}</td><td>${fmtP(x.p)}</td><td>${x.o ? "Yes" : "No"}</td><td>${fmtB(brier(x.p, x.o))}</td></tr>`).join("")}</tbody></table></div>`;
  }

  function view(main, sub, id) {
    if (sub === "case") viewCase(main, id);
    else if (sub === "cases") viewCases(main);
    else if (sub === "live") viewLive(main);
    else if (sub === "journal") viewJournal(main);
    else viewHome(main);
    sync();
  }
  // For the daily notice (js/today.js): live questions open for a call, and ones past their deadline still unsettled.
  const brief = () => ({ todo: D.live.filter(q => needsCall(q) && q.opened <= today() && q.resolveBy > today()).length, due: D.live.filter(q => due(q) && !needsCall(q)).length });
  window.LAB_DESK = { view, state: () => S, brief };
})();
