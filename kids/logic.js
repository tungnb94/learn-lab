// Pure logic for the balance-scale game (no DOM; Node can import it).
// Every problem gets hidden positive integer weights, scales built from them, a question, a structured
// step-by-step solution, and is VERIFIED by enumerating every weight assignment (1..BOUND) consistent with
// what the child is shown: correct options hold in all of them, distractors fail in at least one, numeric
// answers are unique.
import { P, NAMES, REL, SIDE } from "./voice.js";

export const BOUND = 20;

/* ---------------- items ---------------- */
export const EMOJI = {
  apple: "🍎", pear: "🍐", orange: "🍊", banana: "🍌", grapes: "🍇", strawberry: "🍓", pineapple: "🍍", watermelon: "🍉",
  carrot: "🥕", peach: "🍑", cat: "🐱", dog: "🐶", rabbit: "🐰", chicken: "🐔", duck: "🦆", monkey: "🐵", frog: "🐸",
  turtle: "🐢", pig: "🐷", bee: "🐝", bird: "🐦", fish: "🐟", mouse: "🐭", bear: "🐻", fox: "🦊", owl: "🦉", panda: "🐼",
  penguin: "🐧", ball: "⚽", gift: "🎁", teddy: "🧸", car: "🚗", book: "📘", bell: "🔔", drum: "🥁",
};
export const SHAPES = { heart: "#EF5350", star: "#FF9800", triangle: "#42A5F5", square: "#66BB6A", circle: "#AB47BC", pentagon: "#26C6DA" };
export const POOLS = {
  fruit: ["apple", "pear", "orange", "banana", "grapes", "strawberry", "pineapple", "watermelon", "carrot", "peach"],
  toy: ["ball", "gift", "teddy", "car", "book", "bell", "drum"],
  animal: ["cat", "dog", "rabbit", "chicken", "duck", "monkey", "frog", "turtle", "pig", "bee", "bird", "fish", "fox", "owl", "panda", "penguin"],
  shape: Object.keys(SHAPES),
};
export const nameOf = (k) => NAMES[k] || k;

/* ---------------- worlds and levels ---------------- */
export const WORLDS = [
  { id: 1, name: "Làm quen", icon: "🌱", color: "#66BB6A", levels: [
    { id: "heavier", title: "Bên nào nặng hơn?", icon: "🍉" },
    { id: "balanced", title: "Cân nào thăng bằng?", icon: "⚖️" },
    { id: "drag", title: "Kéo cho cân thăng bằng", icon: "✋" },
    { id: "howmany", title: "Cần thêm mấy?", icon: "➕" }] },
  { id: 2, name: "Thử thách cân bằng", icon: "⭐", color: "#42A5F5", levels: [
    { id: "transitive", title: "Bằng nhau bắc cầu", icon: "🔗" },
    { id: "sub1", title: "Đổi 1 bước", icon: "🔁" },
    { id: "sub2", title: "Đổi 2 bước", icon: "⛓️" },
    { id: "cancel", title: "Bỏ phần giống nhau", icon: "✂️" }] },
  { id: 3, name: "Đại chiến trọng lượng", icon: "🐘", color: "#FF7043", levels: [
    { id: "order", title: "Nặng nhất, nhẹ nhất", icon: "🏆" },
    { id: "num10", title: "Cân có số (đến 10)", icon: "🔟" },
    { id: "num20", title: "Cân có số (đến 20)", icon: "🎯" },
    { id: "multisub", title: "Dùng nhiều cân", icon: "🧩" },
    { id: "mobile", title: "Đồ chơi treo", icon: "🎐", optional: true }] },
  { id: 4, name: "Mật mã cán cân", icon: "🔐", color: "#AB47BC", levels: [
    { id: "always1", title: "Luôn đúng: 1 cân", icon: "🔍" },
    { id: "always2", title: "Luôn đúng: 2 cân", icon: "🔎" },
    { id: "always3", title: "Luôn đúng: có số", icon: "🗝️" }] },
];
export const TYPES = WORLDS.flatMap((w) => w.levels.map((l) => l.id));
export const LEVEL = Object.fromEntries(WORLDS.flatMap((w) => w.levels.map((l) => [l.id, { ...l, world: w.id }])));

/* ---------------- small utils ---------------- */
export function rngFrom(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export function shuffle(r, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const pickN = (r, arr, n) => shuffle(r, arr).slice(0, n);
const rep = (k, n) => Array(Math.max(0, n)).fill(k);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const uniq = (a) => [...new Set(a)];
const key = (g) => g.map(String).sort().join(",");
export const isNum = (t) => typeof t === "number";

/* ---------------- pans and scales ---------------- */
export function weightOf(pan, w) { let s = 0; for (const t of pan) s += isNum(t) ? t : w[t]; return s; }
export function relOf(L, R, w) { const a = weightOf(L, w), b = weightOf(R, w); return a === b ? "=" : a > b ? ">" : "<"; }
export function mkScale(L, R, w) { return { L: L.slice(), R: R.slice(), rel: relOf(L, R, w) }; }
export const flipRel = (r) => (r === ">" ? "<" : r === "<" ? ">" : "=");
export function countMap(pan) { const m = {}; for (const t of pan) { if (isNum(t)) m["#"] = (m["#"] || 0) + t; else m[t] = (m[t] || 0) + 1; } return m; }
const kindsIn = (...pans) => uniq(pans.flat().filter((t) => !isNum(t)));

/** Tilt of a beam in degrees: positive = right pan down. 0 when equal, sign follows the heavier side, clamped. */
export const TILT_MIN = 7, TILT_MAX = 20;
export function tiltAngle(wL, wR) {
  const d = wR - wL;
  if (!d) return 0;
  const tot = Math.max(1, Math.abs(wL) + Math.abs(wR));
  return Math.sign(d) * Math.min(TILT_MAX, TILT_MIN + (TILT_MAX - TILT_MIN) * 2 * Math.abs(d) / tot);
}

/** A balanced scale divided by the gcd of all its counts, e.g. 2★ = 4♥ -> {★:1} = {♥:2}. Null if both sides share an item. */
export function reduceScale(s) {
  const a = countMap(s.L), b = countMap(s.R);
  for (const k in a) if (k !== "#" && b[k]) return null;
  let g = 0;
  for (const v of [...Object.values(a), ...Object.values(b)]) g = gcd(g, v);
  if (!g) return null;
  for (const m of [a, b]) for (const k in m) m[k] /= g;
  return [a, b];
}
/** Đổi: use a balanced sample scale to replace, in `pan`, every copy of the sample side that contains `kind`. */
export function applySub(sample, pan, kind) {
  if (!sample.L.length || !sample.R.length) return { err: "empty" };
  if (sample.rel && sample.rel !== "=") return { err: "tilt" };
  if (isNum(kind)) return { err: "num" };
  const red = reduceScale(sample);
  if (!red) return { err: "overlap" };
  let from, to;
  if (red[0][kind]) [from, to] = red; else if (red[1][kind]) [to, from] = red; else return { err: "nokind" };
  if (from["#"]) return { err: "num" };
  const pc = countMap(pan);
  let t = Infinity;
  for (const k in from) t = Math.min(t, Math.floor((pc[k] || 0) / from[k]));
  if (!t) return { err: "few" };
  const need = {}; for (const k in from) need[k] = from[k] * t;
  const out = [], removed = [];
  let at = -1;
  pan.forEach((tok, i) => {
    if (!isNum(tok) && need[tok] > 0) { need[tok]--; removed.push(i); if (at < 0) at = out.length; } else out.push(tok);
  });
  const add = [];
  for (const k in to) if (k !== "#") add.push(...rep(k, to[k] * t));
  if (to["#"]) add.push(to["#"] * t);
  out.splice(at, 0, ...add);
  return { pan: out, t, from, to, at, n: add.length, removed };
}
/** Bỏ cặp: remove one `a` from each side; a = "#" subtracts the smaller number total from both sides. */
export function applyCancel(s, a) {
  if (a === "#") {
    const sl = s.L.filter(isNum).reduce((x, y) => x + y, 0), sr = s.R.filter(isNum).reduce((x, y) => x + y, 0);
    if (!sl || !sr) return { err: "nonum" };
    const m = Math.min(sl, sr);
    const fix = (pan, sum) => { const out = []; let put = false; for (const t of pan) { if (!isNum(t)) out.push(t); else if (!put) { put = true; if (sum - m) out.push(sum - m); } } return out; };
    return { L: fix(s.L, sl), R: fix(s.R, sr), m };
  }
  const iL = s.L.indexOf(a), iR = s.R.indexOf(a);
  if (iL < 0 || iR < 0) return { err: "nopair" };
  return { L: s.L.filter((_, i) => i !== iL), R: s.R.filter((_, i) => i !== iR), iL, iR };
}

/* ---------------- enumeration of consistent weights ---------------- */
function compile(c, idx) {
  const co = {}; let k0 = 0, max = -1;
  const ix = (t) => { const i = idx[t]; if (i === undefined) throw new Error("unknown kind " + t); return i; };
  for (const t of c.L) { if (isNum(t)) k0 += t; else co[ix(t)] = (co[ix(t)] || 0) + 1; }
  for (const t of c.R) { if (isNum(t)) k0 -= t; else co[ix(t)] = (co[ix(t)] || 0) - 1; }
  const terms = [];
  for (const i in co) if (co[i]) { terms.push([+i, co[i]]); max = Math.max(max, +i); }
  return { terms, k0, rel: c.rel, max };
}
const satC = (c, w) => { let v = c.k0; for (const [i, a] of c.terms) v += a * w[i]; return c.rel === "=" ? v === 0 : c.rel === ">" ? v > 0 : v < 0; };
/** All weight vectors in 1..B for `kinds` that satisfy every constraint {L, R, rel}. */
export function enumerate(kinds, constraints, B = BOUND, cap = 400000) {
  const idx = {}; kinds.forEach((k, i) => (idx[k] = i));
  for (const c of constraints) for (const t of [...c.L, ...c.R]) if (!isNum(t) && !(t in idx)) throw new Error("kind not enumerated: " + t);
  const comp = constraints.map((c) => compile(c, idx));
  const at = kinds.map(() => []), now = [];
  for (const c of comp) (c.max < 0 ? now : at[c.max]).push(c);
  const sols = [], w = new Array(kinds.length).fill(0);
  let truncated = false;
  if (now.every((c) => satC(c, w))) {
    const rec = (i) => {
      if (truncated) return;
      if (i === kinds.length) { if (sols.length >= cap) { truncated = true; return; } sols.push(w.slice()); return; }
      for (let v = 1; v <= B; v++) { w[i] = v; if (at[i].every((c) => satC(c, w))) rec(i + 1); }
    };
    rec(0);
  }
  return { kinds, idx, sols, truncated };
}
const solObj = (E, s) => Object.fromEntries(E.kinds.map((k, i) => [k, s[i]]));
/** Status of a statement over all consistent assignments: always / never / sometimes, with a small counterexample. */
export function statusOf(stmt, E) {
  const c = compile(stmt, E.idx);
  let yes = 0, no = 0, counter = null, best = Infinity;
  for (const s of E.sols) {
    if (satC(c, s)) yes++;
    else { no++; const m = Math.max(...s) * 100 + s.reduce((a, b) => a + b, 0); if (m < best) { best = m; counter = s; } }
  }
  return { status: !no ? "always" : !yes ? "never" : "sometimes", counter: counter && solObj(E, counter), yes, no };
}
/** (w(left) - w(rightBase)) / w(unit) if it is the same positive integer for every assignment, else null. */
export function numValue(q, E) {
  let val = null;
  const iu = q.unit ? E.idx[q.unit] : -1;
  const cl = compile({ L: q.left, R: q.rightBase || [], rel: "=" }, E.idx);
  for (const s of E.sols) {
    let d = cl.k0; for (const [i, a] of cl.terms) d += a * s[i];
    const u = iu >= 0 ? s[iu] : 1;
    if (d % u) return null;
    const v = d / u;
    if (val === null) val = v; else if (v !== val) return null;
  }
  return val;
}
/** If every kind in `kinds` has a fixed integer multiple of one unit kind across all assignments, return {unit, mult}. */
export function fixedRatios(E, kinds) {
  if (!E.sols.length) return null;
  const cands = E.kinds.slice().sort((a, b) => E.sols[0][E.idx[a]] - E.sols[0][E.idx[b]]);
  for (const u of cands) {
    const iu = E.idx[u], mult = {};
    let ok = true;
    for (const k of kinds) {
      const ik = E.idx[k];
      const m0 = E.sols[0][ik] / E.sols[0][iu];
      if (!Number.isInteger(m0)) { ok = false; break; }
      if (!E.sols.every((s) => s[ik] === m0 * s[iu])) { ok = false; break; }
      mult[k] = m0;
    }
    if (ok) return { unit: u, mult };
  }
  return null;
}

/* ---------------- multisets ---------------- */
function multisets(kinds, minS, maxS) {
  const out = [];
  const rec = (i, cur) => {
    if (i === kinds.length) { if (cur.length >= minS) out.push(cur.slice()); return; }
    for (let c = 0; cur.length + c <= maxS; c++) { for (let j = 0; j < c; j++) cur.push(kinds[i]); rec(i + 1, cur); cur.length -= c; }
  };
  rec(0, []);
  return out;
}
const sideOf = (s, k) => (s.L.includes(k) ? "L" : "R");
const swapIf = (r, L, R) => (r() < 0.5 ? [L, R] : [R, L]);

/* ---------------- generators ---------------- */
// Problem: { type, d, kinds, w, scales:[{L,R,rel}], extra:[constraints not drawn as scales], q, ans, steps, prompt:{text,say}, bounds }
// q.kind: side | which | drag | num | pick | order | stmt.  Board index of the question scale (num/pick) = scales.length.

function genHeavier(r, d) {
  const [X, Y] = pickN(r, [...POOLS.fruit, ...POOLS.toy], 2);
  let a = 1, b = 1, w;
  do {
    w = { [X]: ri(r, 1, 9), [Y]: ri(r, 1, 9) };
    if (d >= 2) { a = ri(r, 1, 3); b = ri(r, 1, 3); }
  } while (w[X] * a === w[Y] * b || (d < 2 && w[X] === w[Y]));
  const [L, R] = swapIf(r, rep(X, a), rep(Y, b));
  const s = mkScale(L, R, w);
  const ans = s.rel === ">" ? "L" : "R";
  const heavy = ans === "L" ? L : R;
  return {
    type: "heavier", d, kinds: [X, Y], w, scales: [s], q: { kind: "side" }, ans,
    prompt: P("Bên nào nặng hơn? Con chạm vào đĩa nặng hơn nhé."),
    steps: [
      { op: "say", ...P("Đĩa " + SIDE[ans] + " thấp xuống, nên ", { g: heavy }, " nặng hơn."), hl: { pan: ans } },
      { op: "answer", value: ans }],
    bounds: { pan: 3 },
  };
}

function genBalanced(r, d) {
  const n = d < 3 ? 3 : 4;
  const kinds = pickN(r, [...POOLS.fruit, ...POOLS.toy], d < 2 ? 2 : 3);
  const w = {}; const vals = shuffle(r, [1, 2, 3, 4, 5, 6]); kinds.forEach((k, i) => (w[k] = vals[i]));
  const groups = multisets(kinds, 1, d < 2 ? 3 : 4);
  const opts = [];
  const eq = groups.flatMap((g) => groups.filter((h) => weightOf(h, w) === weightOf(g, w) && (d < 1 ? key(h) === key(g) : key(h) !== key(g) || d < 2)).map((h) => [g, h]));
  if (!eq.length) return null;
  const [g1, g2] = pick(r, eq);
  opts.push(mkScale(...swapIf(r, g1, g2), w));
  let guard = 0;
  while (opts.length < n && guard++ < 200) {
    const g = pick(r, groups), h = pick(r, groups);
    const dw = Math.abs(weightOf(g, w) - weightOf(h, w));
    if (!dw || opts.some((o) => key(o.L) === key(g) && key(o.R) === key(h))) continue;
    if (d >= 2 && dw > 3) continue;   // later rounds: only small differences, the eye has to look carefully
    opts.push(mkScale(g, h, w));
  }
  if (opts.length < n) return null;
  const options = shuffle(r, opts);
  const ans = options.findIndex((o) => o.rel === "=");
  return {
    type: "balanced", d, kinds, w, scales: [], q: { kind: "which", options }, ans,
    prompt: P("Cân nào thăng bằng? Con chạm vào cân thăng bằng nhé."),
    steps: [
      { op: "say", ...P("Cân thăng bằng thì hai đĩa ngang nhau, không bên nào thấp hơn."), hl: { option: ans } },
      { op: "answer", value: ans }],
    bounds: { pan: 4 },
  };
}

function genDrag(r, d) {
  if (d < 3) {
    const X = pick(r, [...POOLS.fruit, ...POOLS.toy]);
    const n = [2, 3, 4, 5, 5][d] + (d > 0 ? ri(r, 0, 1) : 0), m = d === 0 ? 0 : ri(r, 1, n - 1);
    const w = { [X]: ri(r, 1, 5) };
    return {
      type: "drag", d, kinds: [X], w, scales: [], q: { kind: "drag", left: rep(X, n), right: rep(X, m), tray: [X], maxRight: 8 }, ans: rep(X, n),
      prompt: P("Con kéo ", { k: X }, " vào đĩa bên phải cho cân thăng bằng nhé."),
      steps: [
        { op: "say", ...P("Bên trái có ", { g: rep(X, n) }, ". Bên phải cũng cần ", { g: rep(X, n) }, ".") },
        { op: "fill", tokens: rep(X, n - m) },
        { op: "say", ...P("Hai bên bằng nhau, cân thăng bằng rồi!") }, { op: "answer", value: "fill" }],
      bounds: { pan: 8 },
    };
  }
  const [X, Y] = pickN(r, [...POOLS.fruit, ...POOLS.toy], 2);
  const w = { [X]: ri(r, 1, 4), [Y]: 0 }; do { w[Y] = ri(r, 1, 4); } while (w[Y] === w[X]);
  const left = shuffle(r, [...rep(X, ri(r, 1, 2)), ...rep(Y, ri(r, 1, 2))]);
  return {
    type: "drag", d, kinds: [X, Y], w, scales: [], q: { kind: "drag", left, right: [], tray: [X, Y], maxRight: 8 }, ans: left,
    prompt: P("Con kéo ", { k: X }, " hoặc ", { k: Y }, " vào đĩa bên phải cho cân thăng bằng nhé."),
    steps: [
      { op: "say", ...P("Bên trái có ", { g: left }, ". Mình đặt y hệt như vậy sang bên phải.") },
      { op: "fill", tokens: left },
      { op: "say", ...P("Cân thăng bằng rồi!") }, { op: "answer", value: "fill" }],
    bounds: { pan: 8 },
  };
}

function genHowmany(r, d) {
  const X = pick(r, [...POOLS.fruit, ...POOLS.toy]);
  if (d < 3) {
    const n = ri(r, 3, d === 0 ? 5 : 7), m = ri(r, 1, n - 1);
    const w = { [X]: ri(r, 1, 5) };
    const Q = 0;
    return {
      type: "howmany", d, kinds: [X], w, scales: [], q: { kind: "num", left: rep(X, n), rightBase: rep(X, m), unit: X, max: 10, showTilt: true }, ans: n - m,
      prompt: P("Cần thêm mấy ", { k: X }, " vào đĩa bên phải để cân thăng bằng?"),
      steps: [
        { op: "say", ...P("Bỏ từng cặp ", { k: X }, " giống nhau ở hai bên.") },
        ...rep(0, m).map(() => ({ op: "cancel", scale: Q, a: X })),
        { op: "say", ...P("Bên trái còn ", { g: rep(X, n - m) }, ". Vậy cần thêm ", { n: n - m }, " ", { k: X }, ".") },
        { op: "answer", value: n - m }],
      bounds: { pan: 8 },
    };
  }
  let Z; do { Z = pick(r, [...POOLS.fruit, ...POOLS.toy]); } while (Z === X);
  const k = ri(r, 2, 4), e = d === 4 ? ri(r, 1, 2) : 0, m = ri(r, 1, k + e - 1), wX = ri(r, 1, 3);
  const w = { [X]: wX, [Z]: k * wX };
  const sample = mkScale(...swapIf(r, [Z], rep(X, k)), w);
  const Q = 1, ans = k + e - m;
  return {
    type: "howmany", d, kinds: [X, Z], w, scales: [sample], q: { kind: "num", left: [Z, ...rep(X, e)], rightBase: rep(X, m), unit: X, max: 10, showTilt: true }, ans,
    prompt: P("Cần thêm mấy ", { k: X }, " vào đĩa bên phải để cân thăng bằng?"),
    steps: [
      { op: "say", ...P("Cân nhỏ cho biết ", { g: [Z] }, " nặng bằng ", { g: rep(X, k) }, ". Mình đổi ", { k: Z }, " ra ", { k: X }, ".") },
      { op: "sub", from: 0, to: Q, side: "L", kind: Z },
      ...rep(0, m).map(() => ({ op: "cancel", scale: Q, a: X })),
      { op: "say", ...P("Bên trái còn ", { g: rep(X, ans) }, ". Vậy cần thêm ", { n: ans }, " ", { k: X }, ".") },
      { op: "answer", value: ans }],
    bounds: { pan: 8 },
  };
}

function eqReason(E, a, b) {
  const fr = fixedRatios(E, kindsIn(a, b));
  if (!fr) return null;
  const toU = (g) => g.reduce((s, t) => s + (isNum(t) ? NaN : fr.mult[t]), 0);
  return { unit: fr.unit, a: toU(a), b: toU(b) };
}

function genTransitive(r, d) {
  const pool = r() < 0.5 ? POOLS.shape : [...POOLS.fruit, ...POOLS.toy];
  const [X, A, Bk, C] = pickN(r, pool, 4);
  const w = { [A]: ri(r, 2, 6), [Bk]: ri(r, 1, 3), [C]: ri(r, 1, 3) };
  const G1s = multisets([A, Bk], 1, 3).filter((g) => g.length >= 2 || d >= 3);
  const G1 = pick(r, G1s);
  w[X] = weightOf(G1, w);
  if (w[X] > BOUND) return null;
  const all = multisets([A, Bk, C], 1, 4);
  const G2c = all.filter((g) => weightOf(g, w) === w[X] && key(g) !== key(G1) && g.some((t) => !G1.includes(t)));
  if (!G2c.length) return null;
  const G2 = pick(r, G2c);
  const S1 = mkScale(...swapIf(r, [X], G1), w), S2 = mkScale(...swapIf(r, G1, G2), w);
  const kinds = kindsIn([X], G1, G2);
  const scales = [S1, S2];
  const E = enumerate(kinds, scales);
  const optKinds = kinds.filter((k) => k !== X);
  const cand = multisets(optKinds, 1, 4).filter((g) => key(g) !== key(G1) && key(g) !== key(G2));
  const st = (g) => statusOf({ L: [X], R: g, rel: "=" }, E).status;
  const moreTrue = shuffle(r, cand.filter((g) => st(g) === "always"));
  const nearFalse = shuffle(r, cand.filter((g) => weightOf(g, w) !== w[X] && Math.abs(weightOf(g, w) - w[X]) <= Math.max(2, w[Bk] * 2)));
  const nTrue = d >= 3 && moreTrue.length ? 3 : 2;
  const trues = [G1, G2, ...moreTrue.slice(0, nTrue - 2)];
  const falses = nearFalse.slice(0, 4 - trues.length);
  if (falses.length < 4 - trues.length) return null;
  const options = shuffle(r, [...trues, ...falses]);
  const ans = options.map((g, i) => (trues.includes(g) ? i : -1)).filter((i) => i >= 0);
  const Q = 2, iG1 = options.indexOf(G1), iG2 = options.indexOf(G2);
  const steps = [
    { op: "say", ...P("Cân một: ", { g: [X] }, " nặng bằng ", { g: G1 }, "."), hl: { scale: 0 } },
    { op: "mark", opt: iG1, ok: true, ...P("Vậy ", { g: G1 }, " đúng.") },
    { op: "say", ...P("Cân hai: ", { g: G1 }, " nặng bằng ", { g: G2 }, "."), hl: { scale: 1 } },
    { op: "mark", opt: iG2, ok: true, ...P("Nên ", { g: [X] }, " cũng nặng bằng ", { g: G2 }, ".") }];
  options.forEach((g, i) => {
    if (i === iG1 || i === iG2) return;
    const rs = eqReason(E, [X], g);
    if (ans.includes(i)) steps.push({ op: "mark", opt: i, ok: true, ...(rs ? P("Đổi hết ra ", { k: rs.unit }, ": hai bên đều là ", { n: rs.a }, " ", { k: rs.unit }, ".") : P({ g }, " cũng nặng bằng ", { g: [X] }, ".")) });
    else {
      const lt = statusOf({ L: g, R: [X], rel: "<" }, E).status === "always", gt = statusOf({ L: g, R: [X], rel: ">" }, E).status === "always";
      steps.push({ op: "mark", opt: i, ok: false, ...P({ g }, lt ? " nhẹ hơn " : gt ? " nặng hơn " : " chưa chắc nặng bằng ", { g: [X] }, ".") });
    }
  });
  steps.push({ op: "answer", value: ans });
  return {
    type: "transitive", d, kinds, w, scales, q: { kind: "pick", target: [X], options, multi: true }, ans, steps,
    prompt: P("Những nhóm nào nặng bằng ", { g: [X] }, "? Con chọn hết các nhóm đúng rồi bấm Xong."),
    bounds: { pan: 4 },
  };
}

function genSub1(r, d) {
  const pool = r() < 0.7 ? POOLS.shape : [...POOLS.fruit, ...POOLS.toy];
  const [A, Bk] = pickN(r, pool, 2);
  const rr = ri(r, 2, d < 2 ? 3 : 4), wB = ri(r, 1, 3);
  const w = { [A]: rr * wB, [Bk]: wB };
  const k = d >= 2 && 2 * rr <= 8 && r() < 0.6 ? 2 : 1;
  const S = mkScale(...swapIf(r, rep(A, k), rep(Bk, k * rr)), w);
  const Q = 1;
  let left, unit, ans, drop;
  if (d === 4 && r() < 0.5 && rr <= 4) { const m = ri(r, 1, Math.floor(8 / rr)); left = rep(Bk, m * rr); unit = A; ans = m; drop = Bk; }
  else { const m = d === 0 ? 1 : ri(r, 1, Math.min(3, Math.floor(10 / rr))); left = rep(A, m); unit = Bk; ans = m * rr; drop = A; }
  return {
    type: "sub1", d, kinds: [A, Bk], w, scales: [S], q: { kind: "num", left, rightBase: [], unit, max: 10 }, ans,
    prompt: P({ g: left }, " nặng bằng mấy ", { k: unit }, "?"),
    steps: [
      { op: "say", ...P("Cân nhỏ cho biết 1 ", { k: A }, " nặng bằng ", { g: rep(Bk, rr) }, "."), hl: { scale: 0 } },
      { op: "sub", from: 0, to: Q, side: "L", kind: drop },
      { op: "say", ...P("Đếm nhé: có ", { g: rep(unit, ans) }, ".") },
      { op: "answer", value: ans }],
    bounds: { pan: 10 },
  };
}

function genSub2(r, d) {
  const pool = r() < 0.75 ? POOLS.shape : [...POOLS.fruit, ...POOLS.toy];
  const [X, Y, Z] = pickN(r, pool, 3);
  const r1 = ri(r, 2, 4), r2 = ri(r, 2, 3);
  const extraY = d === 4 && r1 * r2 + r2 <= 10;
  if (r1 * r2 > 10) return null;
  const wZ = ri(r, 1, 2), w = { [Z]: wZ, [Y]: r2 * wZ, [X]: r1 * r2 * wZ };
  const k1 = d >= 1 && 2 * r1 <= 8 && r() < 0.5 ? 2 : 1, k2 = d >= 1 && 2 * r2 <= 8 && r() < 0.6 ? 2 : 1;
  const Sa = mkScale(...swapIf(r, rep(X, k1), rep(Y, k1 * r1)), w), Sb = mkScale(...swapIf(r, rep(Y, k2), rep(Z, k2 * r2)), w);
  const scales = r() < 0.5 ? [Sa, Sb] : [Sb, Sa];
  const ia = scales.indexOf(Sa), ib = scales.indexOf(Sb), Q = 2;
  const left = extraY ? [X, Y] : [X], ans = r1 * r2 + (extraY ? r2 : 0);
  return {
    type: "sub2", d, kinds: [X, Y, Z], w, scales, q: { kind: "num", left, rightBase: [], unit: Z, max: 10 }, ans,
    prompt: P({ g: left }, " nặng bằng mấy ", { k: Z }, "?"),
    steps: [
      { op: "say", ...P("Trước hết đổi ", { k: X }, " ra ", { k: Y }, ": 1 ", { k: X }, " bằng ", { g: rep(Y, r1) }, "."), hl: { scale: ia } },
      { op: "sub", from: ia, to: Q, side: "L", kind: X },
      { op: "say", ...P("Rồi đổi ", { k: Y }, " ra ", { k: Z }, ": 1 ", { k: Y }, " bằng ", { g: rep(Z, r2) }, "."), hl: { scale: ib } },
      { op: "sub", from: ib, to: Q, side: "L", kind: Y },
      { op: "say", ...P("Đếm nhé: có ", { g: rep(Z, ans) }, ".") },
      { op: "answer", value: ans }],
    bounds: { pan: 10 },
  };
}

function genCancel(r, d) {
  const pool = r() < 0.6 ? POOLS.shape : [...POOLS.fruit, ...POOLS.toy];
  const [X, U, C1, C2] = pickN(r, pool, 4);
  const rr = ri(r, 2, d < 2 ? 3 : 4), wU = ri(r, 1, 3);
  const w = { [X]: rr * wU, [U]: wU, [C1]: ri(r, 1, 6) };
  const c1 = d < 2 ? 1 : ri(r, 1, 2), c2 = d >= 3 ? 1 : 0, e = d === 4 ? 1 : 0;
  if (c2) w[C2] = ri(r, 1, 6);
  const sideA = shuffle(r, [...rep(C1, c1), ...rep(C2, c2), ...rep(U, rr + e)]);
  const sideB = shuffle(r, [...rep(C1, c1), ...rep(C2, c2), X, ...rep(U, e)]);
  if (sideA.length > 8) return null;
  const S = mkScale(...swapIf(r, sideA, sideB), w);
  const kinds = kindsIn(sideA, sideB), Q = 1;
  return {
    type: "cancel", d, kinds, w, scales: [S], q: { kind: "num", left: [X], rightBase: [], unit: U, max: 10 }, ans: rr,
    prompt: P("1 ", { k: X }, " nặng bằng mấy ", { k: U }, "?"),
    steps: [
      { op: "say", ...P("Bỏ những vật giống nhau ở hai bên cân đi, cân vẫn thăng bằng."), hl: { scale: 0 } },
      ...rep(C1, c1).map((a) => ({ op: "cancel", scale: 0, a })),
      ...rep(C2, c2).map((a) => ({ op: "cancel", scale: 0, a })),
      ...rep(U, e).map((a) => ({ op: "cancel", scale: 0, a })),
      { op: "say", ...P("Còn lại: 1 ", { k: X }, " nặng bằng ", { g: rep(U, rr) }, ".") },
      { op: "sub", from: 0, to: Q, side: "L", kind: X },
      { op: "answer", value: rr }],
    bounds: { pan: 8 },
  };
}

function genOrder(r, d) {
  const n = d < 2 ? 3 : 4;
  const an = pickN(r, POOLS.animal, n);
  const vals = pickN(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], n).sort((a, b) => b - a);
  const w = {}; an.forEach((k, i) => (w[k] = vals[i]));
  const order = an.slice();
  const comps = order.slice(0, -1).map((a, i) => [a, order[i + 1]]);
  if (d >= 3 && n === 4) comps.push([order[0], order[2]]);
  const scales = shuffle(r, comps).map(([a, b]) => mkScale(...swapIf(r, [a], [b]), w));
  const steps = [];
  for (let i = 0; i < n - 1; i++) {
    const si = scales.findIndex((s) => s.L.includes(order[i]) && s.R.includes(order[i + 1]) || s.R.includes(order[i]) && s.L.includes(order[i + 1]));
    steps.push({ op: "say", ...P({ k: order[i] }, " nặng hơn ", { k: order[i + 1] }, "."), hl: { scale: si } });
  }
  steps.push({ op: "place", order });
  steps.push({ op: "say", ...P("Nặng nhất là ", { k: order[0] }, ", nhẹ nhất là ", { k: order[n - 1] }, ".") });
  steps.push({ op: "answer", value: order });
  return {
    type: "order", d, kinds: an, w, scales, q: { kind: "order", kinds: shuffle(r, an) }, ans: order, steps,
    prompt: P("Xếp các con vật từ nặng nhất đến nhẹ nhất. Con nặng nhất đứng bục cao nhất."),
    bounds: { pan: 1 },
  };
}

function genNumbers(r, d, max, type) {
  const [X, Y] = pickN(r, [...POOLS.animal, ...POOLS.toy], 2);
  const T = d, big = max > 10;
  let scales, w, target, steps, ans;
  const Qi = (n) => n;   // question scale index = number of givens
  if (T === 0) {
    const x = ri(r, 1, max - 1), a = ri(r, 1, max - x), b = x + a;
    if (big && b <= 10) return null;
    w = { [X]: x }; target = X; ans = x;
    scales = [mkScale(...swapIf(r, [X, a], [b]), w)];
    steps = [
      { op: "say", ...P("Bỏ ", { n: a }, " ở cả hai bên: ", { n: b }, " bớt ", { n: a }, " còn ", { n: b - a }, "."), hl: { scale: 0 } },
      { op: "cancel", scale: 0, a: "#" },
      { op: "sub", from: 0, to: Qi(1), side: "L", kind: X }];
  } else if (T === 1) {
    const x = ri(r, 1, Math.floor(max / 2)), b = 2 * x;
    if (big && b <= 10) return null;
    w = { [X]: x }; target = X; ans = x;
    scales = [mkScale(...swapIf(r, [X, X], [b]), w)];
    steps = [
      { op: "say", ...P("2 ", { k: X }, " nặng ", { n: b }, ", nên mỗi ", { k: X }, " nặng ", { n: x }, "."), hl: { scale: 0 } },
      { op: "sub", from: 0, to: Qi(1), side: "L", kind: X }];
  } else if (T === 2) {
    const bb = ri(r, 1, max - 2), a = ri(r, 1, max - bb - 0), x = a + bb;
    if (x > max || (big && x <= 10)) return null;
    w = { [X]: x, [Y]: bb }; target = X; ans = x;
    scales = [mkScale(...swapIf(r, [X], [Y, a]), w), mkScale(...swapIf(r, [Y], [bb]), w)];
    steps = [
      { op: "say", ...P({ k: Y }, " nặng ", { n: bb }, ". Đổi ", { k: Y }, " ra số ", { n: bb }, "."), hl: { scale: 1 } },
      { op: "sub", from: 1, to: 0, side: sideOf(scales[0], Y), kind: Y },
      { op: "say", ...P({ n: bb }, " thêm ", { n: a }, " là ", { n: x }, "."), hl: { scale: 0 } },
      { op: "sub", from: 0, to: Qi(2), side: "L", kind: X }];
  } else if (T === 3) {
    const x = ri(r, 1, Math.floor(max / 2)), b = 2 * x, y = ri(r, 1, max - x), c = x + y;
    if (big && Math.max(b, c) <= 10) return null;
    w = { [X]: x, [Y]: y }; target = Y; ans = y;
    scales = [mkScale(...swapIf(r, [X, X], [b]), w), mkScale(...swapIf(r, [c], [X, Y]), w)];
    steps = [
      { op: "say", ...P("2 ", { k: X }, " nặng ", { n: b }, ", vậy 1 ", { k: X }, " nặng ", { n: x }, "."), hl: { scale: 0 } },
      { op: "sub", from: 0, to: 1, side: sideOf(scales[1], X), kind: X },
      { op: "say", ...P("Bỏ ", { n: x }, " ở cả hai bên: ", { n: c }, " bớt ", { n: x }, " còn ", { n: y }, "."), hl: { scale: 1 } },
      { op: "cancel", scale: 1, a: "#" },
      { op: "sub", from: 1, to: Qi(2), side: "L", kind: Y }];
  } else {
    const x = ri(r, 1, Math.floor((max - 1) / 3)), a = ri(r, 1, max - 3 * x), y = x + a, b = x + y;
    if (b > max || (big && b <= 10)) return null;
    w = { [X]: x, [Y]: y }; target = X; ans = x;
    scales = [mkScale(...swapIf(r, [X, Y], [b]), w), mkScale(...swapIf(r, [Y], [X, a]), w)];
    steps = [
      { op: "say", ...P("Cân hai: ", { k: Y }, " nặng bằng ", { g: [X, a] }, ". Đổi ", { k: Y }, " ở cân một."), hl: { scale: 1 } },
      { op: "sub", from: 1, to: 0, side: sideOf(scales[0], Y), kind: Y },
      { op: "say", ...P("Bỏ ", { n: a }, " ở cả hai bên."), hl: { scale: 0 } },
      { op: "cancel", scale: 0, a: "#" },
      { op: "say", ...P("2 ", { k: X }, " nặng ", { n: b - a }, ", vậy 1 ", { k: X }, " nặng ", { n: x }, ".") },
      { op: "sub", from: 0, to: Qi(2), side: "L", kind: X }];
  }
  steps.push({ op: "say", ...P("Vậy ", { k: target }, " nặng ", { n: ans }, ".") }, { op: "answer", value: ans });
  return {
    type, d, kinds: Object.keys(w), w, scales, q: { kind: "num", left: [target], rightBase: [], unit: null, max }, ans, steps,
    prompt: P({ k: target }, " nặng bao nhiêu?"),
    bounds: { pan: 4, num: max },
  };
}

function genMultisub(r, d) {
  const pool = r() < 0.5 ? POOLS.shape : POOLS.animal;
  const [X, Y, W, Z] = pickN(r, pool, 4);
  const wZ = ri(r, 1, 2);
  let scales, w, ans, steps, kinds;
  if (d <= 2) {
    const rr = ri(r, 2, 3), e = d === 2 ? ri(r, 0, 1) : ri(r, 1, 2), two = d === 2;
    w = { [Z]: wZ, [Y]: rr * wZ }; w[X] = (two ? 2 : 1) * w[Y] + e * wZ;
    ans = (two ? 2 : 1) * rr + e;
    if (ans > 10 || w[X] > BOUND) return null;
    const S0 = mkScale(...swapIf(r, [X], shuffle(r, [...rep(Y, two ? 2 : 1), ...rep(Z, e)])), w), S1 = mkScale(...swapIf(r, [Y], rep(Z, rr)), w);
    scales = d === 2 && r() < 0.5 ? [S1, S0] : [S0, S1];
    const i0 = scales.indexOf(S0), i1 = scales.indexOf(S1);
    kinds = [X, Y, Z];
    steps = [
      { op: "say", ...P("Đổi ", { k: X }, " bằng cân có ", { k: X }, "."), hl: { scale: i0 } },
      { op: "sub", from: i0, to: 2, side: "L", kind: X },
      { op: "say", ...P("Rồi đổi ", { k: Y }, " ra ", { g: rep(Z, rr) }, "."), hl: { scale: i1 } },
      { op: "sub", from: i1, to: 2, side: "L", kind: Y }];
  } else {
    const s = 2, t = ri(r, 2, 3), e = d === 4 ? 1 : 0;
    w = { [Z]: wZ, [W]: t * wZ }; w[Y] = s * w[W]; w[X] = w[Y] + w[W] + e * wZ;
    ans = (s + 1) * t + e;
    if (ans > 10 || w[X] > BOUND) return null;
    const S0 = mkScale(...swapIf(r, [X], shuffle(r, [Y, W, ...rep(Z, e)])), w), S1 = mkScale(...swapIf(r, [Y], rep(W, s)), w), S2 = mkScale(...swapIf(r, [W], rep(Z, t)), w);
    scales = shuffle(r, [S0, S1, S2]);
    const i0 = scales.indexOf(S0), i1 = scales.indexOf(S1), i2 = scales.indexOf(S2);
    kinds = [X, Y, W, Z];
    steps = [
      { op: "say", ...P("Đổi ", { k: X }, " trước."), hl: { scale: i0 } },
      { op: "sub", from: i0, to: 3, side: "L", kind: X },
      { op: "say", ...P("Đổi ", { k: Y }, " ra ", { g: rep(W, s) }, "."), hl: { scale: i1 } },
      { op: "sub", from: i1, to: 3, side: "L", kind: Y },
      { op: "say", ...P("Đổi mỗi ", { k: W }, " ra ", { g: rep(Z, t) }, "."), hl: { scale: i2 } },
      { op: "sub", from: i2, to: 3, side: "L", kind: W }];
  }
  steps.push({ op: "say", ...P("Đếm nhé: có ", { g: rep(Z, ans) }, ".") }, { op: "answer", value: ans });
  return {
    type: "multisub", d, kinds, w, scales, q: { kind: "num", left: [X], rightBase: [], unit: Z, max: 10 }, ans, steps,
    prompt: P("1 ", { k: X }, " nặng bằng mấy ", { k: Z }, "?"),
    bounds: { pan: 10 },
  };
}

function genMobile(r, d) {
  const [A, Bk, C] = pickN(r, POOLS.shape, 3);
  const wA = ri(r, 2, 5), a = ri(r, 1, 2), sum1 = a * wA;
  if (2 * sum1 > BOUND) return null;
  const divs = [1, 2, 3].filter((b) => sum1 % b === 0 && !(b === a && sum1 / b === wA && a === 1));
  const b = pick(r, divs.length ? divs : [1]), wB = sum1 / b;
  const c = d >= 3 && (2 * sum1) % 2 === 0 && r() < 0.5 ? 2 : 1, wC = (2 * sum1) / c;
  const w = { [A]: wA, [Bk]: wB, [C]: wC };
  const L1 = rep(A, a), R1 = rep(Bk, b), R = rep(C, c);
  const askB = d < 2;
  const target = askB ? Bk : C, ans = askB ? wB : wC;
  const tag = mkScale([A], [wA], w);
  const extra = [mkScale(L1, R1, w), mkScale([...L1, ...R1], R, w)];
  const steps = [
    { op: "say", ...P("Mỗi ", { k: A }, " nặng ", { n: wA }, "."), hl: { scale: 0 } },
    { op: "calc", group: L1, value: sum1, part: "L1", ...P("Thanh dưới, bên trái có ", { g: L1 }, ": nặng ", { n: sum1 }, ".") },
    { op: "calc", group: R1, value: sum1, part: "R1", ...P("Thanh dưới thăng bằng, nên ", { g: R1 }, " cũng nặng ", { n: sum1 }, ".") }];
  if (askB && b > 1) steps.push({ op: "calc", group: [Bk], value: wB, part: "R1", ...P({ n: sum1 }, " chia đều cho ", { n: b }, " ", { k: Bk }, ": mỗi ", { k: Bk }, " nặng ", { n: wB }, ".") });
  if (!askB) {
    steps.push({ op: "calc", group: [...L1, ...R1], value: 2 * sum1, part: "sub", ...P("Cả thanh dưới nặng ", { n: sum1 }, " thêm ", { n: sum1 }, " là ", { n: 2 * sum1 }, ".") });
    steps.push({ op: "calc", group: R, value: 2 * sum1, part: "R", ...P("Thanh trên thăng bằng, nên bên phải cũng nặng ", { n: 2 * sum1 }, ".") });
    if (c > 1) steps.push({ op: "calc", group: [C], value: wC, part: "R", ...P("Có 2 ", { k: C }, ", mỗi cái nặng ", { n: wC }, ".") });
  }
  steps.push({ op: "answer", value: ans });
  return {
    type: "mobile", d, kinds: [A, Bk, C], w, scales: [tag], extra, mobile: { L1, R1, R },
    q: { kind: "num", left: [target], rightBase: [], unit: null, max: 20 }, ans, steps,
    prompt: P("Đồ chơi treo đang thăng bằng. ", { k: target }, " nặng bao nhiêu?"),
    bounds: { pan: 6, num: 20 },
  };
}

function genAlways(r, d, level) {
  const nk = level === 1 ? 2 : 3;
  const ks = pickN(r, POOLS.shape, nk);
  const w = {}; ks.forEach((k) => (w[k] = ri(r, 1, level === 3 ? 8 : 6)));
  const groupsOf = (kk, maxS = 3) => multisets(kk, 1, maxS);
  const eqPair = (a, b) => { const c = []; for (const g of groupsOf([a])) for (const h of groupsOf([b])) if (weightOf(g, w) === weightOf(h, w)) c.push([g, h]); return c.length ? pick(r, c) : null; };
  const neqPair = (a, b) => { const g = rep(a, ri(r, 1, 2)), h = rep(b, ri(r, 1, 2)); return weightOf(g, w) !== weightOf(h, w) ? [g, h] : null; };
  const scales = [];
  const add = (pr) => { if (!pr) return false; scales.push(mkScale(...swapIf(r, pr[0], pr[1]), w)); return true; };
  if (level === 1) { if (!add(r() < 0.5 ? eqPair(ks[0], ks[1]) : neqPair(ks[0], ks[1]))) return null; }
  else if (level === 2) {
    const firstEq = r() < 0.5;
    if (!add(firstEq ? eqPair(ks[0], ks[1]) : neqPair(ks[0], ks[1]))) return null;
    if (!add(!firstEq || r() < 0.4 ? eqPair(ks[1], ks[2]) : neqPair(ks[1], ks[2]))) return null;
  } else {
    const c = ri(r, 1, 2);
    scales.push(mkScale(...swapIf(r, rep(ks[0], c), [c * w[ks[0]]]), w));
    if (w[ks[1]] > w[ks[0]] && r() < 0.6) scales.push(mkScale(...swapIf(r, [ks[1]], [ks[0], w[ks[1]] - w[ks[0]]]), w));
    else if (!add(neqPair(ks[1], ks[0]))) return null;
    if (d >= 2 || r() < 0.5) { if (!add(r() < 0.5 ? neqPair(ks[2], ks[1]) : eqPair(ks[2], ks[0]))) return null; }
  }
  if (scales.some((s) => weightOf(s.L, w) > BOUND || weightOf(s.R, w) > BOUND)) return null;
  const kinds = kindsIn(...scales.flatMap((s) => [s.L, s.R]));
  const E = enumerate(kinds, scales);
  const E2 = enumerate(kinds, scales, 2 * BOUND);
  if (E.truncated || E2.truncated) return null;
  const cands = [], seen = new Set();
  const norm = (s) => [key(s.L) + s.rel + key(s.R), key(s.R) + flipRel(s.rel) + key(s.L)];
  scales.forEach((s) => norm(s).forEach((x) => seen.add("given:" + x)));
  const consider = (s) => {
    const [a, b] = norm(s);
    if (seen.has(a) || seen.has(b)) return;
    seen.add(a); seen.add(b);
    const st = statusOf(s, E);
    if (statusOf(s, E2).status !== st.status) return;   // depends on the 1..20 range: not a real "always"
    cands.push({ s, ...st, copy: seen.has("given:" + a) });
  };
  for (let i = 0; i < 70; i++) {
    const ka = pick(r, kinds); let kb = pick(r, kinds);
    if (kb === ka) continue;
    const g = rep(ka, ri(r, 1, 2)), h = r() < 0.75 ? rep(kb, ri(r, 1, 3)) : shuffle(r, [kb, ...rep(kinds.find((k) => k !== ka && k !== kb) || kb, 1)]);
    if (h.includes(ka)) continue;
    consider({ L: g, R: h, rel: pick(r, ["=", "<", ">"]) });
  }
  if (level === 3) for (let i = 0; i < 12; i++) { const k = pick(r, kinds); const n = Math.max(1, w[k] + ri(r, -2, 2)); consider({ L: [k], R: [n], rel: r() < 0.7 ? "=" : pick(r, ["<", ">"]) }); }
  const T = shuffle(r, cands.filter((c) => c.status === "always" && !c.copy));
  const N = shuffle(r, cands.filter((c) => c.status === "never"));
  const S = shuffle(r, cands.filter((c) => c.status === "sometimes"));
  const nTrue = Math.min(T.length, ri(r, 1, level === 3 ? 3 : 2));
  if (!nTrue || !N.length) return null;
  const chosen = T.slice(0, nTrue);
  if (level >= 2 && S.length) chosen.push(S[0]);
  for (const c of N) if (chosen.length < 4) chosen.push(c);
  for (const c of S.slice(1)) if (chosen.length < 4) chosen.push(c);
  if (chosen.length < 4) return null;
  const opts = shuffle(r, chosen);
  const options = opts.map((c) => c.s);
  const ans = opts.map((c, i) => (c.status === "always" ? i : -1)).filter((i) => i >= 0);
  const steps = opts.map((c, i) => {
    const s = c.s;
    if (c.status === "always") {
      const rs = eqReason(E, s.L, s.R);
      const say = rs && !s.L.some(isNum) && !s.R.some(isNum) ? P("Đúng. Đổi hết ra ", { k: rs.unit }, ": bên trái là ", { g: rep(rs.unit, rs.a) }, ", bên phải là ", { g: rep(rs.unit, rs.b) }, ".")
        : P("Đúng. ", { g: s.L }, " luôn ", { rel: s.rel }, " ", { g: s.R }, ".");
      return { op: "mark", opt: i, ok: true, ...say };
    }
    const ce = c.counter;
    const wtxt = Object.keys(ce).filter((k) => [...s.L, ...s.R].includes(k)).map((k) => ({ k, v: ce[k] }));
    const really = ["<", ">", "="].find((rl) => statusOf({ L: s.L, R: s.R, rel: rl }, E).status === "always");
    const say = c.status === "never" ? (really ? P("Sai. ", { g: s.L }, " luôn ", { rel: really }, " ", { g: s.R }, ".") : P("Sai. Câu này không bao giờ đúng."))
      : P("Chưa chắc! Nếu ", ...wtxt.flatMap((x, j) => [j ? ", " : "", { k: x.k }, " nặng ", { n: x.v }]), " thì câu này sai.");
    return { op: "mark", opt: i, ok: false, counter: ce, ...say };
  });
  steps.push({ op: "answer", value: ans });
  return {
    type: "always" + level, d, kinds, w, scales, q: { kind: "stmt", options, multi: true }, ans, steps,
    prompt: P("Chọn tất cả các câu luôn luôn đúng, rồi bấm Xong."),
    bounds: { pan: 4, num: 20 },
  };
}

const GEN = {
  heavier: genHeavier, balanced: genBalanced, drag: genDrag, howmany: genHowmany,
  transitive: genTransitive, sub1: genSub1, sub2: genSub2, cancel: genCancel,
  order: genOrder, num10: (r, d) => genNumbers(r, d, 10, "num10"), num20: (r, d) => genNumbers(r, d, 20, "num20"),
  multisub: genMultisub, mobile: genMobile,
  always1: (r, d) => genAlways(r, d, 1), always2: (r, d) => genAlways(r, d, 2), always3: (r, d) => genAlways(r, d, 3),
};

/** Generate a verified problem of `type` at difficulty d (0..4). */
/** p.gen = {type, d, seed} is everything needed to regenerate the same problem: generate(gen.type, gen.d, gen.seed). */
export function generate(type, d, seed) {
  if (seed == null) seed = (Math.random() * 2 ** 32) >>> 0;
  seed >>>= 0;
  const dd = Math.max(0, Math.min(4, d | 0));
  const r = rngFrom(seed);
  for (let i = 0; i < 400; i++) {
    const p = GEN[type](r, dd);
    if (!p) continue;
    const v = verify(p);
    if (v.ok) { p.seed = seed; p.gen = { type, d: dd, seed }; return p; }
  }
  throw new Error("could not generate " + type);
}

/* ---------------- verification ---------------- */
export const constraintsOf = (p) => [...p.scales, ...(p.extra || []), ...(p.q.kind === "which" ? p.q.options : [])];
const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

export function verify(p, B = BOUND) {
  const fail = (reason) => ({ ok: false, reason });
  const q = p.q;
  const all = constraintsOf(p);
  const tokensShown = [...all.flatMap((s) => [...s.L, ...s.R]), ...(q.left || []), ...(q.rightBase || []), ...(q.target || []),
    ...(q.options && q.kind !== "which" ? q.options.flatMap((o) => (Array.isArray(o) ? o : [...o.L, ...o.R])) : []), ...(q.kinds || []), ...(q.right || [])];
  for (const t of tokensShown) if (!isNum(t) && !p.kinds.includes(t)) return fail("kind missing " + t);
  for (const k of p.kinds) if (!Number.isInteger(p.w[k]) || p.w[k] < 1 || p.w[k] > B) return fail("weight out of range " + k);
  for (const s of all) if (relOf(s.L, s.R, p.w) !== s.rel) return fail("relation mismatch");
  const pans = all.flatMap((s) => [s.L, s.R]);
  if ([...pans, q.left || [], q.rightBase || []].some((pn) => pn.length > p.bounds.pan)) return fail("pan too full");
  if (pans.some((pn) => !pn.length) || (q.left && !q.left.length)) return fail("empty pan");
  const nmax = p.bounds.num || 0;
  for (const t of tokensShown) if (isNum(t) && (t < 1 || t > nmax)) return fail("number out of range " + t);
  let E;
  try { E = enumerate(p.kinds, all, B); } catch (e) { return fail(e.message); }
  if (E.truncated) return fail("too many solutions");
  const hidden = p.kinds.map((k) => p.w[k]);
  if (!E.sols.some((s) => s.every((v, i) => v === hidden[i]))) return fail("hidden weights not consistent");
  switch (q.kind) {
    case "side": if (p.scales[0].rel === "=" || p.ans !== (p.scales[0].rel === ">" ? "L" : "R")) return fail("side"); break;
    case "which": if (q.options.filter((o) => o.rel === "=").length !== 1 || q.options[p.ans].rel !== "=") return fail("which"); break;
    case "drag": {
      const target = weightOf(q.left, p.w);
      if (q.left.length > p.bounds.pan || weightOf(q.right, p.w) >= target) return fail("drag start");
      const ok = multisets(q.tray, 1, q.maxRight).some((g) => weightOf(g, p.w) === target);
      if (!ok || weightOf(p.ans, p.w) !== target) return fail("drag unreachable");
      break;
    }
    case "num": {
      const v = numValue(q, E);
      if (v === null || v !== p.ans || v < 1 || v > q.max) return fail("num value " + v + " vs " + p.ans);
      break;
    }
    case "pick": {
      const good = q.options.map((g, i) => (statusOf({ L: q.target, R: g, rel: "=" }, E).status === "always" ? i : -1)).filter((i) => i >= 0);
      if (!sameSet(good, p.ans) || good.length < 2 || good.length === q.options.length) return fail("pick set");
      break;
    }
    case "stmt": {
      const good = q.options.map((s, i) => (statusOf(s, E).status === "always" ? i : -1)).filter((i) => i >= 0);
      if (!sameSet(good, p.ans) || !good.length || good.length === q.options.length) return fail("stmt set");
      if (q.options.some((s) => s.L.length > 4 || s.R.length > 4)) return fail("stmt size");
      const E2 = enumerate(p.kinds, all, 2 * B);
      if (q.options.some((s) => statusOf(s, E2).status !== statusOf(s, E).status)) return fail("stmt depends on the weight range");
      break;
    }
    case "order": {
      const ix = q.kinds.map((k) => E.idx[k]);
      for (const s of E.sols) {
        const o = q.kinds.slice().sort((a, b) => s[E.idx[b]] - s[E.idx[a]]);
        if (o.join() !== p.ans.join() || new Set(ix.map((i) => s[i])).size !== ix.length) return fail("order not determined");
      }
      break;
    }
    default: return fail("unknown q");
  }
  const rp = replay(p);
  if (!rp.ok) return fail("replay: " + rp.err);
  return { ok: true, E };
}

/** Replay the structured solution on a copy of the board and check that it ends at the answer. */
export function replay(p) {
  const fail = (err) => ({ ok: false, err });
  const q = p.q;
  const board = p.scales.map((s) => ({ L: s.L.slice(), R: s.R.slice(), rel: s.rel }));
  const hasQ = q.kind === "num" || q.kind === "pick";
  if (hasQ) board.push({ L: (q.left || q.target).slice(), R: (q.rightBase || []).slice(), rel: "=", q: true });
  const marks = {};
  let answered, placed, filled = null, lastCalc = null;
  for (const st of p.steps) {
    if (st.op !== "sub" && st.op !== "cancel" && st.op !== "fill" && st.op !== "place" && st.op !== "answer" && !st.say) return fail("step without speech");
    if (st.op === "sub") {
      if (st.from === st.to || !board[st.from] || !board[st.to]) return fail("sub index");
      const res = applySub(board[st.from], board[st.to][st.side], st.kind);
      if (res.err) return fail("sub " + res.err);
      board[st.to][st.side] = res.pan;
    } else if (st.op === "cancel") {
      const res = applyCancel(board[st.scale], st.a);
      if (res.err) return fail("cancel " + res.err);
      board[st.scale].L = res.L; board[st.scale].R = res.R;
    } else if (st.op === "calc") {
      if (weightOf(st.group, p.w) !== st.value) return fail("calc");
      lastCalc = st;
    } else if (st.op === "mark") {
      if (st.opt in marks) return fail("double mark");
      marks[st.opt] = st.ok;
      if (st.counter) {
        const ce = st.counter;
        if (!constraintsOf(p).every((c) => relOf(c.L, c.R, ce) === c.rel)) return fail("counter breaks scales");
        const s = q.options[st.opt];
        if (relOf(s.L, s.R, ce) === s.rel) return fail("counter does not break statement");
      }
    } else if (st.op === "place") placed = st.order;
    else if (st.op === "fill") filled = st.tokens;
    else if (st.op === "answer") answered = st.value;
  }
  // board must still balance as it did: transformations keep every relation
  for (const b of board) if (!b.q && relOf(b.L, b.R, p.w) !== b.rel) return fail("relation changed");
  switch (q.kind) {
    case "num": {
      if (answered !== p.ans) return fail("answer");
      if (p.mobile) { if (!lastCalc || key(lastCalc.group) !== key(q.left) || lastCalc.value !== p.ans) return fail("mobile calc"); break; }
      const Qb = board[board.length - 1];
      if (Qb.R.length) return fail("question right not empty");
      if (q.unit) { if (!Qb.L.every((t) => t === q.unit) || Qb.L.length !== p.ans) return fail("units " + Qb.L.join()); }
      else if (Qb.L.length !== 1 || Qb.L[0] !== p.ans) return fail("number " + Qb.L.join());
      break;
    }
    case "pick": case "stmt": {
      const ok = Object.keys(marks).filter((i) => marks[i]).map(Number);
      if (Object.keys(marks).length !== q.options.length || !sameSet(ok, p.ans) || !sameSet(answered, p.ans)) return fail("marks");
      break;
    }
    case "order": if (!placed || placed.join() !== p.ans.join() || answered.join() !== p.ans.join()) return fail("place"); break;
    case "drag": if (!filled || weightOf([...q.right, ...filled], p.w) !== weightOf(q.left, p.w)) return fail("fill"); break;
    default: if (answered !== p.ans) return fail("answer");
  }
  return { ok: true, board };
}

/* ---------------- grading and exam ---------------- */
export function grade(p, a) {
  switch (p.q.kind) {
    case "pick": case "stmt": return Array.isArray(a) && sameSet(a, p.ans);
    case "order": return Array.isArray(a) && a.join() === p.ans.join();
    case "drag": return weightOf(a, p.w) === weightOf(p.q.left, p.w);
    default: return a === p.ans;
  }
}
export const EXAM_TYPES = TYPES.filter((t) => t !== "drag");

/** Exam form of a problem: options A–D (or A–B), which are correct, single or multi choice. */
export function toExam(p, r = Math.random) {
  const ex = toExamOptions(p, r);
  if (!ex) return null;
  const q = p.q;
  ex.prompt = q.kind === "side" ? P("Bên nào nặng hơn?")
    : q.kind === "which" ? P("Cân nào thăng bằng?")
    : q.kind === "pick" ? P("Những nhóm nào nặng bằng ", { g: q.target }, "? Khoanh tất cả đáp án đúng.")
    : q.kind === "order" ? P("Thứ tự nào đúng, từ nặng nhất đến nhẹ nhất?")
    : q.kind === "stmt" ? P("Khoanh tất cả các câu luôn luôn đúng.")
    : p.prompt;
  return ex;
}
function toExamOptions(p, r) {
  const q = p.q;
  switch (q.kind) {
    case "side": return { options: [{ g: p.scales[0].L }, { g: p.scales[0].R }], correct: [p.ans === "L" ? 0 : 1], multi: false };
    case "which": return { options: q.options.map((s) => ({ scale: s })), correct: [p.ans], multi: false };
    case "pick": return { options: q.options.map((g) => ({ g })), correct: p.ans.slice(), multi: true };
    case "stmt": return { options: q.options.map((s) => ({ stmt: s })), correct: p.ans.slice(), multi: true };
    case "num": {
      const top = q.max;
      const c = shuffle(r, uniq([p.ans - 1, p.ans + 1, p.ans - 2, p.ans + 2, p.ans * 2, p.ans + 3, p.ans - 3]).filter((x) => x >= 1 && x <= Math.max(top, p.ans + 3) && x !== p.ans));
      const nums = [p.ans, ...c.slice(0, 3)].sort((a, b) => a - b);
      return { options: nums.map((n) => ({ n, unit: q.unit })), correct: [nums.indexOf(p.ans)], multi: false };
    }
    case "order": {
      const a = p.ans, perms = [a];
      const sw = (i, j) => { const b = a.slice(); [b[i], b[j]] = [b[j], b[i]]; return b; };
      for (const c of shuffle(r, [a.slice().reverse(), sw(0, 1), sw(1, 2), sw(0, a.length - 1), sw(a.length - 2, a.length - 1)])) if (perms.length < 4 && !perms.some((x) => x.join() === c.join())) perms.push(c);
      const opts = shuffle(r, perms);
      return { options: opts.map((seq) => ({ seq })), correct: [opts.findIndex((x) => x.join() === a.join())], multi: false };
    }
    default: return null;
  }
}
/** A 10-question mixed exam from the unlocked types. */
/** Each item carries gen = {exam_seed, types, n, i}: makeExam(types, exam_seed, n)[i] is the same question with the same options. */
export function makeExam(types, seed = (Math.random() * 2 ** 32) >>> 0, n = 10) {
  seed >>>= 0;
  const r = rngFrom(seed);
  const pool = types.filter((t) => EXAM_TYPES.includes(t));
  const order = [];
  while (order.length < n) order.push(...shuffle(r, pool));
  return order.slice(0, n).map((t, i) => {
    const p = generate(t, ri(r, 1, 4), (seed + i * 7919) >>> 0);
    return { p, exam: toExam(p, r), gen: { exam_seed: seed, types: types.slice(), n, i } };
  });
}
/** Rebuild a logged problem from its generator parameters: a play gen {type, d, seed} or an exam gen {exam_seed, types, n, i}. */
export function regenerate(gen) {
  if (gen && gen.exam_seed != null) { const it = makeExam(gen.types, gen.exam_seed, gen.n)[gen.i]; return it; }
  return { p: generate(gen.type, gen.d, gen.seed) };
}
export function gradeExam(item, chosen) { return sameSet(chosen || [], item.exam.correct); }
export const starsFor = (firstTry, n = 5) => (firstTry >= n - 1 ? 3 : firstTry >= 2 ? 2 : 1);
