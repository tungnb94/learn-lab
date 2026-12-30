/* Quant Study Lab — app shell (no build step). */
(function () {
  "use strict";
  const S = { subjects: [], mods: {}, ext: {}, mats: {}, feeds: {}, readings: {}, why: {} };
  window.LAB = {
    subject(o) { S.subjects.push(o); },
    module(sid, m) { m.subject = sid; S.mods[m.id] = m; },
    extend(id, x) { S.ext[id] = x; },
    reading(lessonId, html) { S.readings[lessonId] = html; },   // full written lesson for an external-course lesson (data/<subject>/r/)
    why(map) { Object.assign(S.why, map); },   // what a lesson is for, shown at its end (data/why.js, from content/why/)
    material(m) { m.isMaterial = true; S.mats[m.id] = m; },
    feed(w) { S.feeds[w.week] = w; },
    // Macro desk (js/desk.js): cases cut at a date, live forecast questions, and their settled outcomes
    cases(list) { const d = window.LAB_DESK_DATA = window.LAB_DESK_DATA || { cases: [], live: [], res: {} }; list.forEach(c => { if (!d.cases.some(x => x.id === c.id)) d.cases.push(c); }); },
    live(list) { const d = window.LAB_DESK_DATA = window.LAB_DESK_DATA || { cases: [], live: [], res: {} }; list.forEach(q => { if (!d.live.some(x => x.id === q.id)) d.live.push(q); }); },
    liveRes(map) { const d = window.LAB_DESK_DATA = window.LAB_DESK_DATA || { cases: [], live: [], res: {} }; Object.assign(d.res, map); }
  };

  /* ---------- helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const main = () => $("#main");
  const pct = x => Math.round(x * 100);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const subjOf = id => S.subjects.find(s => s.id === id);
  const modsOf = s => s.modules.map(id => S.mods[id]).filter(Boolean);
  const allMods = () => S.subjects.flatMap(modsOf);
  const allMats = () => Object.values(S.mats).sort((a, b) => String(b.addedOn).localeCompare(String(a.addedOn)));
  const allUnits = () => allMods().concat(allMats());
  const unitOf = id => S.mods[id] || S.mats[id];
  const unitHref = (u, tab) => u.isMaterial ? `#/mat/${u.id}/${tab || "overview"}` : `#/m/${u.id}/${tab || "learn"}`;
  const cardKey = (u, i) => u.id + "#" + i;
  const strip = html => { const d = document.createElement("div"); d.innerHTML = html; return (d.textContent || "").replace(/\s+/g, " ").trim(); };
  const TYPE_LABEL = { derive: "Derive", critique: "Critique", counterexample: "Counterexample", predict: "Predict", design: "Design", connect: "Connect", debate: "Debate" };

  function renderMath(node) {
    if (!window.renderMathInElement) return;
    try {
      window.renderMathInElement(node, {
        delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
        throwOnError: false, ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"]
      });
    } catch (e) { /* leave raw TeX */ }
  }
  function tex(src, display) {
    if (window.katex) { try { return window.katex.renderToString(src, { throwOnError: false, displayMode: !!display }); } catch (e) { } }
    return "<code>" + esc(src) + "</code>";
  }
  function download(name, text, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  // Send a ready-made prompt to the Ask Claude panel (the answer appears there); copy it instead if the panel is missing.
  function askClaude(text, label, btn) {
    text = text.replace(/^\/socratic-tutor\s+/, "");
    if (window.LAB_ASK && window.LAB_ASK.ask) window.LAB_ASK.ask(text, label); else copyText(text, btn);
  }
  async function copyText(text, btn) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (e2) { ok = false; } ta.remove();
    }
    if (btn) { const t = btn.textContent; btn.textContent = ok ? "Copied ✓" : "Copy failed — select manually"; setTimeout(() => { btn.textContent = t; }, 1800); }
    return ok;
  }
  const bar = (x, label) => `<div class="bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct(x)}" aria-label="${esc(label || "progress")}"><span style="width:${pct(x)}%"></span></div>`;
  const srcLine = s => !s ? "" : `<span class="src">${esc(s.relation === "original" ? "Original question" : s.relation)}${s.relation === "original" ? "" : ": "}${s.relation === "original" ? "" : (s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label))}</span>`;

  /* ---------- progress ---------- */
  function unitProgress(u) {
    const st = Store.load();
    const Q = (u.questions || []).length, qs = (u.questions || []).filter(q => (st.answers[q.id] || {}).rating === 2).length;
    const PR = (u.problems || []).length, ps = (u.problems || []).filter(p => (st.probs[p.id] || {}).rating === 2).length;
    const qf = PR ? 0.5 * (Q ? qs / Q : 0) + 0.5 * (ps / PR) : (Q ? qs / Q : 0);
    const C = (u.flashcards || []).length, cm = (u.flashcards || []).filter((_, i) => Store.mastered(cardKey(u, i))).length;
    if (u.isMaterial) {
      const O = u.outline.length, orr = u.outline.filter(o => (st.matRead[u.id] || {})[o.id]).length;
      return { O, orr, Q, qs, PR, ps, C, cm, total: 0.4 * (O ? orr / O : 0) + 0.45 * qf + 0.15 * (C ? cm / C : 0) };
    }
    const L = u.lessons.length, lr = u.lessons.filter(l => st.lessons[l.id]).length;
    const P = u.projects.length, pd = u.projects.filter(p => (st.projects[p.id] || {}).status === "done").length;
    const total = 0.25 * (lr / L) + 0.3 * qf + 0.15 * (C ? cm / C : 0) + 0.3 * (P ? pd / P : 0);
    return { L, lr, Q, qs, PR, ps, C, cm, P, pd, total };
  }
  function dueItems() {
    const st = Store.load(), out = [];
    // unseen flashcards enter review only once the unit has been started (a lesson/section read or a question answered)
    const started = u => u.isMaterial ? Object.keys(st.matRead[u.id] || {}).length > 0 : u.lessons.some(l => st.lessons[l.id]) || (u.questions || []).some(q => st.answers[q.id]);
    allUnits().forEach(u => {
      const on = started(u);
      (u.flashcards || []).forEach((_, i) => { const k = cardKey(u, i); if (on ? Store.isDue(k) : Store.isScheduledDue(k)) out.push({ kind: "card", u, i }); });
      (u.questions || []).forEach(q => { if (Store.isScheduledDue("Q:" + q.id)) out.push({ kind: "q", u, q }); });
      (u.problems || []).forEach(p => { if (Store.isScheduledDue("P:" + p.id)) out.push({ kind: "prob", u, p }); });
    });
    Object.entries(st.mis).forEach(([id, m]) => { if (Store.isScheduledDue("M:" + id)) out.push({ kind: "mis", id, m }); });
    return out;
  }
  window.LAB_READ = id => !!Store.load().lessons[id];   // is this lesson ticked as done? (reading lists of the roadmap tasks)
  window.LAB_DUE = () => dueItems().length;   // read by the daily notice (js/today.js)
  function updateDue() { const n = dueItems().length, el = $("#dueCount"); if (el) { el.hidden = !n; el.textContent = n; } }

  /* ---------- home ---------- */
  function viewHome() {
    const st = Store.load(), due = dueItems().length, streak = Store.streak();
    const last = st.pos.last && unitOf(st.pos.last);
    const nMis = Object.keys(st.mis).length, nHyp = Object.keys(st.hyps).length;
    main().innerHTML = `
      <section class="hero">
        <div>
          <p class="eyebrow">Personal study lab</p>
          <h1>Learn it, argue with it,<br>then find the frontier.</h1>
          <p class="lede">Each module runs one loop: <b>lesson → deep questions → prediction lab → teach it back → project → frontier</b>. Your own papers and lecture notes get the same treatment under <a href="#/materials">Materials</a>.</p>
        </div>
        <div class="hero-stats">
          <div class="stat"><span class="num">${streak}</span><span>day streak</span></div>
          <div class="stat"><span class="num">${due}</span><span>due for review</span></div>
          <div class="stat"><span class="num">${nHyp}</span><span>hypotheses</span></div>
          ${due ? `<a class="btn primary" href="#/review">Review ${due} item${due > 1 ? "s" : ""}</a>` : ""}
          ${last ? `<a class="btn" href="${(() => { if (last.isMaterial || st.pos.tab !== "learn") return unitHref(last, st.pos.tab); const k = last.lessons.findIndex(l => !st.lessons[l.id]); return `#/m/${last.id}/learn/${Math.max(0, k)}`; })()}">Continue: ${esc(last.title)}</a>` : ""}
        </div>
      </section>
      <h2 class="section-h">My courses</h2>
      <div class="grid subjects">
        ${S.subjects.map(s => {
          const ms = modsOf(s), p = subjProgress(s), up = nextUp(s);
          return `<a class="card subject" href="#/s/${s.id}" style="--sc:${esc(s.color || "var(--accent)")}">
            <span class="glyph" aria-hidden="true">${esc(s.glyph || "•")}</span><h3>${esc(s.title)}</h3><p>${esc(s.blurb)}</p>
            <p class="meta">${ms.length} modules · ${ms.reduce((a, m) => a + m.lessons.length, 0)} lessons · ${pct(p)}% complete</p>${bar(p, s.title + " progress")}${up ? `<p class="next-up"><b>${up.started ? "Next up" : "Start with"}:</b> ${esc(up.l.title)}</p>` : ""}</a>`;
        }).join("")}
        <a class="card subject" href="#/materials" style="--sc:var(--hi)"><span class="glyph" aria-hidden="true">✎</span><h3>My Materials</h3>
          <p>Papers and lecture notes you bring yourself, turned into outlines, deep questions and connections by <code>/study-material</code> in Claude Code.</p>
          <p class="meta">${allMats().length} material(s) on this device</p></a>
        <a class="card subject" href="kids/" style="--sc:#F9A825"><span class="glyph" aria-hidden="true">⚖</span><h3>Bé học: Cân thăng bằng</h3>
          <p>Balance-scale maths game for a 5-year-old (Vietnamese voice, tablet, touch and drag): four worlds, tools to swap and cancel, and a 10-question exam mode.</p>
          <p class="meta">Separate app · install from its own page</p></a>
        <div class="card subject planned"><span class="glyph" aria-hidden="true">+</span><h3>Next subjects</h3>
          <p>GPU / CUDA performance — added one at a time in the same format.</p></div>
      </div>
      <div class="grid two">
        ${feedWeeks().length ? `<a class="card linkcard" href="#/feed"><h3>Weekly feed · ${esc(feedWeeks()[0])}</h3><p>This week's papers, blogs and podcasts ranked by your keywords, linked to the modules they touch. ${savedFeed().length} saved so far.</p></a>` : ""}
        <a class="card linkcard" href="#/lab"><h3>Prediction Lab</h3><p>Commit to a number, then run the simulation. Being wrong on record is the point.</p></a>
        <a class="card linkcard" href="#/ideas"><h3>Idea Lab</h3><p>Collide concepts from different modules and turn the good collisions into falsifiable hypotheses.</p></a>
        <a class="card linkcard" href="#/mistakes"><h3>Misconception log</h3><p>${nMis} recorded. Knowing how you go wrong is worth more than knowing what you got right.</p></a>
      </div>`;
  }

  /* ---------- course structure (course home + course player) ---------- */
  const labsFor = id => (window.LABS || []).filter(l => l.module === id);
  const fmtMin = n => n >= 60 ? `${Math.floor(n / 60)}h${n % 60 ? " " + (n % 60) + "m" : ""}` : `${n} min`;
  function modTabs(m) {
    return [["learn", "Lessons"], ["cheatsheet", "Cheatsheet"]].concat((m.problems || []).length ? [["problems", "Problems"]] : []).concat([["questions", "Deep Questions"]])
      .concat(labsFor(m.id).length ? [["lab", "Lab"]] : [])
      .concat([["teach", "Teach it"], ["cards", "Flashcards"], ["projects", "Projects"], ["frontier", "Frontier"]]);
  }
  // Every item of a module in study order: the lessons, then practice and application.
  function modItems(m) {
    const st = Store.load(), p = unitProgress(m);
    const lessons = m.lessons.map((l, k) => ({ group: "Lessons", tab: "learn", arg: k, href: `#/m/${m.id}/learn/${k}`, title: l.title, kind: "Reading", meta: l.minutes ? l.minutes + " min" : "", done: !!st.lessons[l.id] }));
    const info = {
      cheatsheet: ["Reference", `${m.cheatsheet.length} entries`, null],
      problems: ["Problem set", `${p.ps}/${p.PR} solid`, p.PR && p.ps === p.PR],
      questions: ["Open questions", `${p.qs}/${p.Q} solid`, p.Q && p.qs === p.Q],
      lab: ["Simulation", `${labsFor(m.id).length} lab${labsFor(m.id).length > 1 ? "s" : ""}`, null],
      teach: ["Explain it in your own words", "", !!String(st.teach[m.id] || "").trim()],
      cards: ["Spaced repetition", `${p.cm}/${p.C} mastered`, p.C && p.cm === p.C],
      projects: ["Build", `${p.pd}/${p.P} done`, p.P && p.pd === p.P],
      frontier: ["Research threads", "", null]
    };
    const rest = modTabs(m).slice(1).map(([k, label]) => ({ group: "Practice and apply", tab: k, href: `#/m/${m.id}/${k}`, title: label, kind: info[k][0], meta: info[k][1], done: info[k][2] }));
    return lessons.concat(rest);
  }
  function itemList(items, active) {
    let out = "", g = "";
    items.forEach(it => {
      if (it.group !== g) { out += (g ? "</ol>" : "") + `<p class="ol-g">${esc(it.group)}</p><ol class="ol-items">`; g = it.group; }
      const on = it === active;
      out += `<li><a href="${it.href}" class="${on ? "on" : ""}"${on ? ' aria-current="page"' : ""}><span class="ck${it.done ? " done" : it.done === null ? " na" : ""}" aria-hidden="true">${it.done ? "✓" : ""}</span><span class="it"><span class="it-t">${esc(it.title)}</span><small>${esc(it.kind)}${it.meta ? " · " + esc(it.meta) : ""}${it.done ? '<span class="sr"> (completed)</span>' : ""}</small></span></a></li>`;
    });
    return out + (g ? "</ol>" : "");
  }
  const subjProgress = s => { const ms = modsOf(s); return ms.length ? ms.reduce((a, m) => a + unitProgress(m).total, 0) / s.modules.length : 0; };
  // First lesson not yet completed, in course order.
  function nextUp(s) {
    const st = Store.load();
    for (const m of modsOf(s)) { const k = m.lessons.findIndex(l => !st.lessons[l.id]); if (k >= 0) return { m, k, l: m.lessons[k], href: `#/m/${m.id}/learn/${k}`, started: modsOf(s).some(x => x.lessons.some(l => st.lessons[l.id])) }; }
    return null;
  }

  function viewSubject(sid) {
    const s = subjOf(sid); if (!s) return notFound();
    const ms = modsOf(s), up = nextUp(s), tot = subjProgress(s), ps = ms.map(unitProgress);
    const sum = k => ps.reduce((a, p) => a + (p[k] || 0), 0);
    const mins = ms.reduce((a, m) => a + m.lessons.reduce((b, l) => b + (l.minutes || 0), 0), 0);
    const due = dueItems().filter(d => d.u && d.u.subject === sid).length;
    const row = (label, a, b) => b ? `<li><span>${label}</span><b>${a}/${b}</b></li>` : "";
    main().innerHTML = `
      <nav class="crumbs"><a href="#/">Home</a><span>›</span><span>${esc(s.title)}</span></nav>
      <header class="course-h" style="--sc:${esc(s.color)}">
        <div class="course-h-main"><p class="eyebrow">Course</p><h1>${esc(s.title)}</h1><p class="lede">${esc(s.blurb)}</p>
          ${s.course ? `<p class="meta">Follows: ${s.course.url ? `<a href="${esc(s.course.url)}" target="_blank" rel="noopener">${esc(s.course.name)}</a>` : esc(s.course.name)}${s.course.note ? ` — ${esc(s.course.note)}` : ""}</p>` : ""}
          ${s.roadmap ? `<p class="meta">Roadmap: ${esc(s.roadmap)}</p>` : ""}
          ${s.desk ? `<p class="course-desk"><a class="btn primary" href="${esc(s.desk.href)}">${esc(s.desk.label)}</a> <span class="meta">${esc(s.desk.note || "")}</span></p>` : ""}
          <ul class="facts"><li><b>${ms.length}</b> modules</li><li><b>${sum("L")}</b> lessons</li><li><b>≈ ${fmtMin(mins)}</b> of reading</li>${sum("PR") ? `<li><b>${sum("PR")}</b> problems</li>` : ""}<li><b>${sum("Q")}</b> deep questions</li></ul>
        </div>
        <div class="course-h-cta">
          ${up ? `<a class="btn primary big" href="${up.href}">${up.started ? "Resume" : "Start"} learning</a><p class="meta">${up.started ? "Next up" : "First lesson"}: ${esc(up.l.title)}</p>` : `<p class="meta">All lessons completed ✓</p>`}
        </div>
      </header>
      <div class="course-home">
        <section aria-label="Syllabus">
          <h2 class="section-h">Syllabus</h2>
          ${s.modules.map((id, i) => {
            const m = S.mods[id];
            if (!m) return `<div class="wk planned"><div class="wk-sum"><span class="no">${i + 1}</span><div><p class="meta">Module ${i + 1}</p><h3>${esc((s.planned || {})[id] || id)}</h3><p class="meta">In preparation</p></div></div></div>`;
            const p = unitProgress(m), mm = m.lessons.reduce((b, l) => b + (l.minutes || 0), 0);
            return `<details class="wk"${up && up.m === m ? " open" : ""}>
              <summary class="wk-sum"><span class="no${p.lr === p.L ? " done" : ""}">${p.lr === p.L ? "✓" : i + 1}</span>
                <div><p class="meta">Module ${i + 1}</p><h3>${esc(m.title)}</h3><p>${esc(m.summary)}</p>
                  <p class="meta">${p.L} lessons · ${fmtMin(mm)}${p.PR ? ` · ${p.PR} problems` : ""} · ${p.Q} deep questions${labsFor(m.id).length ? " · lab" : ""} · ${p.lr}/${p.L} completed</p>${bar(p.total, m.title)}</div>
                <span class="chev" aria-hidden="true">⌄</span></summary>
              <div class="wk-body">${itemList(modItems(m))}</div></details>`;
          }).join("")}
        </section>
        <aside class="course-side">
          <div class="card"><h3>Your progress</h3>${bar(tot, s.title)}<p class="meta">${pct(tot)}% complete</p>
            <ul class="kv">${row("Lessons", sum("lr"), sum("L"))}${row("Problems solid", sum("ps"), sum("PR"))}${row("Deep questions solid", sum("qs"), sum("Q"))}${row("Flashcards mastered", sum("cm"), sum("C"))}${row("Projects done", sum("pd"), sum("P"))}</ul>
            ${due ? `<a class="btn" href="#/review">Review ${due} due item${due > 1 ? "s" : ""}</a>` : ""}</div>
          <div class="card"><h3>How each module runs</h3><p class="meta">Lessons → problems → deep questions → lab → teach it back → flashcards → project → frontier. Lessons count for a quarter of a module; the rest is earned by practice.</p></div>
        </aside>
      </div>`;
  }

  /* ---------- module: the course player ---------- */
  let redrawOutline = () => { };
  let ctxNow = null;                       // what is open right now, for the Ask Claude panel (js/ask.js)
  window.LAB_CTX = () => ctxNow;
  window.LAB_SETCTX = c => { ctxNow = c || null; document.dispatchEvent(new Event("lab:ctx")); };   // pages drawn outside this file (the task workspace) say what is open
  function seqAround(m, tab, arg) {
    const s = subjOf(m.subject), seq = modsOf(s).flatMap(x => modItems(x).map(it => Object.assign(it, { m: x })));
    const i = seq.findIndex(it => it.m === m && it.tab === tab && (tab !== "learn" || it.arg === arg));
    return { cur: seq[i], prev: seq[i - 1], next: seq[i + 1] };
  }
  function outlineHTML(s, m, tab, arg) {
    const tot = subjProgress(s);
    return `<div class="ol-head"><a class="ol-course" href="#/s/${s.id}"><small>← Course home</small><b>${esc(s.title)}</b></a><button class="icon-btn small ol-close" type="button" aria-label="Close outline">✕</button></div>
      ${bar(tot, s.title)}<p class="meta ol-pct">${pct(tot)}% complete</p>
      ${s.modules.map((id, i) => {
        const x = S.mods[id];
        if (!x) return `<div class="ol-mod planned"><div class="ol-sum"><span class="ol-no">Module ${i + 1}</span><span class="ol-t">${esc((s.planned || {})[id] || id)}</span></div></div>`;
        const p = unitProgress(x), items = modItems(x), cur = x === m;
        return `<details class="ol-mod${cur ? " cur" : ""}"${cur ? " open" : ""}><summary class="ol-sum"><span class="ol-no">Module ${i + 1} · ${p.lr}/${p.L}</span><span class="ol-t">${esc(x.title)}</span></summary>
          ${itemList(items, cur ? items.find(it => it.tab === tab && (tab !== "learn" || it.arg === arg)) : null)}</details>`;
      }).join("")}`;
  }
  function viewModule(mid, tab, arg) {
    const m = S.mods[mid]; if (!m) return notFound();
    const s = subjOf(m.subject), TABS = modTabs(m); tab = TABS.some(t => t[0] === tab) ? tab : "learn";
    const li = Math.max(0, Math.min(m.lessons.length - 1, parseInt(arg, 10) || 0));
    const st = Store.load(); st.pos.last = mid; st.pos.tab = tab; Store.save();
    const idx = s.modules.indexOf(mid), { cur, prev, next } = seqAround(m, tab, li);
    const lnk = (it, dir) => !it ? "<span></span>" : `<a class="pg ${dir}" href="${it.href}"><small>${dir === "prev" ? "← Previous" : "Next →"}${it.m !== m ? " · " + esc(it.m.title) : ""}</small><b>${esc(it.title)}</b></a>`;
    main().innerHTML = `
      <div class="course" id="course">
        <aside class="outline" id="outline" aria-label="Course outline"></aside>
        <div class="ol-back" id="olBack"></div>
        <div class="stage">
          <div class="stage-bar"><button class="btn small" id="olOpen" type="button" aria-controls="outline" aria-expanded="false">☰ Outline</button>
            <span class="sb-t">Module ${idx + 1} · ${esc(tab === "learn" ? `Lesson ${li + 1} of ${m.lessons.length}` : cur.title)}</span>
            <span class="sb-nav">${prev ? `<a class="btn small" href="${prev.href}" aria-label="Previous item">←</a>` : ""}${next ? `<a class="btn small" href="${next.href}" aria-label="Next item">→</a>` : ""}</span></div>
          <nav class="crumbs"><a href="#/">Home</a><span>›</span><a href="#/s/${s.id}">${esc(s.title)}</a><span>›</span><span>Module ${idx + 1}: ${esc(m.title)}</span></nav>
          <details class="about"><summary>About this module</summary><p class="lede">${esc(m.summary)}</p>
            <p class="sources"><span class="meta">Read:</span> ${m.sources.map(x => x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a>` : `<span>${esc(x.label)}</span>`).join(" · ")}</p></details>
          ${tab === "learn" ? "" : `<header class="item-h"><p class="eyebrow">${esc(cur.kind)}</p><h1>${esc(cur.title)}</h1></header>`}
          <section id="pane" class="pane"></section>
          <nav class="pager items" aria-label="Previous and next item">${lnk(prev, "prev")}${lnk(next, "next")}</nav>
        </div>
      </div>`;
    const course = $("#course"), outline = $("#outline");
    const setOpen = on => { course.classList.toggle("open", on); $("#olOpen").setAttribute("aria-expanded", on ? "true" : "false"); };
    redrawOutline = () => {
      if (!outline.isConnected) return;
      const top = outline.scrollTop, open = $$("details", outline).map(d => d.open);
      outline.innerHTML = outlineHTML(s, m, tab, li);
      if (open.length) $$("details", outline).forEach((d, k) => { d.open = open[k]; });
      outline.scrollTop = top;
    };
    redrawOutline();
    ctxNow = { course: s.title, module: m.title, moduleId: m.id, item: tab === "learn" ? m.lessons[li].title : m.title + " — " + cur.title, lessonId: tab === "learn" ? m.lessons[li].id : "",
      noteId: tab === "learn" ? m.lessons[li].id : m.id + "--" + tab, noteTitle: s.title + " · " + (tab === "learn" ? m.lessons[li].title : m.title + " — " + cur.title), href: tab === "learn" ? `#/m/${m.id}/learn/${li}` : `#/m/${m.id}/${tab}` };
    const on = $("a.on", outline); if (on && on.offsetTop + on.offsetHeight > outline.clientHeight) outline.scrollTop = on.offsetTop - outline.clientHeight / 2;
    $("#olOpen").addEventListener("click", () => setOpen(true));
    $("#olBack").addEventListener("click", () => setOpen(false));
    outline.addEventListener("click", e => { if (e.target.closest(".ol-close") || e.target.closest("a.on")) setOpen(false); });
    const pane = $("#pane");
    // practice panes change progress (ratings, cards, projects): keep the outline counts in step
    if (tab !== "learn") pane.addEventListener("click", () => setTimeout(redrawOutline, 250));
    ({ learn: paneLearn, cheatsheet: paneCheat, problems: paneProblems, questions: paneQuestions, lab: paneModuleLab, teach: paneTeach, cards: paneCards, projects: paneProjects, frontier: paneFrontier })[tab](pane, m, arg);
  }

  function paneLearn(pane, m, arg) {
    const st = Store.load();
    const i = Math.max(0, Math.min(m.lessons.length - 1, parseInt(arg, 10) || 0)), l = m.lessons[i], { next } = seqAround(m, "learn", i);
    pane.innerHTML = `
      <div class="lesson-wrap">
        <details class="toc"${matchMedia("(min-width:1241px)").matches ? " open" : ""}><summary class="eyebrow">On this page</summary><ol id="toc"></ol></details>
        <article class="prose" id="lesson">${l.html ? ownLesson(l, i, m.lessons.length) : extLesson(l, i, m.lessons.length)}${whyBox(l)}</article>
      </div>
      <div class="lesson-foot">
        ${st.lessons[l.id]
          ? `<span class="done-tag">✓ Completed</span><button class="btn small" id="markRead" type="button">Mark as not completed</button>`
          : `<button class="btn primary big" id="markRead" type="button">Mark as completed${next ? " and continue →" : ""}</button>`}
      </div>`;
    const art = $("#lesson"), hs = $$("h3", art);
    $("#toc").innerHTML = hs.map((h, k) => { h.id = "s" + k; return `<li><a href="#s${k}" data-anchor="s${k}">${esc(h.textContent)}</a></li>`; }).join("");
    if (!hs.length) $(".toc").hidden = true;
    $("#toc").addEventListener("click", e => { const a = e.target.closest("a[data-anchor]"); if (!a) return; e.preventDefault(); document.getElementById(a.dataset.anchor).scrollIntoView({ behavior: "smooth", block: "start" }); });
    renderMath(art); renderMath($("#toc"));
    $("#markRead").addEventListener("click", () => {
      const s = Store.load(), was = !!s.lessons[l.id];
      if (was) delete s.lessons[l.id]; else { s.lessons[l.id] = Store.today(); Store.touch(); }
      Store.save();
      if (!was && next) location.hash = next.href; else { paneLearn(pane, m, i); redrawOutline(); }
    });
  }

  // Original pages of a source, cut to this lesson by tools/cut-sources.py. They exist only in the local/ folder of this
  // computer (the sources are copyrighted), so the public site and the installed app never show this block.
  function originalPages(x) {
    return `<details class="excerpt"><summary><strong>Original pages:</strong> ${esc(x.label)} <span class="meta">(${esc(x.pages)}) · on this computer only</span></summary>
      <div class="excerpt-pages">${x.imgs.map(im => `<img loading="lazy" src="local/${esc(im.src)}" width="${im.w}" height="${im.h}" alt="${esc(x.label)}">`).join("")}</div>
      <p class="meta">${esc(x.source)}. Shown from your local copy for personal study; not part of the public site.</p></details>`;
  }

  // A lesson written on the site. With a full written lesson (data/<subject>/r/), the short version folds into a summary
  // block and the full lesson is the main text.
  function ownLesson(l, i, n) {
    const reading = S.readings[l.id] || "";
    const head = `<p class="meta">Lesson ${i + 1} of ${n} · ${reading ? "full lesson" : `${l.minutes} min read`}</p><h1 class="lesson-t">${esc(l.title)}</h1>`;
    if (!reading) return head + l.html;
    return head + `<details class="excerpt short-v"><summary><strong>Short version</strong> <span class="meta">(≈ ${l.minutes} min, the overview this lesson started as)</span></summary>${l.html}</details>
      <div class="reading"><p class="reading-h">Full lesson</p>${reading}</div>`;
  }

  // A lesson that follows an external course: links out, plus original focus notes (what to watch for, what to predict first).
  function extLesson(l, i, n) {
    const reading = S.readings[l.id] || "", excerpts = (window.LAB_EXCERPTS || {})[l.id] || [];
    return `<p class="meta">${n ? `Lesson ${i + 1} of ${n} · ` : ""}≈ ${l.minutes} min · follows an external course</p><h1 class="lesson-t">${esc(l.title)}</h1>
      <div class="callout"><strong>Study from:</strong><ul>${(l.links || []).map(x => `<li>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a>` : esc(x.label)}</li>`).join("")}</ul>
      ${reading ? `<p class="src-note">The full lesson below covers these sections in the same order, so you can study here without opening the PDFs.</p>` : ""}</div>
      ${excerpts.map(originalPages).join("")}
      ${l.focus || ""}
      ${reading ? `<div class="reading"><p class="reading-h">Full lesson</p>${reading}</div>` : ""}`;
  }

  const LEVEL = { thorough: "Thoroughly", idea: "The main ideas", skim: "Skim" };
  function whyBox(l) {
    const w = S.why[l.id], mine = window.LAB_ROADMAP && window.LAB_ROADMAP.forLesson ? window.LAB_ROADMAP.forLesson(l.id) : [];   // private: from the roadmap saved on this device
    if (!w && !mine.length) return "";
    return `<section class="why-box"><h3>Why learn this</h3>${w ? `<p><strong>The problem.</strong> ${w.problem}</p><p><strong>Where you use it.</strong> ${w.use}</p><p><strong>Where it leads.</strong> ${w.leads}</p><p><strong>How well to know it: ${LEVEL[w.level].toLowerCase()}.</strong> ${w.know}</p>` : ""}
      ${mine.length ? `<div class="why-rm"><strong>In your roadmap</strong><ul>${mine.map(t => `<li><a href="${esc(t.h)}">${esc(t.t)}</a>${t.g ? ` <span class="meta">${esc(t.g)}</span>` : ""}${t.done ? " ✓" : ""}</li>`).join("")}</ul></div>` : ""}</section>`;
  }

  function paneCheat(pane, m) {
    pane.innerHTML = `<div class="pane-h"><p class="meta">${m.cheatsheet.length} entries</p><button class="btn small" type="button" id="print">Print</button></div>
      <div class="cheat">${m.cheatsheet.map(c => `<div class="cheat-item"><h4>${esc(c.term)}</h4>${c.formula ? `<div class="formula">${tex(c.formula, true)}</div>` : ""}${c.note ? `<p>${esc(c.note)}</p>` : ""}</div>`).join("")}</div>`;
    renderMath(pane);
    $("#print").addEventListener("click", () => window.print());
  }

  /* ---------- deep questions (modules and materials) ---------- */
  function socraticPrompt(u, q) {
    const base = `${strip(q.prompt)}`;
    if (q.type === "debate") {
      const sides = (q.sides || []).map((s, i) => `Side ${String.fromCharCode(65 + i)}: ${s.position}`).join("\n");
      return `Context: I am an equity quant researcher studying "${u.title}". Here is a published debate:\n${base}\n${sides}\n\nTake whichever side I do NOT pick and argue it as strongly as the literature allows. I will state my side first. Push back on weak arguments, cite the strongest evidence for your side, and never concede just to be agreeable. After 6 exchanges, summarise where each side is strongest.`;
    }
    return `/socratic-tutor quiz me on this question from "${u.title}" — do not give me the answer; ask one probing question at a time and make me derive it:\n\n${base}${u.file ? `\n\n(Source material on my disk: ${u.file})` : ""}`;
  }
  function paneQuestions(pane, u, arg) {
    const all = u.questions || [];
    if (!all.length) { pane.innerHTML = `<div class="done-box"><h3>Deep questions are being written</h3><p>This module's question set is not available yet.</p></div>`; return; }
    const st = Store.load(), f = paneQuestions.filter = paneQuestions.filter || { type: "", diff: 0 };
    const list = all.filter(q => (!f.type || q.type === f.type) && (!f.diff || q.difficulty === f.diff));
    let i = Math.max(0, Math.min(list.length - 1, parseInt(arg, 10) || 0));
    const types = [...new Set(all.map(q => q.type))];
    const draw = () => {
      const q = list[i], a = st.answers[q.id] || {}, shown = a.hints || 0;
      const rate = ["Missed", "Partial", "Solid"];
      pane.innerHTML = `
        <div class="pane-h qfilter">
          <div class="seg small">${["", ...types].map(t => `<button type="button" data-ft="${t}" class="${f.type === t ? "on" : ""}">${t ? TYPE_LABEL[t] : "All types"}</button>`).join("")}</div>
          <div class="seg small">${[0, 1, 2, 3].map(d => `<button type="button" data-fd="${d}" class="${f.diff === d ? "on" : ""}">${d ? "●".repeat(d) : "Any level"}</button>`).join("")}</div>
        </div>
        ${!list.length ? `<p class="meta">No question matches this filter.</p>` : `
        <div class="qnav">${list.map((x, k) => { const r = (st.answers[x.id] || {}).rating; return `<button type="button" data-go="${k}" class="dot${k === i ? " on" : ""}${r === 2 ? " solid" : r === 1 ? " partial" : r === 0 ? " missed" : ""}" aria-label="Question ${k + 1}">${k + 1}</button>`; }).join("")}</div>
        <article class="dq">
          <header><span class="badge t-${q.type}">${TYPE_LABEL[q.type]}</span><span class="diff" title="Difficulty">${"●".repeat(q.difficulty)}${"○".repeat(3 - q.difficulty)}</span>${srcLine(q.source)}</header>
          <div class="dq-prompt">${q.prompt}</div>
          ${q.type === "debate" ? `<div class="sides">${(q.sides || []).map((s, k) => `<div class="side"><h4>Side ${String.fromCharCode(65 + k)}</h4><p>${s.position}</p><ul class="refs">${s.refs.map(r => `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label)}</a>` : esc(r.label)}</li>`).join("")}</ul></div>`).join("")}</div>` : ""}
          <p class="why-m"><b>Why it matters.</b> ${q.whyItMatters}</p>
          <label class="notes">Your answer (saved on this device)<textarea id="ans" rows="7" placeholder="Think first. Write the argument, derivation or design before opening hints.">${esc(a.text || "")}</textarea></label>
          <div class="hints">${q.hints.slice(0, shown).map((h, k) => `<div class="hint"><b>Hint ${k + 1}.</b> ${h}</div>`).join("")}</div>
          <div class="row">
            ${shown < q.hints.length ? `<button class="btn" type="button" id="hint">Hint ${shown + 1} of ${q.hints.length}</button>` : ""}
            <button class="btn primary" type="button" id="reveal">Compare with key points</button>
            ${!u.isMaterial ? `<button class="btn" type="button" id="discuss">Discuss with Claude (Socratic)</button>` : ""}
            ${u.isMaterial || q.type === "debate" ? `<button class="btn" type="button" id="socratic">${q.type === "debate" ? "Debate it with Claude" : "Ask Socratically"}</button>` : ""}
          </div>
          <div id="kp" ${a.revealed ? "" : "hidden"}>
            <h4>A strong answer covers</h4><ul class="kp">${q.keyPoints.map(x => `<li>${x}</li>`).join("")}</ul>
            <h4>Keep going</h4><ul>${q.followUps.map(x => `<li>${x}</li>`).join("")}</ul>
            <div class="rate"><span class="meta">How did you do?</span>${rate.map((r, k) => `<button type="button" class="btn ${k === 2 ? "good" : k === 0 ? "bad" : ""}${a.rating === k ? " picked" : ""}" data-rate="${k}">${r}</button>`).join("")}</div>
            <div id="misBox" hidden><label class="notes">Where did my thinking go wrong? (goes to the misconception log)<textarea id="misText" rows="3" placeholder="e.g. I assumed the paths were independent, but they share training folds…"></textarea></label><button class="btn" type="button" id="misSave">Save to misconception log</button></div>
          </div>
        </article>
        <div class="pager inner">${i > 0 ? `<button class="btn small" data-go="${i - 1}" type="button">← Previous</button>` : "<span></span>"}${i < list.length - 1 ? `<button class="btn small" data-go="${i + 1}" type="button">Next →</button>` : "<span></span>"}</div>`}`;
      renderMath(pane);
      if (!list.length) return;
      const save = () => { st.answers[q.id] = a; Store.save(); };
      $("#ans").addEventListener("input", e => { a.text = e.target.value; a.date = Store.today(); save(); });
      const hb = $("#hint"); if (hb) hb.addEventListener("click", () => { a.hints = shown + 1; save(); draw(); });
      $("#reveal").addEventListener("click", () => { a.revealed = true; save(); $("#kp").hidden = false; renderMath($("#kp")); $("#kp").scrollIntoView({ behavior: "smooth", block: "nearest" }); });
      const sb = $("#socratic"); if (sb) sb.addEventListener("click", e => askClaude(socraticPrompt(u, q), q.type === "debate" ? "Debate this question with me; you take the other side." : "Quiz me on this question; do not give me the answer.", e.currentTarget));
      const db = $("#discuss"); if (db && window.LAB_ASK) db.addEventListener("click", () => window.LAB_ASK.discuss({ kind: "question", id: q.id, title: strip(q.prompt).slice(0, 90), subject: u.subject, moduleId: u.id,
        state: () => ({ revealed: a.revealed ? "everything (the student has opened the key points)" : `the question and ${a.hints || 0} hint(s); key points NOT revealed`, where: a.revealed ? "has compared with the key points" : "working on an answer", notes: a.text ? "Student's written answer:\n" + a.text.slice(0, 4000) : "" }) }));
      $$("[data-rate]", pane).forEach(b => b.addEventListener("click", () => {
        const r = +b.dataset.rate; a.rating = r; a.ratedOn = Store.today(); save(); Store.gradeQ("Q:" + q.id, r); updateDue();
        $$("[data-rate]", pane).forEach(x => x.classList.toggle("picked", x === b));
        $("#misBox").hidden = r === 2; if (r < 2) $("#misText").focus();
        $$(".dot", pane)[i].className = "dot on " + ["missed", "partial", "solid"][r];
      }));
      $("#misSave").addEventListener("click", () => {
        const t = $("#misText").value.trim(); if (!t) { $("#misText").focus(); return; }
        const id = Store.uid("m"); st.mis[id] = { qid: q.id, unit: u.id, prompt: strip(q.prompt).slice(0, 300), text: t, date: Store.today() }; Store.save(); Store.schedule("M:" + id, 1);
        $("#misBox").innerHTML = `<p class="meta">Saved to the <a href="#/mistakes">misconception log</a> — it will come back in review.</p>`;
      });
    };
    pane.onclick = e => {
      const ft = e.target.closest("[data-ft]"), fd = e.target.closest("[data-fd]"), go = e.target.closest("[data-go]");
      if (ft) { f.type = ft.dataset.ft; paneQuestions(pane, u, 0); }
      else if (fd) { f.diff = +fd.dataset.fd; paneQuestions(pane, u, 0); }
      else if (go) { i = +go.dataset.go; draw(); pane.scrollIntoView({ behavior: "smooth", block: "start" }); }
    };
    draw();
  }

  /* ---------- problem sets: exam-style, multi-part, worked solutions, point rubric ---------- */
  const probScore = (p, r) => p.parts.reduce((a, pt) => a + pt.rubric.reduce((b, x, k) => b + (((r.got || {})[pt.label] || [])[k] ? x.pts : 0), 0), 0);
  const probRating = (p, r) => { const f = probScore(p, r) / p.points; return f >= 0.8 ? 2 : f >= 0.4 ? 1 : 0; };
  function paneProblems(pane, u, arg) {
    const all = u.problems || [];
    if (!all.length) { pane.innerHTML = `<div class="done-box"><h3>Problem set in preparation</h3><p>Exam-style problems for this module are not available yet.</p></div>`; return; }
    const st = Store.load();
    let i = Math.max(0, Math.min(all.length - 1, parseInt(arg, 10) || 0));
    const draw = () => {
      const p = all[i], r = st.probs[p.id] = st.probs[p.id] || { ans: {}, hints: {}, shown: {}, got: {} };
      const sc = probScore(p, r), done = p.parts.every(pt => r.shown[pt.label]);
      pane.innerHTML = `
        <p class="meta">Exam-style problems: answer on paper or below, then open the worked solution and score yourself against the rubric. Under 80% brings the problem back in review.</p>
        <div class="qnav">${all.map((x, k) => { const rx = st.probs[x.id]; const rt = rx && rx.rating; return `<button type="button" data-go="${k}" class="dot${k === i ? " on" : ""}${rt === 2 ? " solid" : rt === 1 ? " partial" : rt === 0 ? " missed" : ""}" aria-label="Problem ${k + 1}">${k + 1}</button>`; }).join("")}</div>
        <article class="dq prob">
          <header><span class="badge pts">${p.points} points</span><span class="diff" title="Difficulty">${"●".repeat(p.difficulty)}${"○".repeat(3 - p.difficulty)}</span>${srcLine(p.source)}</header>
          <h3 class="prob-t">${esc(p.title)}</h3>
          <div class="dq-prompt">${p.stem}</div>
          ${p.parts.map(pt => { const h = r.hints[pt.label] || 0, got = r.got[pt.label] || [];
            return `<section class="part" data-part="${esc(pt.label)}">
              <div class="part-q"><b>${esc(pt.label)})</b> <span class="meta">[${pt.points} pts]</span> ${pt.prompt}</div>
              <label class="notes">Your answer<textarea rows="5" data-ans>${esc(r.ans[pt.label] || "")}</textarea></label>
              <div class="hints">${(pt.hints || []).slice(0, h).map((x, k) => `<div class="hint"><b>Hint ${k + 1}.</b> ${x}</div>`).join("")}</div>
              <div class="row">${h < (pt.hints || []).length ? `<button class="btn small" type="button" data-hint>Hint ${h + 1} of ${pt.hints.length}</button>` : ""}
                ${r.shown[pt.label] ? "" : `<button class="btn small primary" type="button" data-show>Show worked solution</button>`}</div>
              ${r.shown[pt.label] ? `<div class="sol"><h4>Worked solution</h4>${pt.solution}
                <h4>Score yourself</h4><ul class="rubric">${pt.rubric.map((x, k) => `<li><label><input type="checkbox" data-rub="${k}"${got[k] ? " checked" : ""}> <span class="meta">[${x.pts}]</span> ${x.item}</label></li>`).join("")}</ul></div>` : ""}
            </section>`; }).join("")}
          <div class="row"><button class="btn" type="button" id="socratic">Work through it with Claude (Socratic)</button></div>
          ${done ? `<div class="prob-foot"><p><b>Score: <span id="pscore">${sc}</span> / ${p.points}</b> <span class="meta">${r.ratedOn ? "· recorded " + r.ratedOn : ""}</span></p>
            ${p.takeaway ? `<p class="why-m"><b>Takeaway.</b> ${p.takeaway}</p>` : ""}
            <div class="row"><button class="btn primary" type="button" id="record">Record score and schedule review</button></div>
            <div id="misBox" hidden><label class="notes">Where did my thinking go wrong? (goes to the misconception log)<textarea id="misText" rows="3"></textarea></label><button class="btn" type="button" id="misSave">Save to misconception log</button></div></div>` : ""}
        </article>
        <div class="pager inner">${i > 0 ? `<button class="btn small" data-go="${i - 1}" type="button">← Previous</button>` : "<span></span>"}${i < all.length - 1 ? `<button class="btn small" data-go="${i + 1}" type="button">Next →</button>` : "<span></span>"}</div>`;
      renderMath(pane);
      const save = () => { Store.save(); };
      $$(".part", pane).forEach(sec => {
        const L = sec.dataset.part;
        $("[data-ans]", sec).addEventListener("input", e => { r.ans[L] = e.target.value; r.date = Store.today(); save(); });
        const hb = $("[data-hint]", sec); if (hb) hb.addEventListener("click", () => { r.hints[L] = (r.hints[L] || 0) + 1; save(); draw(); });
        const sb = $("[data-show]", sec); if (sb) sb.addEventListener("click", () => { if (!(r.ans[L] || "").trim() && !confirm("Open the solution without writing an attempt? Attempting first is where the learning happens.")) return; r.shown[L] = true; Store.touch(); save(); draw(); });
        $$("[data-rub]", sec).forEach(cb => cb.addEventListener("change", () => { const g = r.got[L] = r.got[L] || []; g[+cb.dataset.rub] = cb.checked; save(); const el = $("#pscore"); if (el) el.textContent = probScore(p, r); }));
      });
      const sq = $("#socratic"); if (sq) sq.addEventListener("click", e => askClaude(`/socratic-tutor I am working this exam-style problem from "${u.title}". Do not give me the solution; ask one probing question at a time until I can derive each part myself.\n\n${strip(p.stem)}\n${p.parts.map(pt => `${pt.label}) ${strip(pt.prompt)}`).join("\n")}`, "Guide me through this problem with questions; do not give me the solution.", e.currentTarget));
      const rec = $("#record");
      if (rec) {
        rec.addEventListener("click", () => {
          const rt = probRating(p, r); r.rating = rt; r.score = probScore(p, r); r.ratedOn = Store.today(); save(); Store.gradeQ("P:" + p.id, rt); updateDue();
          rec.textContent = ["Recorded: back tomorrow", "Recorded: partial, back soon", "Recorded: solid"][rt];
          $$(".dot", pane)[i].className = "dot on " + ["missed", "partial", "solid"][rt];
          $("#misBox").hidden = rt === 2;
        });
        $("#misSave").addEventListener("click", () => {
          const t = $("#misText").value.trim(); if (!t) { $("#misText").focus(); return; }
          const id = Store.uid("m"); st.mis[id] = { qid: p.id, unit: u.id, prompt: (p.title + ": " + strip(p.stem)).slice(0, 300), text: t, date: Store.today() }; Store.save(); Store.schedule("M:" + id, 1);
          $("#misBox").innerHTML = `<p class="meta">Saved to the <a href="#/mistakes">misconception log</a>.</p>`;
        });
      }
    };
    pane.onclick = e => { const go = e.target.closest("[data-go]"); if (go) { i = +go.dataset.go; draw(); pane.scrollIntoView({ behavior: "smooth", block: "start" }); } };
    draw();
  }

  /* ---------- teach it back ---------- */
  function paneTeach(pane, u) {
    const st = Store.load(), text = st.teach[u.id] || "";
    // Lesson titles, the headings of lessons written here (an overview's fixed headings such as "Watch for" are not ideas), cheatsheet terms.
    const FIXED = /^(watch for|predict before you read|leave with|equity-qr angle|outline|key ideas|running case|summary|for the design document)\b/i;
    const ideasOf = ls => ls.flatMap(l => [l.title].concat(((l.html || "").match(/<h3[^>]*>(.*?)<\/h3>/g) || []).map(strip).filter(h => !FIXED.test(h))));
    const ideas = [...new Set(u.isMaterial ? u.outline.map(o => o.title) : ideasOf(u.lessons).concat(u.cheatsheet.map(c => c.term)))];
    pane.innerHTML = `
      <p class="lede">Explain <b>${esc(u.title)}</b> to a junior quant researcher in about 300 words, without looking at the lesson. Gaps you cannot explain are gaps you do not understand yet.</p>
      <label class="notes big">Your explanation<textarea id="teach" rows="12" placeholder="Start from the problem it solves, then the mechanism, then when it breaks.">${esc(text)}</textarea></label>
      <p class="meta" id="wc"></p>
      <p class="meta" id="teachMsg" role="status" hidden>Write your explanation in the box first; Claude reviews what you wrote.</p>
      <div class="row"><button class="btn primary" type="button" id="review">Ask Claude to find the gaps</button><button class="btn" type="button" id="check">Show the idea checklist</button></div>
      <div id="checklist" hidden><h4>Did you cover…</h4><ul class="checks">${ideas.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    const wc = () => { const n = ($("#teach").value.trim().match(/\S+/g) || []).length; $("#wc").textContent = n + " words"; };
    wc();
    $("#teach").addEventListener("input", e => { st.teach[u.id] = e.target.value; Store.save(); wc(); });
    $("#check").addEventListener("click", () => { $("#checklist").hidden = false; });
    $("#teach").addEventListener("input", () => { $("#teachMsg").hidden = true; });
    $("#review").addEventListener("click", e => {
      const mine = $("#teach").value.trim();
      if (!mine) { $("#teachMsg").hidden = false; $("#teach").focus(); return; }
      const done = u.isMaterial ? [] : u.lessons.filter(l => st.lessons[l.id]), part = done.length > 0 && done.length < u.lessons.length;
      const scope = u.isMaterial ? "" : part
        ? `\nI have studied only these lessons so far: ${done.map(l => l.title).join("; ")}. Look for missing ideas in these lessons only; name the lessons I have not studied in one line at most.`
        : "";
      askClaude(`You are a demanding senior quant researcher reviewing a junior colleague's understanding.\nTopic: "${u.title}"${u.isMaterial ? "" : ` (module id ${u.id})`}. Check my explanation against what the lessons in this folder say, not only against the list below.\nIdeas in the topic: ${ideas.join("; ").slice(0, 3000)}.${scope}\n\nMy explanation, between the lines:\n---\n${mine}\n---\n\n1) List every statement that is wrong or imprecise, and why. Quote my words. If a statement is right, do not pad the list with it.\n2) List the important ideas that are missing, the most important first, at most six.\n3) Ask me three probing questions that would expose whether I really understand it. Do not give the answers; I will answer them here next, and then you mark my answers.\nWrite the whole reply in the language of my explanation${/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(mine) ? " (Vietnamese; keep technical terms in English)" : ""}.`, "Review my explanation: what is wrong, what is missing, and three probing questions.", e.currentTarget);
    });
  }

  /* ---------- flashcards and review sessions ---------- */
  function session(pane, items, opts) {
    let k = 0, right = 0;
    const draw = () => {
      if (k >= items.length) {
        pane.innerHTML = `<div class="done-box"><h3>${items.length ? "Session complete" : "Nothing due"}</h3><p>${items.length ? `${right}/${items.length} recalled or solid.` : "Everything here is scheduled for later."} Intervals grow 1 → 3 → 7 → 16 → 35 → 90 days.</p>${opts.after || ""}</div>`;
        updateDue(); return;
      }
      const it = items[k], head = `<p class="meta">${k + 1} / ${items.length}${opts.label && it.u ? " · " + esc(it.u.title) : ""}</p>`;
      if (it.kind === "card") {
        const c = it.u.flashcards[it.i];
        pane.innerHTML = `<div class="flash">${head}<div class="fcard"><div class="fq">${c.q}</div><div class="fa" hidden>${c.a}</div></div>
          <div class="fbtns"><button class="btn primary" data-act="show" type="button">Show answer <kbd>Space</kbd></button>
          <button class="btn bad" data-act="no" type="button" hidden>Forgot <kbd>1</kbd></button><button class="btn good" data-act="yes" type="button" hidden>Knew it <kbd>2</kbd></button></div></div>`;
      } else if (it.kind === "q") {
        const a = Store.load().answers[it.q.id] || {};
        pane.innerHTML = `<div class="flash">${head}<div class="fcard"><span class="badge t-${it.q.type}">${TYPE_LABEL[it.q.type]}</span><div class="fq">${it.q.prompt}</div>
          <div class="fa" hidden><h4>Key points</h4><ul class="kp">${it.q.keyPoints.map(x => `<li>${x}</li>`).join("")}</ul>${a.text ? `<h4>Your earlier answer</h4><div class="idea-note">${esc(a.text).replace(/\n/g, "<br>")}</div>` : ""}</div></div>
          <div class="fbtns"><button class="btn primary" data-act="show" type="button">Think, then show key points <kbd>Space</kbd></button>
          <button class="btn bad" data-act="no" type="button" hidden>Missed <kbd>1</kbd></button><button class="btn" data-act="mid" type="button" hidden>Partial</button><button class="btn good" data-act="yes" type="button" hidden>Solid <kbd>2</kbd></button></div></div>`;
      } else if (it.kind === "prob") {
        pane.innerHTML = `<div class="flash">${head}<div class="fcard"><span class="badge pts">Problem · ${it.p.points} pts</span><h3 class="prob-t">${esc(it.p.title)}</h3><div class="fq">${it.p.stem}<ol class="parts-l" type="a">${it.p.parts.map(pt => `<li>${pt.prompt}</li>`).join("")}</ol></div>
          <div class="fa" hidden>${it.p.parts.map(pt => `<h4>${esc(pt.label)}) worked solution</h4>${pt.solution}`).join("")}</div></div>
          <div class="fbtns"><button class="btn primary" data-act="show" type="button">Solve on paper, then show solutions <kbd>Space</kbd></button>
          <button class="btn bad" data-act="no" type="button" hidden>Missed <kbd>1</kbd></button><button class="btn" data-act="mid" type="button" hidden>Partial</button><button class="btn good" data-act="yes" type="button" hidden>Solid <kbd>2</kbd></button></div></div>`;
      } else {
        pane.innerHTML = `<div class="flash">${head}<div class="fcard"><span class="badge stretch">Misconception</span><div class="fq">${esc(it.m.prompt)}</div>
          <div class="fa" hidden><h4>What I got wrong before</h4><p>${esc(it.m.text)}</p></div></div>
          <div class="fbtns"><button class="btn primary" data-act="show" type="button">Recall the trap, then show <kbd>Space</kbd></button>
          <button class="btn bad" data-act="no" type="button" hidden>Still shaky <kbd>1</kbd></button><button class="btn good" data-act="yes" type="button" hidden>Clear now <kbd>2</kbd></button></div></div>`;
      }
      renderMath(pane);
      const show = () => { $(".fa", pane).hidden = false; $$("[data-act]", pane).forEach(b => { b.hidden = b.dataset.act === "show"; }); const y = $('[data-act="yes"]', pane); if (y) y.focus(); };
      const grade = act => {
        const ok = act === "yes";
        if (it.kind === "card") Store.grade(cardKey(it.u, it.i), ok);
        else if (it.kind === "q") { const r = act === "yes" ? 2 : act === "mid" ? 1 : 0; Store.gradeQ("Q:" + it.q.id, r); const s = Store.load(); s.answers[it.q.id] = Object.assign(s.answers[it.q.id] || {}, { rating: r, ratedOn: Store.today() }); Store.save(); }
        else if (it.kind === "prob") { const r = act === "yes" ? 2 : act === "mid" ? 1 : 0; Store.gradeQ("P:" + it.p.id, r); const s = Store.load(); s.probs[it.p.id] = Object.assign(s.probs[it.p.id] || { ans: {}, hints: {}, shown: {}, got: {} }, { rating: r, ratedOn: Store.today() }); Store.save(); }
        else Store.grade("M:" + it.id, ok);
        if (ok) right++; k++; draw();
      };
      $$("[data-act]", pane).forEach(b => b.addEventListener("click", () => b.dataset.act === "show" ? show() : grade(b.dataset.act)));
      const sb = $('[data-act="show"]', pane); if (sb) sb.focus();
    };
    session.key = e => {
      if (!document.body.contains(pane) || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return;
      const btn = a => { const b = $(`[data-act="${a}"]`, pane); return b && !b.hidden ? b : null; };
      if ((e.key === " " || e.key === "Enter") && btn("show")) { e.preventDefault(); btn("show").click(); }
      else if (e.key === "1" && btn("no")) btn("no").click();
      else if (e.key === "2" && btn("yes")) btn("yes").click();
    };
    draw();
  }
  function paneCards(pane, u, arg) {
    const all = (u.flashcards || []).map((_, i) => ({ kind: "card", u, i }));
    const due = all.filter(it => Store.isDue(cardKey(u, it.i)));
    pane.innerHTML = `<div class="pane-h"><p class="meta">Flashcards are for definitions and formulas only — understanding lives in Deep Questions. ${due.length} due · ${all.length} total.</p>
      ${arg === "all" ? `<a class="btn small" href="${unitHref(u, "cards")}">Due only</a>` : `<a class="btn small" href="${unitHref(u, "cards")}/all">Practise all ${all.length}</a>`}</div><div id="sess"></div>`;
    session($("#sess"), shuffle(arg === "all" ? all : due), { after: `<a class="btn" href="${unitHref(u, "questions")}">Deep questions →</a>` });
  }
  function viewReview() {
    const items = shuffle(dueItems()).slice(0, 40), n = { card: 0, q: 0, mis: 0, prob: 0 }; items.forEach(x => n[x.kind]++);
    main().innerHTML = `<header class="mod-h"><h1>Mixed review</h1><p class="lede">Interleaved across every module and material: ${n.prob} problem(s), ${n.q} deep question(s), ${n.mis} misconception(s), ${n.card} flashcard(s). Mixing topics forces you to recognise which idea applies, not just recall it.</p></header><section class="pane" id="pane"></section>`;
    session($("#pane"), items, { label: true, after: `<a class="btn" href="#/mistakes">Misconception log</a> <a class="btn" href="#/">Home</a>` });
  }

  /* ---------- prediction lab ---------- */
  function labCard(host, lab) {
    const st = Store.load(), hist = st.preds[lab.id] = st.preds[lab.id] || [];
    const p = {}; lab.params.forEach(x => { p[x.k] = x.value; });
    host.innerHTML = `<article class="lab">
      <h3>${esc(lab.title)}</h3><p>${lab.question}</p>
      <div class="params">${lab.params.map(x => `<label><span>${esc(x.label)}: <b data-v="${x.k}">${x.value}</b></span><input type="range" min="${x.min}" max="${x.max}" step="${x.step}" value="${x.value}" data-p="${x.k}"></label>`).join("")}</div>
      <div class="row guess"><label class="notes">${esc(lab.guessLabel)}<input type="number" step="any" id="guess" inputmode="decimal" required></label>
        <button class="btn primary" type="button" id="run" disabled>Run simulation</button></div>
      <p class="meta" id="gate">Commit to a prediction first — the run button unlocks once you do.</p>
      <div id="out" hidden><div id="chart"></div><p id="verdict" class="verdict"></p><p class="meta" id="detail"></p>
        <label class="notes">Why was my prediction off (or right)?<textarea id="why" rows="2"></textarea></label></div>
      ${hist.length ? `<details class="hist"><summary>Your past predictions (${hist.length})</summary><div class="tbl"><table><thead><tr><th>Date</th><th>Params</th><th>Guess</th><th>Actual</th><th>Note</th></tr></thead><tbody>${hist.slice(-12).reverse().map(h => `<tr><td>${h.date}</td><td>${esc(Object.entries(h.params).map(([k, v]) => k + "=" + v).join(", "))}</td><td>${(+h.guess).toFixed(2)}</td><td>${(+h.actual).toFixed(2)}</td><td>${esc(h.note || "")}</td></tr>`).join("")}</tbody></table></div></details>` : ""}
    </article>`;
    const g = $("#guess", host), run = $("#run", host);
    const lock = () => { run.disabled = !(g.value !== "" && isFinite(+g.value)); $("#gate", host).hidden = !run.disabled; };
    g.addEventListener("input", lock);
    $$("[data-p]", host).forEach(r => r.addEventListener("input", () => { p[r.dataset.p] = +r.value; $(`[data-v="${r.dataset.p}"]`, host).textContent = r.value; g.value = ""; lock(); $("#out", host).hidden = true; }));
    let rec = null;
    run.addEventListener("click", () => {
      run.disabled = true; run.textContent = "Running…";
      setTimeout(() => {
        const res = lab.run(Object.assign({}, p)), guess = +g.value, err = res.actual ? (guess - res.actual) / Math.abs(res.actual) : 0;
        $("#out", host).hidden = false; $("#chart", host).innerHTML = res.chart; $("#detail", host).textContent = res.detail;
        $("#verdict", host).innerHTML = `You predicted <b>${guess.toFixed(2)}</b>; the simulation gave <b>${res.actual.toFixed(2)}</b> (${err >= 0 ? "+" : ""}${(100 * err).toFixed(0)}%). ${Math.abs(err) < 0.1 ? "Well calibrated." : Math.abs(err) < 0.3 ? "In the neighbourhood — what did you under- or over-weight?" : "Far off — this is exactly where intuition needs repair."}`;
        rec = { params: Object.assign({}, p), guess, actual: res.actual, note: "", date: Store.today() }; hist.push(rec); Store.touch(); Store.save();
        run.textContent = "Run simulation"; g.value = ""; lock();
      }, 30);
    });
    $("#why", host).addEventListener("input", e => { if (rec) { rec.note = e.target.value; Store.save(); } });
  }
  function paneModuleLab(pane, m) { pane.innerHTML = labsFor(m.id).map((_, i) => `<div data-lab="${i}"></div>`).join(""); labsFor(m.id).forEach((lab, i) => labCard($(`[data-lab="${i}"]`, pane), lab)); }
  function viewLab(id) {
    const labs = window.LABS || [], lab = labs.find(l => l.id === id);
    if (lab) {
      const m = S.mods[lab.module];
      main().innerHTML = `<nav class="crumbs"><a href="#/">Home</a><span>›</span><a href="#/lab">Prediction Lab</a></nav>${m ? `<p class="meta">From module: <a href="#/m/${m.id}/learn">${esc(m.title)}</a></p>` : ""}<div id="labhost"></div>`;
      labCard($("#labhost"), lab); return;
    }
    const st = Store.load();
    main().innerHTML = `<header class="mod-h"><h1>Prediction Lab</h1><p class="lede">Each experiment asks for your number before it runs. Errors are recorded so you can see where your intuition is systematically biased.</p></header>
      <div class="grid">${labs.map(l => { const h = st.preds[l.id] || [], m = S.mods[l.module]; const mae = h.length ? h.reduce((a, x) => a + Math.abs(x.guess - x.actual) / Math.max(1e-9, Math.abs(x.actual)), 0) / h.length : null;
        return `<a class="card linkcard" href="#/lab/${l.id}"><h3>${esc(l.title)}</h3><p class="meta">${m ? esc(m.title) : ""}</p><p class="meta">${h.length} prediction(s)${mae != null ? ` · mean error ${(100 * mae).toFixed(0)}%` : ""}</p></a>`; }).join("")}</div>`;
  }

  /* ---------- projects ---------- */
  function paneProjects(pane, m) {
    const st = Store.load(), order = { core: 0, stretch: 1, replication: 2 };
    const ps = m.projects.slice().sort((a, b) => order[a.level] - order[b.level]);
    pane.innerHTML = `<p class="note">Use public or personally licensed data and your own code only — never employer data, code or signals.</p>` + ps.map(p => {
      const s = st.projects[p.id] || {}, checks = s.checks || {};
      return `<article class="project" data-p="${esc(p.id)}">
        <header><span class="badge ${p.level}">${p.level}</span><h3>${esc(p.title)}</h3><span class="meta">${esc(p.hours)} h</span>
          <label class="status">Status <select data-k="status">${[["todo", "Not started"], ["doing", "In progress"], ["done", "Done"]].map(([v, l]) => `<option value="${v}"${(s.status || "todo") === v ? " selected" : ""}>${l}</option>`).join("")}</select></label></header>
        ${p.paper ? `<p class="meta">Replicates: ${p.paper.url ? `<a href="${esc(p.paper.url)}" target="_blank" rel="noopener">${esc(p.paper.label)}</a>` : esc(p.paper.label)}</p>` : ""}
        <p>${p.goal}</p>
        <h4>Data</h4><p>${p.data}</p>
        <h4>Steps</h4><ol>${p.steps.map(x => `<li>${x}</li>`).join("")}</ol>
        <h4>Deliverables</h4><ul>${p.deliverables.map(x => `<li>${x}</li>`).join("")}</ul>
        <h4>Acceptance checks</h4><ul class="checks">${p.acceptance.map((x, i) => `<li><label><input type="checkbox" data-c="${i}"${checks[i] ? " checked" : ""}> <span>${x}</span></label></li>`).join("")}</ul>
        ${p.extensions && p.extensions.length ? `<h4>Extensions</h4><ul>${p.extensions.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}
        <label class="notes">Notes, links to your repo, results<textarea data-k="notes" rows="4">${esc(s.notes || "")}</textarea></label>
      </article>`;
    }).join("");
    renderMath(pane);
    const get = el => { const id = el.closest(".project").dataset.p, s = Store.load(); return (s.projects[id] = s.projects[id] || {}); };
    pane.addEventListener("change", e => { const t = e.target, p = get(t); if (t.dataset.k === "status") { p.status = t.value; Store.touch(); } if (t.dataset.c != null) { p.checks = p.checks || {}; p.checks[t.dataset.c] = t.checked; } Store.save(); });
    pane.addEventListener("input", e => { const t = e.target; if (t.dataset.k === "notes") { get(t).notes = t.value; Store.save(); } });
  }

  /* ---------- frontier ---------- */
  function monthsSince(asOf) { const [y, mo] = String(asOf).split("-").map(Number); if (!y) return 0; const d = new Date(); return (d.getFullYear() - y) * 12 + (d.getMonth() + 1 - (mo || 1)); }
  function paneFrontier(pane, m) {
    const f = m.frontier, st = Store.load(), age = monthsSince(f.asOf);
    pane.innerHTML = `
      <div class="pane-h"><p class="meta">Snapshot as of ${esc(f.asOf)}</p>${age >= 6 ? `<span class="warn-pill">${age} months old — check new work in your weekly feed</span>` : ""}</div>
      <p class="lede">${f.summary}</p>
      <h3 class="section-h">Active threads</h3>
      <div class="threads">${f.threads.map((t, i) => { const key = m.id + "#" + i; return `<article class="thread">
        <button type="button" class="star${st.stars[key] ? " on" : ""}" data-star="${esc(key)}" aria-pressed="${!!st.stars[key]}" title="Star to collect in the Idea Lab">${st.stars[key] ? "★" : "☆"}</button>
        <h4>${esc(t.title)}</h4><p>${t.why}</p>
        ${t.refs.length ? `<ul class="refs">${t.refs.map(r => `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label)}</a>` : esc(r.label)}</li>`).join("")}</ul>` : ""}</article>`; }).join("")}</div>
      <div class="grid two">
        <div class="card"><h3>Open questions</h3><ul>${f.openQuestions.map(x => `<li>${x}</li>`).join("")}</ul></div>
        <div class="card"><h3>Brainstorm prompts</h3><ul>${f.brainstorm.map(x => `<li>${x}</li>`).join("")}</ul></div>
      </div>
      <label class="notes big">My deep-dive notes for this module (collected in the Idea Lab)<textarea id="ideaBox" rows="6" placeholder="Which thread would you test on your own data? What would falsify it?">${esc(st.ideas[m.id] || "")}</textarea></label>
      <div class="row"><a class="btn" href="#/ideas">Turn an idea into a hypothesis →</a></div>`;
    renderMath(pane);
    pane.addEventListener("click", e => {
      const b = e.target.closest("[data-star]"); if (!b) return;
      const s = Store.load(), k = b.dataset.star; if (s.stars[k]) delete s.stars[k]; else s.stars[k] = Store.today(); Store.save();
      b.classList.toggle("on", !!s.stars[k]); b.textContent = s.stars[k] ? "★" : "☆"; b.setAttribute("aria-pressed", !!s.stars[k]);
    });
    $("#ideaBox").addEventListener("input", e => { const s = Store.load(); s.ideas[m.id] = e.target.value; Store.save(); });
  }

  /* ---------- idea lab ---------- */
  function conceptPool() {
    const pool = [];
    allMods().forEach(m => { m.cheatsheet.forEach(c => pool.push({ t: c.term, u: m })); m.frontier.threads.forEach(t => pool.push({ t: t.title, u: m })); });
    allMats().forEach(m => { m.outline.forEach(o => (o.keyIdeas || []).slice(0, 2).forEach(k => pool.push({ t: strip(k).slice(0, 90), u: m }))); });
    return pool;
  }
  const COLLIDE = [
    "What if the method behind A were applied to the problem behind B?",
    "Does B break an assumption that A silently relies on? How would you test it?",
    "Is there a quantity that both A and B are secretly estimating?",
    "If A were the solution, what would B's failure mode look like in a backtest?",
    "Which one would an equity book feel first in live P&L — and why?"
  ];
  const HFIELDS = [["hypothesis", "Hypothesis (one falsifiable sentence)"], ["why", "Why it might be true (mechanism)"], ["dataset", "Dataset (public / personal only)"], ["test", "Quickest test that could kill it"], ["kill", "Kill criterion (decided before testing)"], ["result", "Result"]];
  function viewIdeas() {
    const st = Store.load(), pool = conceptPool();
    const starred = allMods().flatMap(m => m.frontier.threads.map((t, i) => ({ m, t, i })).filter(x => st.stars[x.m.id + "#" + x.i]));
    const notes = allUnits().filter(u => (st.ideas[u.id] || "").trim());
    const solid = allUnits().flatMap(u => (u.questions || []).filter(q => (st.answers[q.id] || {}).rating === 2).map(q => ({ u, q })));
    const hyps = Object.entries(st.hyps).sort((a, b) => String(b[1].date).localeCompare(String(a[1].date)));
    const fsaved = savedFeed();
    main().innerHTML = `<header class="mod-h"><h1>Idea Lab</h1><p class="lede">Creativity is mostly recombination. Collide two concepts from different modules, keep the collisions that survive a minute of thought, and write them as hypotheses with a kill criterion.</p></header>
      <section class="ib-host" id="inboxHost"></section>
      <section class="card collide"><div class="pane-h"><h3>Concept collision</h3><button class="btn primary" type="button" id="spin">Collide two concepts</button></div><div id="pair"><p class="meta">${pool.length} concepts available from ${allUnits().length} modules/materials.</p></div></section>
      <h2 class="section-h">Hypothesis cards <span class="meta">(${hyps.length})</span></h2>
      <div class="row"><button class="btn" type="button" id="newH">+ New hypothesis</button>${hyps.length ? `<button class="btn" type="button" id="mdH">Export for research ledger (Markdown)</button>` : ""}</div>
      <div id="hyps">${hyps.map(([id, h]) => hypCard(id, h)).join("") || `<p class="meta">None yet.</p>`}</div>
      <h2 class="section-h">Collected from modules</h2>
      <div class="grid two">
        <div class="card"><h3>Starred frontier threads</h3>${starred.length ? `<ul>${starred.map(x => `<li><a href="#/m/${x.m.id}/frontier">${esc(x.t.title)}</a> <span class="meta">· ${esc(x.m.title)}</span></li>`).join("")}</ul>` : `<p class="meta">Star threads in any Frontier tab.</p>`}</div>
        <div class="card"><h3>Follow-ups from questions you answered solidly</h3>${solid.length ? `<ul>${solid.flatMap(x => x.q.followUps.slice(0, 1).map(f => `<li>${f} <span class="meta">· ${esc(x.u.title)}</span></li>`)).join("")}</ul>` : `<p class="meta">Rate a deep question "Solid" and its follow-up appears here.</p>`}</div>
      </div>
      ${fsaved.length ? `<h2 class="section-h">Saved from the weekly feed <span class="meta">(${fsaved.length})</span></h2><div class="card"><ul class="refs">${fsaved.map(([, r]) => `<li>${r.item.u ? `<a href="${esc(r.item.u)}" target="_blank" rel="noopener">${esc(r.item.t)}</a>` : esc(r.item.t)} <span class="meta">· ${esc(r.item.src)} · <a href="#/feed/${esc(r.week)}">${esc(r.week)}</a></span>${r.note ? `<br>${esc(r.note).replace(/\n/g, "<br>")}` : ""}</li>`).join("")}</ul></div>` : ""}
      ${notes.length ? `<h2 class="section-h">Deep-dive notes</h2>${notes.map(u => `<article class="card idea"><h3><a href="${unitHref(u, u.isMaterial ? "notes" : "frontier")}">${esc(u.title)}</a></h3><div class="idea-note">${esc(st.ideas[u.id]).replace(/\n/g, "<br>")}</div></article>`).join("")}` : ""}
      <div class="row"><button class="btn small" type="button" id="mdAll">Export everything as Markdown</button></div>`;
    renderMath(main());
    if (window.LAB_INBOX) window.LAB_INBOX.mount($("#inboxHost"), { toHyp(text, plan) {
      const id = Store.uid("h"); st.hyps[id] = { hypothesis: text, why: plan || "", status: "idea", date: Store.today() }; Store.save(); viewIdeas();
      setTimeout(() => { const el = document.querySelector(`[data-h="${id}"]`); if (el) { el.scrollIntoView({ block: "center" }); const t = el.querySelector("textarea"); if (t) t.focus(); } }, 50);
    } });
    $("#spin").addEventListener("click", () => {
      if (pool.length < 2) return;
      let a, b, guard = 0; do { a = pool[Math.floor(Math.random() * pool.length)]; b = pool[Math.floor(Math.random() * pool.length)]; } while ((a.u === b.u) && guard++ < 50);
      const prompts = shuffle(COLLIDE).slice(0, 3);
      $("#pair").innerHTML = `<div class="pair"><div class="pc"><span class="meta">${esc(a.u.title)}</span><b>A · ${esc(a.t)}</b></div><span class="x" aria-hidden="true">×</span><div class="pc"><span class="meta">${esc(b.u.title)}</span><b>B · ${esc(b.t)}</b></div></div>
        <ul>${prompts.map(p => `<li>${p}</li>`).join("")}</ul><button class="btn" type="button" id="toH">Make this a hypothesis card</button>`;
      $("#toH").addEventListener("click", () => { const id = Store.uid("h"); st.hyps[id] = { a: a.t, b: b.t, status: "idea", date: Store.today() }; Store.save(); viewIdeas(); setTimeout(() => { const el = document.querySelector(`[data-h="${id}"] textarea`); if (el) el.focus(); }, 50); });
    });
    $("#newH").addEventListener("click", () => { const id = Store.uid("h"); st.hyps[id] = { status: "idea", date: Store.today() }; Store.save(); viewIdeas(); });
    const hostH = $("#hyps");
    hostH.addEventListener("input", e => { const c = e.target.closest("[data-h]"); if (!c) return; const h = st.hyps[c.dataset.h]; h[e.target.dataset.f] = e.target.value; Store.save(); });
    hostH.addEventListener("change", e => { const c = e.target.closest("[data-h]"); if (!c || e.target.dataset.f !== "status") return; st.hyps[c.dataset.h].status = e.target.value; Store.save(); c.dataset.status = e.target.value; });
    hostH.addEventListener("click", e => { const d = e.target.closest("[data-del]"); if (!d) return; if (confirm("Delete this hypothesis card?")) { delete st.hyps[d.dataset.del]; Store.save(); viewIdeas(); } });
    const mdH = () => "| Date | Hypothesis | Dataset | Quick test | Kill criterion | Result | Status |\n|---|---|---|---|---|---|---|\n" + Object.values(st.hyps).map(h => `| ${h.date || ""} | ${[h.hypothesis, h.a && h.b ? `(${h.a} × ${h.b})` : ""].filter(Boolean).join(" ").replace(/\|/g, "/").replace(/\n/g, " ")} | ${(h.dataset || "").replace(/\n/g, " ")} | ${(h.test || "").replace(/\n/g, " ")} | ${(h.kill || "").replace(/\n/g, " ")} | ${(h.result || "").replace(/\n/g, " ")} | ${h.status} |`).join("\n") + "\n";
    const b1 = $("#mdH"); if (b1) b1.addEventListener("click", () => download("hypotheses-" + Store.today() + ".md", "# Hypotheses — " + Store.today() + "\n\n" + mdH(), "text/markdown"));
    $("#mdAll").addEventListener("click", () => {
      const md = `# Idea Lab — ${Store.today()}\n\n${window.LAB_INBOX ? "## Inbox\n\n" + window.LAB_INBOX.markdown() + "\n" : ""}## Hypotheses\n\n${mdH()}\n## Starred threads\n\n${starred.map(x => `- ${x.t.title} (${x.m.title})`).join("\n")}\n\n## Saved from the feed\n\n${fsaved.map(([, r]) => `- [${r.item.t}](${r.item.u}) (${r.item.src}, ${r.week})${r.note ? " — " + r.note.replace(/\n/g, " ") : ""}`).join("\n")}\n\n## Notes\n\n${notes.map(u => `### ${u.title}\n\n${st.ideas[u.id]}\n`).join("\n")}`;
      download("ideas-" + Store.today() + ".md", md, "text/markdown");
    });
  }
  function hypCard(id, h) {
    return `<article class="hyp" data-h="${id}" data-status="${h.status}">
      <header>${h.a ? `<span class="meta">${esc(h.a)} × ${esc(h.b)}</span>` : `<span class="meta">Created ${h.date}</span>`}
        <select data-f="status" aria-label="Status">${["idea", "testing", "killed", "promoted"].map(s => `<option${h.status === s ? " selected" : ""}>${s}</option>`).join("")}</select>
        <button type="button" class="icon-btn small" data-del="${id}" aria-label="Delete">✕</button></header>
      <div class="hgrid">${HFIELDS.map(([k, l]) => `<label class="notes">${l}<textarea data-f="${k}" rows="2">${esc(h[k] || "")}</textarea></label>`).join("")}</div></article>`;
  }

  /* ---------- misconception log ---------- */
  function viewMistakes() {
    const st = Store.load(), items = Object.entries(st.mis).sort((a, b) => String(b[1].date).localeCompare(String(a[1].date)));
    main().innerHTML = `<div id="misList"><header class="mod-h"><h1>Misconception log</h1><p class="lede">Every "Missed" or "Partial" deep question asks what went wrong in your thinking. These entries come back in mixed review until they are clear.</p></header>
      ${items.length ? items.map(([id, m]) => { const u = unitOf(m.unit), c = st.cards["M:" + id] || {}; return `<article class="card idea"><div class="pane-h"><span class="meta">${m.date}${u ? ` · <a href="${unitHref(u, "questions")}">${esc(u.title)}</a>` : ""} · next review ${c.due || "—"} (box ${c.box || 0})</span><button class="btn small bad" type="button" data-del="${id}">Delete</button></div>
        <p class="meta">${esc(m.prompt)}</p><p><b>Trap:</b> ${esc(m.text)}</p></article>`; }).join("")
        : `<div class="done-box"><h3>Empty — for now</h3><p>Rate a deep question "Missed" or "Partial" and write down where your reasoning slipped.</p></div>`}</div>`;
    $("#misList").addEventListener("click", e => { const d = e.target.closest("[data-del]"); if (!d) return; delete st.mis[d.dataset.del]; delete st.cards["M:" + d.dataset.del]; Store.save(); viewMistakes(); updateDue(); });
  }

  /* ---------- materials ---------- */
  const MAT_TABS = [["overview", "Overview"], ["outline", "Outline"], ["problems", "Problems"], ["questions", "Deep Questions"], ["teach", "Teach it"], ["cards", "Flashcards"], ["connections", "Connections"], ["notes", "Notes & ideas"]];
  function viewMaterials() {
    const mats = allMats(), st = Store.load(), localMode = location.protocol === "file:" || /^(localhost|127\.)/.test(location.hostname);
    main().innerHTML = `<header class="mod-h"><h1>My Materials</h1><p class="lede">Papers, lecture notes and chapters you bring yourself. They stay on your computer (the <code>local/</code> folder is never committed) and get the same deep-question treatment as the built-in modules.</p></header>
      ${mats.length ? `<ol class="modules">${mats.map(m => { const p = unitProgress(m); return `<li class="mod"><span class="no">${esc(m.kind === "paper" ? "P" : m.kind === "lecture-notes" ? "L" : "C")}</span><div class="mod-body"><h3><a href="#/mat/${m.id}/overview">${esc(m.title)}</a></h3><p class="meta">${esc(m.authors || "")}${m.year ? " · " + m.year : ""} · added ${esc(m.addedOn)}</p><p>${esc(m.summary).slice(0, 260)}${m.summary.length > 260 ? "…" : ""}</p>
        <div class="chips"><span class="chip">Sections read ${p.orr}/${p.O}</span><span class="chip">Deep Qs solid ${p.qs}/${p.Q}</span><span class="chip">Cards ${p.cm}/${p.C}</span></div>${bar(p.total, m.title)}</div></li>`; }).join("")}</ol>`
        : `<div class="done-box"><h3>${localMode ? "No materials yet" : "Materials live on your computer"}</h3><p>${localMode ? "" : "This public site never contains your papers. Open the site from your local copy to see them.<br><br>"}To add one: put the PDF in <code>learn-lab/local/inbox/</code>, open Claude Code in <code>learn-lab</code> and run <code>/study-material local/inbox/&lt;file&gt;.pdf</code> (an arXiv link works too). Then reload this page.</p></div>`}
      <div class="card"><h3>How it works</h3><ol><li>Claude reads the whole document section by section.</li><li>It writes an outline, deep questions anchored to sections and equations, formula flashcards, connections to modules, and related work it has verified (what this builds on, what challenges it).</li><li>You study it here; use "Ask Socratically" on any question to argue it out in Claude Code.</li></ol></div>`;
  }
  const BOOKS = [
    { href: "intraday-book/", glyph: "⇅", color: "#1f5fa8", title: "Intraday Trading in Futures & Warrants",
      sub: "From bars to high-frequency trading", pdf: "intraday-book/intraday-book.pdf",
      blurb: "Futures and warrant mechanics, microstructure, bar strategies, mid-frequency ML, HFT and market making, low-latency systems.",
      meta: "Trading book · exercises with solutions" },
    { href: "stochastic-notes/", glyph: "∫", color: "#6a4ce2", title: "Stochastic Processes for Quant Research",
      sub: "Lecture notes: from time series to stochastic control", pdf: "stochastic-notes/stochastic-notes.pdf",
      blurb: "Time series and unit roots, volatility, Markov chains and HMMs, martingales, mean reversion, Poisson and Hawkes, Brownian motion, Itô, SDEs, optimal stopping, HJB.",
      meta: "Roadmap B.4 · MIT 6.262 / 18.S096 / Shreve II · exercises with solutions" },
  ];
  function viewBooks() {
    main().innerHTML = `<header class="mod-h"><h1>Books</h1><p class="lede">Long-form texts written for this lab. Every number in them is produced by code in their repositories; each chapter ends with exam-style problems and solutions.</p></header>
      <div class="grid subjects">${BOOKS.map(b => `<div class="card subject" style="--sc:${b.color}"><span class="glyph" aria-hidden="true">${b.glyph}</span>
        <h3><a href="${b.href}">${esc(b.title)}</a></h3><p class="meta">${esc(b.sub)}</p><p>${esc(b.blurb)}</p><p class="meta">${esc(b.meta)}</p>
        <p><a class="btn primary" href="${b.href}">Open</a> <a class="btn" href="${b.href}book.html">Single page</a>${b.pdf ? ` <a class="btn" href="${b.pdf}">PDF</a>` : ""}</p></div>`).join("")}</div>`;
  }
  function viewMaterial(id, tab, arg) {
    const m = S.mats[id]; if (!m) return notFound();
    tab = MAT_TABS.some(t => t[0] === tab) ? tab : "overview";
    const st = Store.load(); st.pos.last = id; st.pos.tab = tab; Store.save();
    main().innerHTML = `<nav class="crumbs"><a href="#/">Home</a><span>›</span><a href="#/materials">Materials</a></nav>
      <header class="mod-h"><h1>${esc(m.title)}</h1><p class="meta">${esc(m.authors || "")}${m.year ? " · " + m.year : ""} · ${esc(m.kind)}${m.url ? ` · <a href="${esc(m.url)}" target="_blank" rel="noopener">source</a>` : ""}${m.file ? ` · file: <code>${esc(m.file)}</code>` : ""}</p></header>
      <nav class="tabs" aria-label="Material sections">${MAT_TABS.map(([k, l]) => `<a href="#/mat/${id}/${k}" class="${k === tab ? "on" : ""}"${k === tab ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>
      <section id="pane" class="pane"></section>`;
    const pane = $("#pane");
    if (tab === "overview") {
      pane.innerHTML = `<p class="lede">${m.summary}</p><div class="grid two">
        <div class="card"><h3>Contributions</h3><ul>${m.contributions.map(x => `<li>${x}</li>`).join("")}</ul></div>
        <div class="card"><h3>Assumptions</h3><ul>${m.assumptions.map(x => `<li>${x}</li>`).join("")}</ul></div>
        <div class="card"><h3>Limitations (incl. the authors' own)</h3><ul>${m.limitations.map(x => `<li>${x}</li>`).join("")}</ul></div>
        <div class="card"><h3>Reading plan</h3><ol>${m.readingPlan.map(x => `<li>${x}</li>`).join("")}</ol></div></div>`;
      renderMath(pane);
    } else if (tab === "outline") {
      const rd = st.matRead[id] = st.matRead[id] || {};
      pane.innerHTML = m.outline.map(o => `<article class="card sec"><label class="secread"><input type="checkbox" data-sec="${esc(o.id)}"${rd[o.id] ? " checked" : ""}> <h3>${esc(o.title)}</h3></label><p>${o.gist}</p>
        ${(o.keyIdeas || []).length ? `<ul>${o.keyIdeas.map(k => `<li>${k}</li>`).join("")}</ul>` : ""}${(o.equations || []).map(e => `<div class="formula">${tex(e, true)}</div>`).join("")}</article>`).join("");
      renderMath(pane);
      pane.addEventListener("change", e => { const s = e.target.dataset.sec; if (!s) return; if (e.target.checked) rd[s] = Store.today(); else delete rd[s]; Store.touch(); Store.save(); });
    } else if (tab === "questions") paneQuestions(pane, m, arg);
    else if (tab === "problems") paneProblems(pane, m, arg);
    else if (tab === "teach") paneTeach(pane, m);
    else if (tab === "cards") paneCards(pane, m, arg);
    else if (tab === "connections") {
      pane.innerHTML = `<h3 class="section-h">Connections to your modules</h3>${(m.connections || []).length ? `<ul class="conn">${m.connections.map(c => { const u = S.mods[c.moduleId]; return `<li>${u ? `<a href="#/m/${u.id}/learn">${esc(u.title)}</a>` : `<b>${esc(c.moduleId)}</b>`} — ${c.why}</li>`; }).join("")}</ul>` : `<p class="meta">None recorded.</p>`}
        <h3 class="section-h">Related work</h3>${["builds on", "challenges", "extends", "applies"].map(rel => { const rs = (m.related || []).filter(r => r.relation === rel); return rs.length ? `<h4>${rel}</h4><ul class="refs">${rs.map(r => `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label)}</a>` : esc(r.label)}</li>`).join("")}</ul>` : ""; }).join("")}`;
      renderMath(pane);
    } else {
      pane.innerHTML = `<div class="grid two"><div class="card"><h3>Open questions</h3><ul>${m.openQuestions.map(x => `<li>${x}</li>`).join("")}</ul></div><div class="card"><h3>Brainstorm prompts</h3><ul>${m.brainstorm.map(x => `<li>${x}</li>`).join("")}</ul></div></div>
        <label class="notes big">My notes and ideas (collected in the Idea Lab)<textarea id="ideaBox" rows="8">${esc(st.ideas[id] || "")}</textarea></label>`;
      renderMath(pane);
      $("#ideaBox").addEventListener("input", e => { st.ideas[id] = e.target.value; Store.save(); });
    }
  }

  /* ---------- weekly feed ---------- */
  // Weeks are exported by feeds/export_learnlab.py (run weekly on the PC) into data/feed/.
  const FEED_LINKS = [
    [/backtest|overfit|multiple testing|deflated sharpe|p-hack|data[- ]snooping|false discover|replication crisis/i, "fml-backtest-overfitting"],
    [/cross[- ]validation|leakage|purg|embargo/i, "fml-cross-validation"],
    [/triple[- ]barrier|meta[- ]label|labell?ing/i, "fml-labeling"],
    [/feature importance|\bshap\b|interpretab|explainab/i, "fml-feature-importance"],
    [/fractional(ly)? differen|long memory|stationarit/i, "fml-fracdiff"],
    [/sample weight|uniqueness|non[- ]?i\.?i\.?d/i, "fml-sample-weights"],
    [/tick data|dollar bars|microstructure|order book|limit order|order flow/i, "fml-data-structures"],
    [/hierarchical risk parity|\bhrp\b|covariance|correlation matri|shrinkage|random matrix|risk parity/i, "fml-portfolio-ml"],
    [/portfolio (optimi|construction|selection)|mean[- ]variance|markowitz|transaction cost|rebalanc/i, "cvx-portfolio"],
    [/dualit|lagrang|\bkkt\b/i, "cvx-duality"],
    [/interior[- ]point|newton'?s method|barrier method/i, "cvx-algorithms"],
    [/\badmm\b|proximal|gradient descent|\bsgd\b|\badam\b|stochastic gradient/i, "cvx-first-order"],
    [/\blasso\b|sparse regression|regulari[sz]|robust optimi/i, "cvx-modeling"],
    [/convex (optimi|program)|quadratic program|semidefinite|\bsocp\b/i, "cvx-problems"]
  ];
  function feedLinks(it) {
    const text = it.t + " " + it.a + " " + it.kw.join(" "), out = [];
    for (const [re, id] of FEED_LINKS) if (S.mods[id] && re.test(text) && !out.includes(id)) out.push(id);
    return out.slice(0, 3);
  }
  const feedWeeks = () => window.LAB_FEED_WEEKS || [];
  const feedPrompt = it => `/study-material ${it.u}`;
  const feedFilter = { topic: "", type: "", unread: false, saved: false, q: "" };
  async function viewFeed(week) {
    const weeks = feedWeeks();
    if (!weeks.length) { main().innerHTML = `<header class="mod-h"><h1>Weekly feed</h1></header><div class="done-box"><h3>No digests exported yet</h3><p>Run <code>feeds\\run_weekly.ps1</code> on your PC; it exports the digest here and pushes it.</p></div>`; return; }
    week = weeks.includes(week) ? week : weeks[0];
    if (!S.feeds[week]) { main().innerHTML = `<p class="loading">Loading ${esc(week)}…</p>`; await loadScript(`data/feed/weeks/${week}.js`); }
    const cur = location.hash.split("/")[2]; if (!location.hash.startsWith("#/feed") || (cur && cur !== week && weeks.includes(cur))) return; // navigated away meanwhile
    const W = S.feeds[week]; if (!W) return notFound();
    const st = Store.load(), F = st.feed, f = feedFilter, wi = weeks.indexOf(week);
    const all = W.topics.flatMap(t => t.sections.flatMap(s => s.items.map(it => ({ it, t, s }))));
    const nRead = all.filter(x => (F[x.it.id] || {}).read).length, nSaved = all.filter(x => (F[x.it.id] || {}).saved).length;
    const types = [...new Set(W.topics.flatMap(t => t.sections.map(s => s.type)))];
    const label = Object.fromEntries(W.topics.flatMap(t => t.sections.map(s => [s.type, s.label])));
    const keep = x => (!f.topic || x.t.key === f.topic) && (!f.type || x.s.type === f.type) && (!f.unread || !(F[x.it.id] || {}).read) && (!f.saved || (F[x.it.id] || {}).saved)
      && (!f.q || (x.it.t + " " + x.it.a + " " + x.it.src + " " + x.it.kw.join(" ")).toLowerCase().includes(f.q.toLowerCase()));
    const card = x => {
      const it = x.it, r = F[it.id] || {}, links = feedLinks(it);
      return `<article class="feed-item${r.read ? " read" : ""}" data-id="${it.id}" data-t="${x.t.key}" data-s="${x.s.type}">
        <h3>${it.u ? `<a href="${esc(it.u)}" target="_blank" rel="noopener" data-open>${esc(it.t)}</a>` : esc(it.t)}</h3>
        <p class="meta"><span class="score">score ${it.s}</span> ${esc(it.src)} · ${esc(it.d)}${it.kw.length ? " · " + esc(it.kw.join(", ")) : ""}</p>
        ${it.a ? `<p class="abstract">${esc(it.a)}</p>` : ""}
        ${links.length ? `<div class="chips">${links.map(id => `<a class="chip link" href="#/m/${id}/learn">↳ ${esc(S.mods[id].title)}</a>`).join("")}</div>` : ""}
        <div class="row feed-act">
          <button class="btn small${r.saved ? " on" : ""}" type="button" data-a="save" aria-pressed="${!!r.saved}">${r.saved ? "★ Saved" : "☆ Save"}</button>
          <button class="btn small" type="button" data-a="read" aria-pressed="${!!r.read}">${r.read ? "✓ Read" : "Mark read"}</button>
          ${x.s.type === "paper" && it.u ? `<button class="btn small" type="button" data-a="study" title="Copy a /study-material command for Claude Code">Study it in Materials</button>` : ""}
          <button class="btn small" type="button" data-a="note">${r.note ? "✎ Note" : "+ Note"}</button>
        </div>
        <label class="notes" ${r.note ? "" : "hidden"}>Why it matters / idea<textarea rows="2" data-note>${esc(r.note || "")}</textarea></label>
      </article>`;
    };
    const body = () => {
      const shown = W.topics.map(t => {
        const secs = t.sections.map(s => { const xs = s.items.map(it => ({ it, t, s })).filter(keep); return xs.length ? `<h3 class="feed-sec">${esc(s.label)} <span class="meta">${xs.length}</span></h3>${xs.map(card).join("")}` : ""; }).join("");
        const ex = !f.type && !f.unread && !f.saved && !f.q && t.experts.length ? `<details class="card feed-ex"><summary>Expert recommendations (${t.experts.length})</summary><ul>${t.experts.map(r => `<li><b>${esc(r.expert)}</b>${r.role ? ` <span class="meta">— ${esc(r.role)}</span>` : ""}: ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.recommendation)}</a>` : esc(r.recommendation)}${r.note ? `<br><span class="meta">${esc(r.note)}</span>` : ""}</li>`).join("")}</ul></details>` : "";
        return (!f.topic || f.topic === t.key) && (secs || ex) ? `<h2 class="section-h">${esc(t.label)} <span class="meta">${t.count} in window</span></h2>${secs}${ex}` : "";
      }).join("");
      return shown || `<p class="meta">Nothing matches these filters.</p>`;
    };
    main().innerHTML = `<header class="mod-h"><h1>Weekly feed</h1>
        <p class="lede">${esc(W.week)} · ${esc(W.window[0])} → ${esc(W.window[1])} · ${W.inWindow} new items, ranked by your keyword scores · ${nRead}/${all.length} read · ${nSaved} saved</p></header>
      <div class="row feed-nav">
        <a class="btn small${wi < weeks.length - 1 ? "" : " disabled"}" href="#/feed/${weeks[Math.min(wi + 1, weeks.length - 1)]}" aria-label="Older week">‹ Older</a>
        <label class="sr" for="wk">Week</label><select id="wk">${weeks.map(w => `<option${w === week ? " selected" : ""}>${w}</option>`).join("")}</select>
        <a class="btn small${wi > 0 ? "" : " disabled"}" href="#/feed/${weeks[Math.max(wi - 1, 0)]}" aria-label="Newer week">Newer ›</a>
        <button class="btn small" type="button" id="readAll">Mark all shown read</button>
      </div>
      <div class="row qfilter">
        <div class="seg small">${[["", "All topics"], ...W.topics.map(t => [t.key, t.label])].map(([k, l]) => `<button type="button" data-ftopic="${k}" class="${f.topic === k ? "on" : ""}">${esc(l)}</button>`).join("")}</div>
        <div class="seg small">${["", ...types].map(k => `<button type="button" data-ftype="${k}" class="${f.type === k ? "on" : ""}">${esc(k ? label[k] : "All types")}</button>`).join("")}</div>
        <div class="seg small"><button type="button" data-fflag="unread" class="${f.unread ? "on" : ""}">Unread</button><button type="button" data-fflag="saved" class="${f.saved ? "on" : ""}">Saved</button></div>
        <label class="search"><span class="sr">Filter this week</span><input id="fq" type="search" placeholder="Filter this week…" value="${esc(f.q)}"></label>
      </div>
      <div id="feedBody">${body()}</div>
      ${W.manual.length ? `<p class="meta">No feed for: ${W.manual.map(m => `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.name)}</a>`).join(" · ")} — check by hand.</p>` : ""}
      <p class="meta">Refreshed by <code>feeds/run_weekly.ps1</code> on your PC every Sunday 10:00 (fetch → digest → export → git push). Saved items and notes appear in the <a href="#/ideas">Idea Lab</a>.</p>`;
    const rerender = () => { $("#feedBody").innerHTML = body(); };
    const rec = id => { const x = all.find(y => y.it.id === id); F[id] = Object.assign({ item: x.it, week, topic: x.t.key, type: x.s.type }, F[id] || {}); return F[id]; };
    $("#wk").addEventListener("change", e => { location.hash = "#/feed/" + e.target.value; });
    $("#fq").addEventListener("input", e => { f.q = e.target.value; rerender(); });
    $$("[data-ftopic]").forEach(b => b.addEventListener("click", () => { f.topic = b.dataset.ftopic; viewFeed(week); }));
    $$("[data-ftype]").forEach(b => b.addEventListener("click", () => { f.type = b.dataset.ftype; viewFeed(week); }));
    $$("[data-fflag]").forEach(b => b.addEventListener("click", () => { f[b.dataset.fflag] = !f[b.dataset.fflag]; viewFeed(week); }));
    $("#readAll").addEventListener("click", () => { all.filter(keep).forEach(x => { rec(x.it.id).read = Store.today(); }); Store.save(); viewFeed(week); });
    const host = $("#feedBody");
    host.addEventListener("click", e => {
      const el = e.target.closest("[data-a],[data-open]"); if (!el) return;
      const art = el.closest("[data-id]"), id = art.dataset.id;
      if (el.hasAttribute("data-open")) { const r = rec(id); if (!r.read) { r.read = Store.today(); Store.save(); art.classList.add("read"); const b = $("[data-a=read]", art); b.textContent = "✓ Read"; b.setAttribute("aria-pressed", "true"); } return; }
      const r = rec(id), a = el.dataset.a;
      if (a === "save") { r.saved = r.saved ? 0 : Store.today(); el.textContent = r.saved ? "★ Saved" : "☆ Save"; el.classList.toggle("on", !!r.saved); el.setAttribute("aria-pressed", String(!!r.saved)); }
      else if (a === "read") { r.read = r.read ? 0 : Store.today(); art.classList.toggle("read", !!r.read); el.textContent = r.read ? "✓ Read" : "Mark read"; el.setAttribute("aria-pressed", String(!!r.read)); }
      else if (a === "study") { copyText(feedPrompt(r.item), el); }
      else if (a === "note") { const l = $("label.notes", art); l.hidden = false; $("textarea", l).focus(); }
      Store.touch(); Store.save();
    });
    host.addEventListener("input", e => { if (!e.target.matches("[data-note]")) return; rec(e.target.closest("[data-id]").dataset.id).note = e.target.value; Store.save(); });
  }
  const savedFeed = () => Object.entries(Store.load().feed).filter(([, r]) => r.saved && r.item).sort((a, b) => String(b[1].saved).localeCompare(String(a[1].saved)));

  /* ---------- progress ---------- */
  function viewProgress() {
    const st = Store.load(), boxes = [0, 0, 0, 0, 0, 0, 0];
    Object.values(st.cards).forEach(c => boxes[c.box || 0]++);
    const answered = Object.values(st.answers).filter(a => a.rating != null).length;
    main().innerHTML = `<header class="mod-h"><h1>Progress</h1><p class="lede">Streak ${Store.streak()} day(s) · ${Object.keys(st.days).length} day(s) studied · ${answered} deep question(s) rated · ${Object.keys(st.mis).length} misconception(s) · ${Object.values(st.preds).reduce((a, h) => a + h.length, 0)} prediction(s) · ${Object.keys(st.hyps).length} hypothesis card(s).</p></header>
      <section id="timeBox"></section>
      ${S.subjects.map(s => `<h2 class="section-h">${esc(s.title)}</h2><div class="tbl"><table><thead><tr><th>Module</th><th>Lessons</th><th>Problems ≥80%</th><th>Deep Qs solid</th><th>Cards mastered</th><th>Projects done</th><th>Overall</th></tr></thead><tbody>
        ${modsOf(s).map(m => { const p = unitProgress(m); return `<tr><td><a href="#/m/${m.id}/learn">${esc(m.title)}</a></td><td>${p.lr}/${p.L}</td><td>${p.ps}/${p.PR}</td><td>${p.qs}/${p.Q}</td><td>${p.cm}/${p.C}</td><td>${p.pd}/${p.P}</td><td>${pct(p.total)}%</td></tr>`; }).join("")}
      </tbody></table></div>`).join("")}
      <h2 class="section-h">Backup</h2>
      <div class="card backup"><p id="syncMsg">${esc(syncText())}</p><p>Lessons ticked, answers, cards and hypotheses are kept in this browser and synced between your devices through the helper on your computer. Export a copy now and then; importing keeps what is not in the file.</p>
        <div class="row"><button class="btn primary" id="exp" type="button">Export JSON</button>
        <label class="btn">Import JSON<input type="file" id="imp" accept="application/json,.json" hidden></label>
        <button class="btn bad" id="rst" type="button">Reset all progress</button></div><p class="meta" id="bkMsg" aria-live="polite"></p></div>`;
    drawTime();
    $("#exp").addEventListener("click", () => download("quant-study-lab-" + Store.today() + ".json", Store.exportJSON(), "application/json"));
    $("#imp").addEventListener("change", e => {
      const f = e.target.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { try { Store.importJSON(r.result); $("#bkMsg").textContent = "Imported."; updateDue(); setTimeout(viewProgress, 400); } catch (err) { $("#bkMsg").textContent = "Import failed: " + err.message; } };
      r.readAsText(f);
    });
    $("#rst").addEventListener("click", () => { if (confirm("Delete all progress, here and on every synced device? Export first if unsure.")) { Store.reset(); updateDue(); viewProgress(); } });
  }
  function drawTime() { const el = $("#timeBox"); if (el && window.LAB_TIME) window.LAB_TIME.panel(el, id => { const m = S.mods[id], s = m && subjOf(m.subject); return s ? s.title : ""; }); }
  document.addEventListener("lab:time", drawTime);
  /* Progress that came from another device or tab (js/store.js): redraw the pages that show it, keep the place on the
     page, and leave alone a page where something is being typed or a review session is running. */
  document.addEventListener("lab:progress", () => {
    updateDue();
    const a = (location.hash || "#/").slice(2).split("/")[0], f = document.activeElement;
    if (!["", "s", "m", "roadmap", "progress"].includes(a) || (f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName))) return;
    if (a === "m" && !$("#markRead")) return;
    const y = window.scrollY; route(); window.scrollTo(0, y);
  });
  const syncText = () => {
    const i = Store.syncInfo();
    if (i.err === "key") return "Not synced: the helper refused the key. Paste the helper address again in Ask Claude › Helper address.";
    if (i.err === "oldtime") return "Progress is synced, but study time is not: the helper on the computer is an older version. Restart ask-claude.cmd.";
    if (i.err === "old") return "Not synced: the helper on the computer is an older version. Restart ask-claude.cmd.";
    if (i.err) return `Not synced: the helper cannot be reached. ${i.dirty} change(s) wait on this device and will be sent when it can.`;
    return i.at ? `Synced with your other devices at ${new Date(i.at).toTimeString().slice(0, 5)}.` : "Syncing…";
  };
  document.addEventListener("lab:synced", () => { const el = $("#syncMsg"); if (el) el.textContent = syncText(); });
  function notFound() { main().innerHTML = `<div class="done-box"><h3>Not found</h3><p><a href="#/">Back home</a></p></div>`; }

  /* ---------- search ---------- */
  let index = null;
  function buildIndex() {
    index = [];
    allMods().forEach(m => {
      index.push({ t: m.title, k: "Module", h: `#/m/${m.id}/learn`, x: m.title + " " + m.summary });
      m.lessons.forEach((l, i) => index.push({ t: l.title, k: "Lesson · " + m.title, h: `#/m/${m.id}/learn/${i}`, x: l.title + " " + strip((l.html || l.focus || "") + " " + (S.readings[l.id] || "")) }));
      m.cheatsheet.forEach(c => index.push({ t: c.term, k: "Cheatsheet · " + m.title, h: `#/m/${m.id}/cheatsheet`, x: c.term + " " + (c.note || "") }));
      (m.questions || []).forEach((q, i) => index.push({ t: strip(q.prompt).slice(0, 90), k: TYPE_LABEL[q.type] + " question · " + m.title, h: `#/m/${m.id}/questions/${i}`, x: strip(q.prompt) }));
      (m.problems || []).forEach((p, i) => index.push({ t: p.title, k: "Problem · " + m.title, h: `#/m/${m.id}/problems/${i}`, x: p.title + " " + strip(p.stem) }));
      m.frontier.threads.forEach(t => index.push({ t: t.title, k: "Frontier · " + m.title, h: `#/m/${m.id}/frontier`, x: t.title + " " + strip(t.why) }));
    });
    allMats().forEach(m => {
      index.push({ t: m.title, k: "Material", h: `#/mat/${m.id}/overview`, x: m.title + " " + (m.authors || "") + " " + strip(m.summary) });
      m.outline.forEach(o => index.push({ t: o.title, k: "Section · " + m.title, h: `#/mat/${m.id}/outline`, x: o.title + " " + strip(o.gist) }));
    });
    (window.LABS || []).forEach(l => index.push({ t: l.title, k: "Prediction lab", h: `#/lab/${l.id}`, x: l.title + " " + strip(l.question) }));
  }
  function search(q) {
    const box = $("#results"); q = q.trim().toLowerCase();
    if (q.length < 2) { box.hidden = true; return; }
    if (!index) buildIndex();
    const terms = q.split(/\s+/);
    const hits = index.map(r => { const t = r.t.toLowerCase(), x = r.x.toLowerCase(); if (!terms.every(w => x.includes(w) || t.includes(w))) return null; return [r, terms.every(w => t.includes(w)) ? 2 : 1]; })
      .filter(Boolean).sort((a, b) => b[1] - a[1]).slice(0, 12);
    box.innerHTML = hits.length ? hits.map(([r]) => `<a href="${r.h}"><b>${esc(r.t)}</b><span>${esc(r.k)}</span></a>`).join("") : `<p class="meta">No matches</p>`;
    box.hidden = false;
  }

  /* ---------- router ---------- */
  function route() {
    const parts = (location.hash || "#/").slice(2).split("/").map(decodeURIComponent);
    const [a, b, c, d] = parts;
    $("#results").hidden = true;
    const navKey = !a ? "home" : a === "s" || a === "m" ? "home" : a === "mat" ? "materials" : a;
    $$(".nav a").forEach(x => x.classList.toggle("on", x.dataset.nav === navKey));
    main().classList.toggle("wide", a === "m" || (a === "roadmap" && b === "do")); document.body.classList.toggle("player", a === "m");
    session.key = null; ctxNow = null;
    if (!a) viewHome();
    else if (a === "s") viewSubject(b);
    else if (a === "m") viewModule(b, c, d);
    else if (a === "review") viewReview();
    else if (a === "ideas") viewIdeas();
    else if (a === "mistakes") viewMistakes();
    else if (a === "lab") viewLab(b);
    else if (a === "materials") viewMaterials();
    else if (a === "books") viewBooks();
    else if (a === "roadmap" && window.LAB_ROADMAP) window.LAB_ROADMAP.view(main(), b, c);
    else if (a === "desk" && window.LAB_DESK) window.LAB_DESK.view(main(), b, c);
    else if (a === "meet" && window.LAB_MEET) window.LAB_MEET.view(main(), b, c);
    else if (a === "fit" && window.LAB_FIT) window.LAB_FIT.view(main(), b);
    else if (a === "feed") viewFeed(b);
    else if (a === "mat") viewMaterial(b, c, d);
    else if (a === "progress") { if (window.LAB_TIME) window.LAB_TIME.flush(); viewProgress(); }
    else if (a === "notes" && window.LAB_NOTES) window.LAB_NOTES.view(main());
    else notFound();
    updateDue();
    document.dispatchEvent(new Event("lab:route"));   // the notebook (js/notes.js) follows what is open
    window.scrollTo(0, 0);
    main().focus({ preventScroll: true });
  }

  /* ---------- theme ---------- */
  function applyTheme(t) { if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }
  function initTheme() {
    let t = null; try { t = localStorage.getItem("lab-theme"); } catch (e) { }
    applyTheme(t);
    $("#theme").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      const nx = cur === "dark" ? "light" : "dark"; applyTheme(nx); try { localStorage.setItem("lab-theme", nx); } catch (e) { }
    });
  }

  /* ---------- boot ---------- */
  function loadScript(src, quiet) { return new Promise(res => { const s = document.createElement("script"); s.async = false; s.src = src; s.onload = () => res(true); s.onerror = () => { if (!quiet) console.info("Content file not available yet:", src); s.remove(); res(false); }; document.head.appendChild(s); }); }
  async function boot() {
    initTheme();
    await loadScript("data/index.js");
    await loadScript("data/feed/index.js", true);
    await Promise.all((window.LAB_FILES || []).map(f => loadScript("data/" + f, true)));   // downloads in parallel; async=false keeps the run order
    if (await loadScript("local/index.js", true)) await Promise.all((window.LAB_LOCAL || []).map(f => loadScript("local/" + f, true)));
    Object.entries(S.ext).forEach(([id, x]) => { const u = S.mods[id]; if (!u) return; u.questions = x.questions || []; if (x.problems) u.problems = x.problems; if (x.projects) u.projects = u.projects.concat(x.projects); });
    S.subjects.forEach(s => s.modules.sort((x, y) => ((S.mods[x] || {}).order || 99) - ((S.mods[y] || {}).order || 99)));
    window.addEventListener("hashchange", route);
    document.addEventListener("keydown", e => {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); $("#q").focus(); }
      else if (e.key === "Escape") { $("#results").hidden = true; const c = $("#course"); if (c) c.classList.remove("open"); }
      else if (session.key) session.key(e);
    });
    $("#q").addEventListener("input", e => search(e.target.value));
    $("#results").addEventListener("click", () => { $("#results").hidden = true; $("#q").value = ""; });
    route();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
