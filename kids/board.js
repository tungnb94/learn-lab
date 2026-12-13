// One problem on screen: scales, tools (Đổi, Bỏ cặp, Thử trên cân), answers, hint ladder and animated solutions.
// Modes: "play" (practice with tools and hints), "exam" (A–D options, no help), "review" (exam answer + solution).
import { applySub, applyCancel, tiltAngle, weightOf, isNum, grade, nameOf } from "./logic.js";
import { Scale, Mobile, tokenEl, groupEl, tokenHTML } from "./scale.js";
import { P, speak, stopSpeech, PRAISE, RETRY, AGAIN, REL } from "./voice.js";
import { sfx, confetti } from "./fx.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (s) => ({ L: s.L.slice(), R: s.R.slice(), rel: s.rel, q: s.q });
const LETTERS = "ABCD";
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const groupOf = (m) => { const out = []; for (const k in m) if (k === "#") out.push(m[k]); else for (let i = 0; i < m[k]; i++) out.push(k); return out; };
const SYM = { "=": "=", "<": "<", ">": ">" };

export class Board {
  constructor(host, p, opt = {}) {
    this.host = host; this.p = p; this.opt = opt;
    this.mode = opt.mode || "play";
    this.exam = opt.exam || null;
    this.q = p.q;
    this.wrongs = 0; this.hint = 0; this.hintsUsed = 0; this.demoed = false;
    this.busy = false; this.done = false; this.dead = false;
    this.sel = null; this.chosen = new Set(opt.chosen || []); this.thu = false;
    this.slots = []; this.right = [];
    this.t0 = performance.now(); this.acts = []; this.firstAct = null;   // learner log: what the child did, ms from the start of the round
    this.build();
  }
  get play() { return this.mode === "play"; }
  /** Record one action for the learner log. auto = done by the game, not the child (automatic hints, demos). Cheap: an array push. */
  act(a, o = {}, auto = false) {
    const dt = Math.round(performance.now() - this.t0);
    if (!auto && this.firstAct == null) this.firstAct = dt;
    if (this.acts.length < 400) this.acts.push({ a, dt, ...o, ...(auto ? { auto: true } : {}) });
    else this.actsCut = (this.actsCut || 0) + 1;
  }

  /* ---------------- building ---------------- */
  initialState() {
    const st = this.p.scales.map(clone);
    if (this.q.kind === "num") st.push({ L: this.q.left.slice(), R: this.q.rightBase.slice(), rel: "=", q: true });
    if (this.q.kind === "pick") st.push({ L: this.q.target.slice(), R: [], rel: "=", q: true });
    return st;
  }
  build() {
    const p = this.p, q = this.q;
    this.st = this.initialState();
    this.Qi = q.kind === "num" || q.kind === "pick" ? this.st.length - 1 : -1;
    const root = this.root = document.createElement("div");
    const hasGivens = p.scales.length > 0 || p.mobile;
    root.className = `board k-${q.kind} t-${p.type} m-${this.mode} ${hasGivens ? "has-givens" : "no-givens"} n-givens-${p.scales.length}`;
    root.innerHTML = `<div class="caption" hidden></div><div class="givens"></div><div class="main"></div><div class="answer"></div><div class="tools"></div>`;
    this.host.textContent = "";
    this.host.appendChild(root);
    this.$ = (s) => root.querySelector(s);
    this.scales = [];
    this.buildGivens();
    this.buildMain();
    this.buildAnswer();
    this.buildTools();
    this.renderAll(true);
    root.addEventListener("pointerdown", (e) => this.onDown(e));
    root.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  buildGivens() {
    const p = this.p, box = this.$(".givens");
    if (this.q.kind === "side") return;
    if (p.mobile) {
      const card = document.createElement("div");
      card.className = "gcard mob";
      this.mobile = new Mobile(p.mobile);
      card.appendChild(this.mobile.el);
      box.appendChild(card);
    }
    p.scales.forEach((s, i) => {
      const card = document.createElement("div");
      card.className = "gcard" + (this.play && (this.q.kind === "num" || this.q.kind === "pick") && !p.mobile ? " dragg" : "");
      card.dataset.i = i;
      const badge = document.createElement("span");
      badge.className = "badge"; badge.textContent = i + 1;
      const sc = new Scale({ size: p.scales.length >= 3 ? "small" : "mid", index: i });
      card.append(badge, sc.el);
      box.appendChild(card);
      this.scales[i] = sc;
    });
  }
  buildMain() {
    const q = this.q, main = this.$(".main"), p = this.p;
    if (q.kind === "side") {
      const sc = new Scale({ size: "big", index: 0 });
      sc.el.classList.add("tappable");
      main.appendChild(sc.el);
      this.scales[0] = sc;
    } else if (q.kind === "num" || q.kind === "pick" || q.kind === "drag") {
      const sc = new Scale({ size: "big", index: q.kind === "drag" ? 0 : this.Qi });
      sc.el.classList.add("qscale");
      main.appendChild(sc.el);
      if (q.kind === "drag") { this.dragScale = sc; this.right = q.right.slice(); }
      else this.scales[this.Qi] = sc;
    } else if (q.kind === "order" && this.play) {
      const n = q.kinds.length;
      main.innerHTML = `<div class="podium">${Array.from({ length: n }, (_, i) => `<div class="slot" data-s="${i}" style="--h:${(n - i) / n}"><div class="spot"></div><div class="step"><b>${i + 1}</b>${i === 0 ? "<small>nặng nhất</small>" : i === n - 1 ? "<small>nhẹ nhất</small>" : ""}</div></div>`).join("")}</div>`;
      this.slots = Array(n).fill(null);
    }
  }
  buildAnswer() {
    const q = this.q, box = this.$(".answer");
    const exam = this.exam && this.mode !== "play";
    if (exam || q.kind === "which" || (q.kind === "pick" || q.kind === "stmt")) {
      const opts = exam ? this.exam.options : q.kind === "which" ? q.options.map((s) => ({ scale: s })) : q.kind === "pick" ? q.options.map((g) => ({ g })) : q.options.map((s) => ({ stmt: s }));
      const grid = document.createElement("div");
      grid.className = "options n" + opts.length + (opts[0].scale ? " scales" : "") + (opts[0].stmt ? " stmts" : "");
      this.optEls = opts.map((o, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "opt"; b.dataset.o = i;
        b.innerHTML = `<span class="letter">${LETTERS[i]}</span><span class="body"></span><span class="mark"></span>`;
        const body = b.querySelector(".body");
        if (o.scale) { const sc = new Scale({ size: "mid" }); body.appendChild(sc.el); o._sc = sc; requestAnimationFrame(() => { sc.layout(); sc.set(o.scale.L, o.scale.R); sc.setAngle(tiltAngle(weightOf(o.scale.L, this.p.w), weightOf(o.scale.R, this.p.w)), true); }); }
        else if (o.g) body.appendChild(groupEl(o.g));
        else if (o.stmt) { body.append(groupEl(o.stmt.L), Object.assign(document.createElement("b"), { className: "sym", textContent: SYM[o.stmt.rel] }), groupEl(o.stmt.R)); }
        else if (o.n != null) body.innerHTML = `<b class="bignum">${o.n}</b>${o.unit ? `<span class="unit">${tokenHTML(o.unit)}</span>` : ""}`;
        else if (o.seq) o.seq.forEach((k, j) => { if (j) body.appendChild(Object.assign(document.createElement("b"), { className: "sym", textContent: ">" })); body.appendChild(tokenEl(k)); });
        b.addEventListener("click", () => this.onOption(i));
        grid.appendChild(b);
        return b;
      });
      this.opts = opts;
      box.appendChild(grid);
      if (this.mode === "review") this.showReviewMarks();
      if (this.play && (q.kind === "pick" || q.kind === "stmt")) this.doneBtn = this.bigButton("✔ Xong", "done", () => this.submitChoice());
      if (this.mode === "review") box.appendChild(this.bigButton("▶ Xem lời giải", "solve", () => this.demo({ reset: false })));
      return;
    }
    if (!this.play && q.kind !== "drag") return;
    if (q.kind === "num") {
      const pad = document.createElement("div");
      pad.className = "numpad" + (q.max > 10 ? " wide" : "");
      for (let v = 1; v <= q.max; v++) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "key"; b.textContent = v; b.dataset.v = v;
        b.addEventListener("click", () => this.answerNum(v));
        pad.appendChild(b);
      }
      box.appendChild(pad);
    } else if (q.kind === "drag") {
      const tray = document.createElement("div");
      tray.className = "tray";
      for (const k of q.tray) { const t = document.createElement("button"); t.type = "button"; t.className = "tray-item"; t.dataset.k = k; t.appendChild(tokenEl(k)); tray.appendChild(t); }
      box.appendChild(tray);
    } else if (q.kind === "order") {
      const pool = document.createElement("div");
      pool.className = "pool";
      for (const k of q.kinds) { const t = document.createElement("button"); t.type = "button"; t.className = "pool-item"; t.dataset.k = k; t.appendChild(tokenEl(k)); pool.appendChild(t); }
      box.appendChild(pool);
    }
  }
  bigButton(label, cls, fn) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "big " + cls; b.textContent = label;
    b.addEventListener("click", fn);
    return b;
  }
  buildTools() {
    const tools = this.$(".tools");
    if (!this.play) return;
    const q = this.q, hasEq = this.p.scales.some((s) => s.rel === "=");
    const chip = (icon, label, cls, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip " + cls; b.innerHTML = `<span>${icon}</span><small>${label}</small>`; b.addEventListener("click", fn); tools.appendChild(b); return b; };
    if ((q.kind === "num" || q.kind === "pick") && hasEq && !this.p.mobile) {
      chip("🔁", "Đổi", "t-sub", () => { this.act("tool", { tool: "sub" }); this.wiggle(".gcard.dragg"); speak("Con kéo một cân nhỏ, thả vào một vật trên cân khác để đổi."); });
    }
    if (q.kind === "num" && !this.p.mobile) {
      chip("✂️", "Bỏ cặp", "t-cancel", () => this.act("tool", { tool: "cancel" }) || speak("Con chạm vào hai vật giống nhau ở hai bên một cân để bỏ đi. Cân vẫn thăng bằng."));
    }
    if (q.kind === "pick") this.thuChip = chip("⚖️", "Thử", "t-try", () => this.toggleThu());
    if (q.kind === "num") chip("⚖️", "Thử", "t-try", () => { this.act("tool", { tool: "try" }); this.wiggle(".numpad"); speak("Con chạm vào một số, số đó sẽ được đặt lên cân để thử."); });
    if (q.kind === "num" && !this.p.mobile) chip("↺", "Làm lại", "t-reset", () => { if (!this.busy) { this.act("tool", { tool: "reset" }); this.st = this.initialState(); this.renderAll(); sfx.pop(); } });
    chip("💡", "Gợi ý", "t-hint", () => this.askHint());
    if (this.doneBtn) tools.appendChild(this.doneBtn);
  }
  wiggle(sel) { this.root.querySelectorAll(sel).forEach((e) => { e.classList.remove("wiggle"); void e.offsetWidth; e.classList.add("wiggle"); }); }

  /* ---------------- rendering ---------------- */
  angleOf(i) {
    const s = this.st[i], w = this.p.w;
    if (s.q) {
      if (this.trial) return tiltAngle(weightOf(s.L, w), weightOf([...s.R, ...this.trial], w));
      return this.q.showTilt ? tiltAngle(weightOf(s.L, w), weightOf(s.R, w)) : 0;
    }
    return tiltAngle(weightOf(s.L, w), weightOf(s.R, w));
  }
  renderScale(i, pops = {}) {
    const sc = this.scales[i]; if (!sc) return;
    const s = this.st[i];
    const extraR = s.q ? (this.trial ? this.trial : ["?"]) : [];
    sc.layout();
    sc.set(s.L, s.R, { extraR, unit: this.q.unit === null ? "#" : this.q.unit, popL: pops.L || [], popR: pops.R || [] });
    sc.setAngle(this.angleOf(i));
  }
  renderAll(immediate = false) {
    requestAnimationFrame(() => {
      if (this.dead) return;
      this.st.forEach((_, i) => this.renderScale(i));
      if (this.dragScale) this.renderDrag();
      if (immediate) this.scales.forEach((sc, i) => sc && sc.setAngle(this.angleOf(i), true));
    });
  }
  renderDrag(pop = -1) {
    const sc = this.dragScale, w = this.p.w;
    sc.layout();
    sc.set(this.q.left, this.right, { popR: pop >= 0 ? [pop] : [] });
    sc.setAngle(tiltAngle(weightOf(this.q.left, w), weightOf(this.right, w)));
  }
  caption(t) { const c = this.$(".caption"); if (!t) { c.hidden = true; return; } c.hidden = false; c.textContent = t; }

  /* ---------------- pointer: taps, Đổi drags, tray and podium drags ---------------- */
  onDown(e) {
    if (this.busy || this.done || e.button > 0) return;
    if (e.target.closest("button.opt, .numpad, .tools, button.big")) return;
    const card = e.target.closest(".gcard.dragg"), tray = e.target.closest(".tray-item"), pool = e.target.closest(".pool-item"), slot = e.target.closest(".slot");
    const sc = e.target.closest(".scale");
    if (!card && !tray && !pool && !slot && !sc) return;
    e.preventDefault();
    const ptr = { x0: e.clientX, y0: e.clientY, card, tray, pool, slot, target: e.target, id: e.pointerId, ghost: null };
    const move = (ev) => {
      if (ev.pointerId !== ptr.id) return;
      const dx = ev.clientX - ptr.x0, dy = ev.clientY - ptr.y0;
      if (!ptr.ghost && Math.hypot(dx, dy) > 12 && (card || tray || pool)) { ptr.ghost = this.makeGhost(card || tray || pool, ev); this.act("drag", card ? { src: "scale", from: +card.dataset.i } : { src: tray ? "tray" : "pool", k: (tray || pool).dataset.k }); }
      if (ptr.ghost) { ptr.ghost.style.left = ev.clientX + "px"; ptr.ghost.style.top = ev.clientY + "px"; this.dragOver(ptr, ev.clientX, ev.clientY); }
    };
    const up = (ev) => {
      if (ev.pointerId !== ptr.id) return;
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      if (ptr.ghost) { ptr.ghost.remove(); this.root.querySelectorAll(".over").forEach((x) => x.classList.remove("over")); if (ev.type === "pointerup") this.drop(ptr, ev.clientX, ev.clientY); else this.act("drag_cancel", { why: "pointercancel" }); }
      else if (ev.type === "pointerup") this.tap(ptr, ev.clientX, ev.clientY);
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  }
  makeGhost(src, ev) {
    const g = document.createElement("div");
    g.className = "ghost" + (src.classList.contains("gcard") ? " gcard-ghost" : "");
    const r = src.getBoundingClientRect();
    const c = src.cloneNode(true);
    c.style.width = r.width + "px";
    g.appendChild(c);
    g.style.left = ev.clientX + "px"; g.style.top = ev.clientY + "px";
    document.body.appendChild(g);
    if (src.classList.contains("gcard")) src.classList.add("lifted");
    setTimeout(() => src.classList.remove("lifted"), 50);
    return g;
  }
  dragOver(ptr, x, y) {
    this.root.querySelectorAll(".over").forEach((e) => e.classList.remove("over"));
    if (ptr.card) { const t = this.findTarget(x, y, +ptr.card.dataset.i); if (t && t.hit.el) t.hit.el.classList.add("over"); }
  }
  findTarget(x, y, except) {
    for (let i = 0; i < this.scales.length; i++) {
      const sc = this.scales[i];
      if (!sc || i === except) continue;
      const h = sc.hit(x, y);
      if (h) return { i, hit: h };
    }
    return null;
  }
  tap(ptr, x, y) {
    const q = this.q;
    if (ptr.tray) return this.addToRight(ptr.tray.dataset.k);
    if (ptr.pool) return this.placeAnimal(ptr.pool.dataset.k);
    if (ptr.slot) return this.unplace(+ptr.slot.dataset.s);
    const scEl = ptr.target.closest(".scale");
    if (q.kind === "side" && scEl && this.play) { const h = this.scales[0].hit(x, y); if (h) this.answerSide(h.side); return; }
    if (q.kind === "drag" && scEl === this.dragScale.el) {
      const h = this.dragScale.hit(x, y);
      if (h && h.side === "R" && h.el && h.i >= 0) { this.act("remove", { k: this.right[h.i] }); this.right.splice(h.i, 1); sfx.pop(); this.renderDrag(); this.checkDrag(); }
      return;
    }
    if (!scEl || !scEl.dataset.i || !this.play) return;
    const i = +scEl.dataset.i, sc = this.scales[i];
    const h = sc && sc.hit(x, y);
    if (!h || !h.el || h.i < 0) {
      if (i !== this.Qi) { const s = this.st[i]; this.act("read", { scale: i }); speak(P({ g: s.L }, " ", { rel: s.rel }, " ", { g: s.R }, ".").say); }
      return;
    }
    if (q.kind === "num" || q.kind === "pick") this.selectForCancel(i, h.side, h.i, h.el);
  }
  selectForCancel(i, side, idx, el) {
    const tok = this.st[i][side][idx], kk = isNum(tok) ? "#" : tok;
    const s = this.sel;
    const clear = () => { this.root.querySelectorAll(".tok.sel").forEach((e) => e.classList.remove("sel")); this.sel = null; };
    if (!s || s.i !== i || s.side === side && s.idx === idx) { const same = s && s.i === i && s.side === side && s.idx === idx; clear(); if (!same) { this.sel = { i, side, idx, kk }; el.classList.add("sel"); sfx.tap(); } return; }
    if (s.side === side) { clear(); this.sel = { i, side, idx, kk }; el.classList.add("sel"); sfx.tap(); return; }
    if (kk !== s.kk) {
      el.classList.add("shake"); setTimeout(() => el.classList.remove("shake"), 500);
      this.act("cancel", { scale: i, k: kk, k2: s.kk, ok: false, err: "mismatch" });
      sfx.retry(); speak("Hai vật phải giống nhau mới bỏ được nhé."); clear(); return;
    }
    const iL = side === "L" ? idx : s.idx, iR = side === "R" ? idx : s.idx;
    clear();
    this.act("cancel", { scale: i, k: kk, ok: true });
    this.doCancel(i, kk, iL, iR);
  }
  async doCancel(i, kk, iL, iR, quiet = false) {
    const s = this.st[i], sc = this.scales[i];
    const els = [sc.tokenEls("L")[iL], sc.tokenEls("R")[iR]];
    let say;
    if (kk === "#") {
      const sl = s.L.filter(isNum).reduce((a, b) => a + b, 0), sr = s.R.filter(isNum).reduce((a, b) => a + b, 0), m = Math.min(sl, sr);
      const res = applyCancel(s, "#");
      say = P("Bớt ", { n: m }, " ở cả hai bên: ", { n: Math.max(sl, sr) }, " bớt ", { n: m }, " còn ", { n: Math.max(sl, sr) - m }, ".");
      els.forEach((e) => e && e.classList.add("pop-out"));
      await wait(280);
      s.L = res.L; s.R = res.R;
    } else {
      say = P("Bỏ ", { k: kk }, " ở hai bên. Cân vẫn thăng bằng.");
      els.forEach((e) => e && e.classList.add("pop-out"));
      await wait(280);
      s.L = s.L.filter((_, j) => j !== iL); s.R = s.R.filter((_, j) => j !== iR);
    }
    sfx.pop();
    this.renderScale(i);
    if (!quiet) speak(say.say);
    return say;
  }
  async drop(ptr, x, y) {
    if (ptr.tray) { const r = this.dragScale.el.getBoundingClientRect(); if (x > r.left && x < r.right && y > r.top - 40 && y < r.bottom) this.addToRight(ptr.tray.dataset.k); else this.act("drag_cancel", { why: "outside" }); return; }
    if (ptr.pool) { const sl = document.elementsFromPoint(x, y).find((e) => e.classList && e.classList.contains("slot")); this.placeAnimal(ptr.pool.dataset.k, sl ? +sl.dataset.s : -1); return; }
    if (!ptr.card) return;
    const from = +ptr.card.dataset.i;
    const t = this.findTarget(x, y, from);
    if (!t || !t.hit.el || t.hit.i < 0) { this.act("drag_cancel", { why: "no_target", from }); speak("Con thả cân nhỏ lên đúng một vật nhé."); return; }
    const kind = this.st[t.i][t.hit.side][t.hit.i];
    const r = await this.doSub(from, t.i, t.hit.side, kind);
    this.act("sub", { from, to: t.i, side: t.hit.side, k: kind, ok: !!r, ...(r ? {} : { err: this.subErr }) });
  }
  async doSub(from, to, side, kind, quiet = false) {
    const res = applySub(this.st[from], this.st[to][side], kind);
    this.subErr = res.err || null;
    if (res.err) {
      const msg = { tilt: P("Cân này không thăng bằng nên không đổi được."), overlap: P("Cân này còn vật giống nhau ở hai bên. Con bỏ cặp trước nhé."),
        nokind: P("Cân này không có ", isNum(kind) ? "số" : { k: kind }, "."), few: P("Chưa đủ ", { k: kind }, " để đổi."), num: P("Con thả vào một con vật hoặc một hình nhé."), empty: P("Cân này trống.") }[res.err];
      sfx.retry();
      const card = this.root.querySelector(`.gcard[data-i="${from}"]`);
      if (card) { card.classList.add("shake"); setTimeout(() => card.classList.remove("shake"), 500); }
      speak(msg.say);
      return null;
    }
    const sc = this.scales[to], els = sc.tokenEls(side);
    res.removed.forEach((j) => els[j] && els[j].classList.add("pop-out"));
    await wait(300);
    this.st[to][side] = res.pan;
    const pops = Array.from({ length: res.n }, (_, j) => res.at + j);
    this.renderScale(to, { [side]: pops });
    sfx.pop();
    const say = P({ g: groupOf(res.from) }, " bằng ", { g: groupOf(res.to) }, ".");
    if (!quiet) speak(say.say);
    return say;
  }

  /* ---------------- answers ---------------- */
  async answerNum(v) {
    if (this.busy || this.done) return;
    this.busy = true;
    sfx.drop();
    this.trial = this.q.unit ? Array(v).fill(this.q.unit) : [v];
    this.renderScale(this.Qi);
    const ok = v === this.p.ans;
    this.act("ans", { v, ok });
    await wait(1100);
    if (ok) { sfx.ting(); this.busy = false; return this.success(); }
    this.busy = false;
    this.trial = null;
    this.renderScale(this.Qi);
    await this.wrong();
  }
  async answerSide(side) {
    if (this.busy || this.done) return;
    this.scales[0].plates[side].classList.add("picked");
    setTimeout(() => this.scales[0].plates[side].classList.remove("picked"), 600);
    this.act("ans", { v: side, ok: side === this.p.ans });
    if (side === this.p.ans) return this.success();
    return this.wrong();
  }
  onOption(i) {
    if (this.busy || this.done && this.play) return;
    const q = this.q, o = this.opts[i];
    if (this.mode === "review") { this.act("hear_option", { o: i }); return this.speakOption(o, i); }
    if (this.thu && q.kind === "pick") { this.act("try", { o: i }); this.trial = o.g.slice(); this.renderScale(this.Qi); sfx.drop(); speak(P("Thử đặt ", { g: o.g }, " lên cân.").say); return; }
    if (this.mode === "exam") {
      if (this.exam.multi) { this.chosen.has(i) ? this.chosen.delete(i) : this.chosen.add(i); }
      else { this.chosen = new Set([i]); }
      this.optEls.forEach((b, j) => b.classList.toggle("chosen", this.chosen.has(j)));
      this.act("choose", { o: i, v: [...this.chosen].sort() });
      sfx.tap(); this.speakOption(o, i);
      if (this.opt.onChange) this.opt.onChange([...this.chosen]);
      return;
    }
    if (q.kind === "which") return this.act("ans", { v: i, ok: i === this.p.ans }), this.chosen = new Set([i]), this.optEls.forEach((b, j) => b.classList.toggle("chosen", j === i)), i === this.p.ans ? this.success() : this.wrong();
    this.chosen.has(i) ? this.chosen.delete(i) : this.chosen.add(i);
    this.act("toggle", { o: i, on: this.chosen.has(i) });
    this.optEls[i].classList.toggle("chosen", this.chosen.has(i));
    sfx.tap();
    this.speakOption(o, i);
  }
  speakOption(o, i) {
    let t;
    if (o.g) t = P({ g: o.g });
    else if (o.stmt) t = P({ g: o.stmt.L }, " ", { rel: o.stmt.rel }, " ", { g: o.stmt.R });
    else if (o.n != null) t = o.unit ? P({ n: o.n }, " ", { k: o.unit }) : P({ n: o.n });
    else if (o.seq) t = P(o.seq.map((k) => nameOf(k)).join(", rồi "));
    else t = P("Cân " + LETTERS[i]);
    speak((this.mode !== "play" ? LETTERS[i] + ". " : "") + t.say);
  }
  toggleThu() {
    this.thu = !this.thu;
    this.act("tool", { tool: "try", on: this.thu });
    this.thuChip.classList.toggle("on", this.thu);
    if (!this.thu) { this.trial = null; this.renderScale(this.Qi); }
    speak(this.thu ? "Chạm vào một nhóm để đặt lên cân thử." : "Thôi thử. Chạm vào nhóm để chọn.");
  }
  async submitChoice() {
    if (this.busy || this.done) return;
    if (this.thu) this.toggleThu();
    const a = [...this.chosen].sort();
    if (!a.length) { this.act("ans", { v: [], ok: false, empty: true }); speak("Con chọn ít nhất một đáp án nhé."); return; }
    this.act("ans", { v: a, ok: grade(this.p, a) });
    if (grade(this.p, a)) return this.success();
    return this.wrong();
  }
  addToRight(k) {
    if (this.done || this.busy) return;
    if (this.right.length >= this.q.maxRight) { this.act("add", { k, full: true }); speak("Đĩa đầy rồi."); return; }
    this.right.push(k); sfx.drop();
    this.act("add", { k });
    this.renderDrag(this.right.length - 1);
    this.checkDrag();
  }
  checkDrag() {
    const w = this.p.w, eq = weightOf(this.right, w) === weightOf(this.q.left, w);
    clearTimeout(this.dragT);
    if (eq) { sfx.ting(); this.dragT = setTimeout(() => { if (weightOf(this.right, w) === weightOf(this.q.left, w)) { this.act("ans", { v: this.right.slice(), ok: true }, true); this.success(); } }, 900); }
  }
  placeAnimal(k, slot = -1) {
    if (this.done || this.busy) return;
    const cur = this.slots.indexOf(k);
    if (cur >= 0) this.slots[cur] = null;
    if (slot < 0 || this.slots[slot]) slot = this.slots.indexOf(null);
    if (slot < 0) return;
    this.slots[slot] = k; sfx.drop();
    this.act("place", { k, slot });
    speak(P({ k }).say);
    this.renderPodium();
    if (this.slots.every(Boolean)) setTimeout(() => this.checkOrder(), 450);
  }
  unplace(s) { if (this.done || this.busy || !this.slots[s]) return; this.act("unplace", { k: this.slots[s], slot: s }); this.slots[s] = null; sfx.pop(); this.renderPodium(); }
  renderPodium(pulse = -1) {
    this.root.querySelectorAll(".slot").forEach((el, i) => {
      const spot = el.querySelector(".spot"); spot.textContent = "";
      if (this.slots[i]) { const t = tokenEl(this.slots[i]); if (i === pulse) t.classList.add("pop-in"); spot.appendChild(t); }
    });
    this.root.querySelectorAll(".pool-item").forEach((b) => b.classList.toggle("used", this.slots.includes(b.dataset.k)));
  }
  async checkOrder() {
    if (this.done || !this.slots.every(Boolean)) return;
    this.act("ans", { v: this.slots.slice(), ok: grade(this.p, this.slots) });
    if (grade(this.p, this.slots)) return this.success();
    await this.wrong();
  }

  /* ---------------- success, mistakes, hints ---------------- */
  success() {
    this.done = true;
    this.root.classList.add("solved");
    sfx.win();
    confetti(70);
    speak(pickOne(PRAISE));
    if (this.opt.onSolved) setTimeout(() => !this.dead && this.opt.onSolved({ firstTry: this.wrongs === 0 && !this.demoed, wrongs: this.wrongs, hints: this.hintsUsed + (this.demoed ? 1 : 0) }), 1500);
  }
  async wrong() {
    this.wrongs++;
    this.hint = Math.max(this.hint + 1, this.wrongs);
    if (this.opt.onWrong) this.opt.onWrong(this.wrongs);
    this.act("hint", { rung: Math.min(3, this.hint), via: "auto" }, true);
    return this.rung(Math.min(3, this.hint));
  }
  async askHint() {
    if (this.busy || this.done) return;
    this.hintsUsed++;
    this.hint = Math.max(this.hint, 1) + 1;
    this.act("hint", { rung: Math.min(3, this.hint), via: "button" });
    return this.rung(Math.min(3, this.hint));
  }
  async rung(n) {
    if (n <= 1) {
      sfx.retry();
      const m = this.$(".main").firstElementChild || this.$(".answer");
      if (m) { m.classList.remove("shake"); void m.offsetWidth; m.classList.add("shake"); }
      if (this.q.kind === "pick" || this.q.kind === "stmt" || this.q.kind === "order") this.resetChoices();
      await speak(pickOne(RETRY));
      return;
    }
    if (n === 2) { sfx.star(); return this.showHint(); }
    return this.demo({ reset: true });
  }
  resetChoices() {
    this.chosen.clear();
    (this.optEls || []).forEach((b) => b.classList.remove("chosen"));
    if (this.q.kind === "order") { this.slots.fill(null); this.renderPodium(); }
  }
  clearGlow() { this.root.querySelectorAll(".glow").forEach((e) => e.classList.remove("glow")); if (this.mobile) ["L1", "R1", "R"].forEach((x) => this.mobile.hl(x, false)); }
  glowScale(i) { const c = this.root.querySelector(`.gcard[data-i="${i}"]`); if (c) c.classList.add("glow"); }
  /** The first solution step that can still be applied to the board as it is now. */
  nextStep() {
    const st = this.st.map(clone);
    for (const s of this.p.steps) {
      if (s.op === "sub") { const r = applySub(st[s.from], st[s.to][s.side], s.kind); if (!r.err) return s; }
      else if (s.op === "cancel") { const r = applyCancel(st[s.scale], s.a); if (!r.err) return s; }
    }
    return null;
  }
  async showHint() {
    this.clearGlow();
    const q = this.q, p = this.p;
    let say;
    if (q.kind === "num" && p.mobile) {
      const c = p.steps.find((s) => s.op === "calc");
      this.mobile.hl(c.part); this.glowScale(0);
      say = P("Gợi ý: ", c.say);
    } else if (q.kind === "num") {
      const s = this.nextStep();
      if (s && s.op === "sub") {
        this.glowScale(s.from);
        this.scales[s.to].tokenEls(s.side).forEach((e) => e.dataset.k === s.kind && e.classList.add("glow"));
        say = P("Con kéo cân số ", { n: s.from + 1 }, " thả vào ", { k: s.kind }, " xem nào.");
      } else if (s && s.op === "cancel") {
        const sc = this.scales[s.scale];
        ["L", "R"].forEach((sd) => { const e = sc.tokenEls(sd).find((x) => x.dataset.k === s.a); if (e) e.classList.add("glow"); });
        say = s.a === "#" ? P("Con chạm vào hai số ở hai bên để bớt đi.") : P("Con chạm vào ", { k: s.a }, " ở hai bên để bỏ đi.");
      } else {
        this.scales[this.Qi].tokenEls("L").forEach((e) => e.classList.add("glow"));
        say = q.unit ? P("Con đếm xem bên trái có mấy ", { k: q.unit }, " nhé.") : P("Bên trái còn một số. Đó là đáp án đấy.");
      }
    } else if (q.kind === "pick") {
      this.glowScale(0); this.glowScale(1);
      if (this.thuChip) this.thuChip.classList.add("glow");
      say = P(p.steps[0].say, " ", p.steps[2].say, " Con có thể bấm Thử rồi chạm vào một nhóm để đặt lên cân.");
    } else if (q.kind === "side") {
      this.scales[0].plates[p.ans].classList.add("glow");
      say = P("Đĩa nào thấp hơn thì nặng hơn.");
    } else if (q.kind === "which") {
      this.root.classList.add("guides");
      say = P("Nhìn cái cân có hai đĩa ngang nhau, không nghiêng bên nào.");
    } else if (q.kind === "drag") {
      say = P("Cân nghiêng về bên nào thì bên đó nặng hơn. Thêm hoặc bớt cho đến khi cân nằm ngang.");
    } else if (q.kind === "order") {
      p.scales.forEach((s, i) => { if (s.L.includes(p.ans[0]) || s.R.includes(p.ans[0])) this.glowScale(i); });
      say = P("Con vật nào luôn ở đĩa thấp hơn? Đó là con nặng nhất.");
    } else if (q.kind === "stmt") {
      const i = q.options.findIndex((_, j) => p.ans.includes(j) !== this.chosen.has(j));
      const k = i < 0 ? 0 : i, o = q.options[k];
      this.optEls[k].classList.add("glow");
      p.scales.forEach((_, j) => this.glowScale(j));
      say = P("Con xem lại câu này: ", { g: o.L }, " ", { rel: o.rel }, " ", { g: o.R }, ". Có phải luôn luôn đúng không?");
    }
    this.caption(say.text);
    await speak(say.say);
  }

  /* ---------------- animated worked solution ---------------- */
  async demo({ reset = true } = {}) {
    if (this.busy) return;
    this.busy = true; this.demoed = this.play;
    if (this.play) this.act("demo", {}, true); else this.act("solution", {});
    this.root.classList.add("demo");
    this.clearGlow(); this.resetChoices(); this.trial = null; this.thu = false;
    if (this.thuChip) this.thuChip.classList.remove("on");
    this.st = this.initialState(); this.right = this.q.right ? this.q.right.slice() : [];
    this.renderAll();
    await wait(400);
    if (this.play) { this.caption("Xem mẫu nhé!"); await speak("Xem mẫu nhé!"); }
    for (const s of this.p.steps) { if (this.dead) return; await this.doStep(s); }
    await wait(1200);
    if (this.dead) return;
    this.clearGlow();
    if (reset && this.play) {
      this.st = this.initialState(); this.trial = null; this.right = this.q.right ? this.q.right.slice() : [];
      this.resetChoices(); this.root.classList.remove("guides");
      this.optEls && this.optEls.forEach((b) => b.classList.remove("ok", "no"));
      this.root.querySelectorAll(".counter").forEach((e) => e.remove());
      this.renderAll();
      this.caption(AGAIN); await speak(AGAIN);
    }
    this.root.classList.remove("demo");
    this.busy = false;
  }
  async flyCard(from, toEl) {
    const card = this.root.querySelector(`.gcard[data-i="${from}"]`);
    if (!card || !toEl) return;
    const a = card.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const g = document.createElement("div");
    g.className = "ghost gcard-ghost fly";
    const c = card.cloneNode(true); c.style.width = a.width + "px"; g.appendChild(c);
    g.style.left = a.left + a.width / 2 + "px"; g.style.top = a.top + a.height / 2 + "px";
    document.body.appendChild(g);
    await wait(30);
    g.style.left = b.left + b.width / 2 + "px"; g.style.top = b.top + b.height / 2 + "px";
    await wait(750);
    g.remove();
  }
  async doStep(s) {
    const q = this.q;
    this.clearGlow();
    if (s.op === "say") {
      if (s.hl) {
        if (s.hl.scale != null) this.glowScale(s.hl.scale);
        if (s.hl.pan) this.scales[0].plates[s.hl.pan].classList.add("glow");
        if (s.hl.option != null && this.optEls) this.optEls[s.hl.option].classList.add("glow");
      }
      this.caption(s.text); await speak(s.say); await wait(250);
    } else if (s.op === "sub") {
      const target = this.scales[s.to].tokenEls(s.side).find((e) => e.dataset.k === s.kind);
      if (target) target.classList.add("glow");
      this.glowScale(s.from);
      await this.flyCard(s.from, target);
      const say = await this.doSub(s.from, s.to, s.side, s.kind, true);
      if (say) { this.caption(say.text); await speak(say.say); }
      await wait(250);
    } else if (s.op === "cancel") {
      const st = this.st[s.scale], sc = this.scales[s.scale];
      const iL = s.a === "#" ? st.L.findIndex(isNum) : st.L.indexOf(s.a), iR = s.a === "#" ? st.R.findIndex(isNum) : st.R.indexOf(s.a);
      const eL = sc.tokenEls("L")[iL], eR = sc.tokenEls("R")[iR];
      [eL, eR].forEach((e) => e && e.classList.add("sel"));
      await wait(550);
      const say = await this.doCancel(s.scale, s.a, iL, iR, true);
      this.caption(say.text); await speak(say.say); await wait(150);
    } else if (s.op === "calc") {
      if (this.mobile) this.mobile.hl(s.part);
      this.caption(s.text); await speak(s.say); await wait(250);
    } else if (s.op === "mark") {
      const el = this.optEls && this.optEls[s.opt];
      if (el) {
        el.classList.add(s.ok ? "ok" : "no", "glow");
        if (s.counter) {
          const c = document.createElement("span"); c.className = "counter";
          c.innerHTML = Object.entries(s.counter).filter(([k]) => [...q.options[s.opt].L, ...q.options[s.opt].R].includes(k)).map(([k, v]) => `<span>${tokenHTML(k)}=${v}</span>`).join(" ");
          el.appendChild(c);
        }
      }
      sfx[s.ok ? "star" : "tap"]();
      this.caption(s.text); await speak(s.say); await wait(250);
    } else if (s.op === "place") {
      if (this.play) { for (let i = 0; i < s.order.length; i++) { this.slots[i] = s.order[i]; this.renderPodium(i); sfx.drop(); await wait(450); } }
    } else if (s.op === "fill") {
      for (const k of s.tokens) { this.right.push(k); this.renderDrag(this.right.length - 1); sfx.drop(); await wait(450); }
      sfx.ting();
    } else if (s.op === "answer") {
      if (q.kind === "num") {
        this.trial = q.unit ? Array(s.value).fill(q.unit) : [s.value];
        this.renderScale(this.Qi); await wait(800); sfx.ting();
        const t = q.unit ? P("Vậy ", { g: q.left }, " nặng bằng ", { n: s.value }, " ", { k: q.unit }, ".") : P("Đáp án là ", { n: s.value }, ".");
        this.caption(t.text); await speak(t.say);
      } else if (q.kind === "side") this.scales[0].plates[s.value].classList.add("glow");
      else if (q.kind === "which" && this.optEls) { this.optEls[s.value].classList.add("ok", "glow"); sfx.ting(); }
      if (this.exam && this.optEls) this.exam.correct.forEach((i) => this.optEls[i].classList.add("ok"));
      await wait(500);
    }
  }
  showReviewMarks() {
    const ch = this.chosen;
    this.optEls.forEach((b, i) => {
      b.classList.toggle("chosen", ch.has(i));
      if (this.exam.correct.includes(i)) b.classList.add("ok");
      else if (ch.has(i)) b.classList.add("no");
    });
  }
  destroy() { this.dead = true; stopSpeech(); clearTimeout(this.dragT); this.scales.forEach((s) => s && s.destroy()); if (this.dragScale) this.dragScale.destroy(); document.querySelectorAll(".ghost").forEach((g) => g.remove()); }
}
