// Balance-scale and hanging-mobile widgets: HTML pans on a rotating beam, spring physics, item tokens.
import { EMOJI, SHAPES, isNum } from "./logic.js";

const SHAPE_PATH = {
  heart: '<path d="M50 88 C20 68 6 50 10 32 C14 14 36 9 50 27 C64 9 86 14 90 32 C94 50 80 68 50 88 Z"/>',
  star: '<polygon points="' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 19 : 45; return (50 + r * Math.cos(a)).toFixed(1) + "," + (54 + r * Math.sin(a)).toFixed(1); }).join(" ") + '"/>',
  triangle: '<polygon points="50,10 92,86 8,86"/>',
  square: '<rect x="14" y="14" width="72" height="72" rx="8"/>',
  circle: '<circle cx="50" cy="50" r="40"/>',
  pentagon: '<polygon points="' + Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return (50 + 43 * Math.cos(a)).toFixed(1) + "," + (54 + 43 * Math.sin(a)).toFixed(1); }).join(" ") + '"/>',
};
export function shapeSVG(k) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${SHAPES[k]}" stroke="#2B2B2B" stroke-width="6" stroke-linejoin="round">${SHAPE_PATH[k]}</g></svg>`;
}
/** One item token: emoji, SVG shape, number weight block, or the "?" slot. */
export function tokenEl(t, unit) {
  const el = document.createElement("span");
  el.className = "tok";
  if (t === "?") { el.classList.add("qm"); el.innerHTML = "<b>?</b>" + (unit ? `<i>${unit === "#" ? "" : tokenHTML(unit)}</i>` : ""); el.dataset.k = "?"; return el; }
  el.innerHTML = tokenHTML(t);
  if (isNum(t)) { el.classList.add("num"); el.dataset.k = "#"; el.dataset.n = t; }
  else { el.classList.add(SHAPES[t] ? "shape" : "emoji"); el.dataset.k = t; }
  return el;
}
export function tokenHTML(t) {
  if (isNum(t)) return `<b>${t}</b>`;
  if (SHAPES[t]) return shapeSVG(t);
  return `<span class="em">${EMOJI[t] || "?"}</span>`;
}
/** A row of tokens (for option cards and statements). */
export function groupEl(tokens, size) {
  const g = document.createElement("span");
  g.className = "grp";
  if (size) g.style.setProperty("--ts", size + "px");
  for (const t of tokens) g.appendChild(tokenEl(t));
  return g;
}

/* ---------------- spring physics loop ---------------- */
const live = new Set();
let running = false, last = 0;
function loop(ts) {
  const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016);
  last = ts;
  for (const s of live) if (s.step(dt)) live.delete(s);
  if (live.size) requestAnimationFrame(loop); else { running = false; last = 0; }
}
function wake(s) { live.add(s); if (!running) { running = true; requestAnimationFrame(loop); } }

const RAD = Math.PI / 180;
export class Scale {
  constructor({ size = "big", index = -1 } = {}) {
    this.size = size;
    this.a = 0; this.v = 0; this.t = 0;
    this.L = []; this.R = []; this.extraR = []; this.unit = null;
    const el = this.el = document.createElement("div");
    el.className = "scale s-" + size;
    if (index >= 0) el.dataset.i = index;
    el.innerHTML = `<svg class="stand" aria-hidden="true"></svg><div class="beam"><i></i></div>
      <div class="plate L"><div class="box"></div><div class="dish"></div><div class="post"></div></div>
      <div class="plate R"><div class="box"></div><div class="dish"></div><div class="post"></div></div>`;
    this.beam = el.querySelector(".beam");
    this.plates = { L: el.querySelector(".plate.L"), R: el.querySelector(".plate.R") };
    this.boxes = { L: this.plates.L.firstElementChild, R: this.plates.R.firstElementChild };
    this.W = 0;
    if (typeof ResizeObserver !== "undefined") { this.ro = new ResizeObserver(() => this.layout()); this.ro.observe(el); }
  }
  /** Set pan contents. extraR = tokens shown after R (the answer being tried, or ["?"]). */
  set(L, R, { extraR = [], unit = null, popL = [], popR = [] } = {}) {
    this.L = L.slice(); this.R = R.slice(); this.extraR = extraR.slice(); this.unit = unit;
    this.renderPan("L", this.L, [], popL);
    this.renderPan("R", this.R, this.extraR, popR);
  }
  renderPan(side, toks, extra, pop) {
    const box = this.boxes[side];
    box.textContent = "";
    toks.forEach((t, i) => { const e = tokenEl(t); e.dataset.i = i; e.dataset.side = side; if (pop.includes(i)) e.classList.add("pop-in"); box.appendChild(e); });
    extra.forEach((t) => { const e = tokenEl(t, this.unit); e.classList.add("extra"); e.dataset.side = side; if (t !== "?") e.classList.add("pop-in"); box.appendChild(e); });
    this.fit();
  }
  /** Same item size on both pans (the smaller fit), so equal items always look equal. */
  fit() {
    const W = this.W; if (!W) return;
    const bw = W * 0.38 - 6, bh = W * 0.23 - 4, gap = Math.max(2, W * 0.008);
    const cap = this.size === "big" ? 68 : this.size === "mid" ? 56 : 46;
    let size = cap;
    for (const side of ["L", "R"]) {
      const n = this.boxes[side].children.length || 1;
      let best = 0;
      for (let cols = 1; cols <= n; cols++) best = Math.max(best, Math.min(bw / cols - gap, bh / Math.ceil(n / cols) - gap));
      size = Math.min(size, best);
    }
    for (const side of ["L", "R"]) { const box = this.boxes[side]; box.style.setProperty("--ts", Math.floor(size) + "px"); box.style.gap = gap + "px"; }
  }
  layout() {
    const W = this.el.clientWidth;
    if (!W || W === this.W) return;
    this.W = W;
    const g = this.g = { pw: 0.38 * W, ph: 0.23 * W, dish: 0.05 * W, post: 0.085 * W, Lb: 0.31 * W, cx: W / 2 };
    g.py = g.ph + g.dish + g.post + g.Lb * Math.sin(21 * RAD) + 0.015 * W;
    g.H = g.py + 0.17 * W;
    this.el.style.height = g.H + "px";
    for (const s of ["L", "R"]) {
      const p = this.plates[s];
      p.style.width = g.pw + "px"; p.style.height = g.ph + g.dish + g.post + "px";
      p.children[0].style.height = g.ph + "px";
      p.children[1].style.height = g.dish + "px";
      p.children[2].style.height = g.post + "px";
    }
    const bw = 2 * g.Lb + 0.05 * W, bh = Math.max(8, 0.03 * W);
    Object.assign(this.beam.style, { width: bw + "px", height: bh + "px", left: g.cx - bw / 2 + "px", top: g.py - bh / 2 + "px" });
    const svg = this.el.querySelector(".stand");
    const pole = 0.035 * W, baseW = 0.34 * W, baseH = 0.045 * W, top = g.py, bot = g.py + 0.12 * W;
    svg.setAttribute("viewBox", `0 0 ${W} ${g.H}`);
    svg.innerHTML = `<g stroke="#2B2B2B" stroke-width="${Math.max(2, W * 0.007)}" stroke-linejoin="round">
      <rect x="${g.cx - pole / 2}" y="${top}" width="${pole}" height="${bot - top}" fill="#8D6E63"/>
      <polygon points="${g.cx},${top - 0.01 * W} ${g.cx - 0.055 * W},${top + 0.07 * W} ${g.cx + 0.055 * W},${top + 0.07 * W}" fill="#6D4C41"/>
      <rect x="${g.cx - baseW / 2}" y="${bot}" width="${baseW}" height="${baseH}" rx="${baseH / 2}" fill="#8D6E63"/></g>`;
    this.fit();
    this.place();
  }
  place() {
    const g = this.g; if (!g) return;
    const th = this.a * RAD, c = Math.cos(th), s = Math.sin(th);
    this.beam.style.transform = `rotate(${this.a}deg)`;
    const hgt = g.ph + g.dish + g.post;
    const xL = g.cx - g.Lb * c, yL = g.py - g.Lb * s, xR = g.cx + g.Lb * c, yR = g.py + g.Lb * s;
    this.plates.L.style.transform = `translate(${xL - g.pw / 2}px, ${yL - hgt}px)`;
    this.plates.R.style.transform = `translate(${xR - g.pw / 2}px, ${yR - hgt}px)`;
  }
  /** Spring towards a target angle (degrees, + = right pan down). */
  setAngle(t, immediate = false) {
    this.t = t;
    if (immediate) { this.a = t; this.v = 0; this.place(); return; }
    wake(this);
  }
  step(dt) {
    const k = 60, c = 7.5;
    for (let i = 0; i < 2; i++) { const h = dt / 2; const acc = -k * (this.a - this.t) - c * this.v; this.v += acc * h; this.a += this.v * h; }
    const settled = Math.abs(this.a - this.t) < 0.03 && Math.abs(this.v) < 0.05;
    if (settled) { this.a = this.t; this.v = 0; }
    this.place();
    return settled;
  }
  /** Which pan / token is under a screen point (nearest token in that pan, so small items are easy to hit). */
  hit(x, y) {
    const r = this.el.getBoundingClientRect();
    if (x < r.left - 10 || x > r.right + 10 || y < r.top - 10 || y > r.bottom + 10) return null;
    let side = null;
    for (const s of ["L", "R"]) { const pr = this.plates[s].getBoundingClientRect(); if (x >= pr.left - 14 && x <= pr.right + 14 && y >= pr.top - 14 && y <= pr.bottom + 14) side = s; }
    if (!side) side = x < r.left + r.width / 2 ? "L" : "R";
    let best = null, bd = Infinity;
    for (const e of this.boxes[side].children) {
      const er = e.getBoundingClientRect();
      const d = Math.hypot(x - (er.left + er.width / 2), y - (er.top + er.height / 2));
      if (d < bd) { bd = d; best = e; }
    }
    const reach = this.W * 0.3;
    if (!best || bd > reach) return { side, el: null, i: -1 };
    return { side, el: best, i: best.classList.contains("extra") ? -1 : +best.dataset.i, k: best.dataset.k };
  }
  tokenEls(side) { return [...this.boxes[side].children].filter((e) => !e.classList.contains("extra")); }
  destroy() { live.delete(this); if (this.ro) this.ro.disconnect(); }
}

/** Equal-arm hanging mobile: top bar holds a small bar (L1 | R1) on the left and group R on the right. */
export class Mobile {
  constructor({ L1, R1, R }) {
    const el = this.el = document.createElement("div");
    el.className = "mobile";
    el.innerHTML = `<svg viewBox="0 0 320 185" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><g stroke="#2B2B2B" stroke-linecap="round">
      <line x1="160" y1="0" x2="160" y2="20" stroke-width="3"/>
      <line x1="80" y1="20" x2="80" y2="80" stroke-width="2.5"/><line x1="240" y1="20" x2="240" y2="108" stroke-width="2.5"/>
      <line x1="40" y1="80" x2="40" y2="108" stroke-width="2.5"/><line x1="120" y1="80" x2="120" y2="108" stroke-width="2.5"/>
      <line class="bar top" x1="44" y1="20" x2="276" y2="20" stroke="#6D4C41" stroke-width="9"/>
      <line class="bar sub" x1="26" y1="80" x2="134" y2="80" stroke="#6D4C41" stroke-width="8"/>
      <circle cx="160" cy="20" r="6" fill="#FFD54F" stroke-width="2.5"/><circle cx="80" cy="80" r="5" fill="#FFD54F" stroke-width="2.5"/></g></svg>`;
    const put = (name, toks, cx) => {
      const g = document.createElement("div");
      g.className = "mgrp m-" + name;
      g.style.left = (cx / 320) * 100 + "%";
      for (const t of toks) g.appendChild(tokenEl(t));
      el.appendChild(g);
      return g;
    };
    this.parts = { L1: put("L1", L1, 40), R1: put("R1", R1, 120), R: put("R", R, 240) };
    this.parts.sub = el;
  }
  hl(part, on = true) { const p = part === "sub" ? [this.parts.L1, this.parts.R1] : [this.parts[part]]; p.forEach((e) => e && e.classList.toggle("glow", on)); }
}
