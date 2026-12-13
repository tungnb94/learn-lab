// Tests for the kids balance game logic (kids/logic.js).  Run:  node tools/test-kids.mjs [perType]
// For every problem type: generate N problems (default 2000) and check that each is solvable and rigorous
// (enumeration of all consistent weights), within its bounds, that the step-by-step solution replays to the
// answer, that the exam form is well formed, and that speech has no raw digits. Also checks the tilt function,
// Đổi / Bỏ cặp on the book-style example, and a bigger weight bound on a sample (rigour beyond 1..20).
// Learner log: a logged problem (play gen / exam gen) regenerates identically, and the helper validator (kids/log-schema.js) accepts real events and refuses bad ones.
import { TYPES, generate, verify, replay, toExam, makeExam, tiltAngle, applySub, applyCancel, enumerate, numValue,
  weightOf, rngFrom, grade, gradeExam, TILT_MAX, isNum, LEVEL, regenerate } from "../kids/logic.js";
import { cleanKidEvent, summarize, KIDS_EV } from "../kids/log-schema.js";
import { numWord, P } from "../kids/voice.js";

const N = +(process.argv[2] || 2000);
let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; if (fails < 40) console.error("FAIL:", msg); } };
const t0 = Date.now();

/* ---- tilt ---- */
for (let i = 0; i < 5000; i++) {
  const a = 1 + Math.floor(Math.random() * 60), b = 1 + Math.floor(Math.random() * 60);
  const t = tiltAngle(a, b);
  ok(a === b ? t === 0 : Math.sign(t) === Math.sign(b - a), `tilt sign ${a} ${b} ${t}`);
  ok(Math.abs(t) <= TILT_MAX, `tilt clamp ${t}`);
  if (a !== b) ok(Math.abs(t) >= 7, "tilt visible");
}
ok(tiltAngle(5, 5) === 0 && tiltAngle(0, 0) === 0, "tilt zero");
ok(tiltAngle(3, 9) > tiltAngle(5, 6), "tilt grows with difference");

/* ---- numbers in words ---- */
ok(numWord(15) === "mười lăm" && numWord(21) === "hai mươi mốt" && numWord(10) === "mười" && numWord(20) === "hai mươi" && numWord(14) === "mười bốn", "numWord");
ok(P("1 ", { k: "star" }).say === "Một ngôi sao", "P digits to words");

/* ---- book-style example: 4♥ = 2★, 4★ = ▲  =>  ▲ = 8♥ ---- */
{
  const w = { heart: 1, star: 2, triangle: 8 };
  const s1 = { L: ["heart", "heart", "heart", "heart"], R: ["star", "star"], rel: "=" };
  const s2 = { L: ["star", "star", "star", "star"], R: ["triangle"], rel: "=" };
  let pan = ["triangle"];
  pan = applySub(s2, pan, "triangle").pan;
  ok(pan.length === 4 && pan.every((t) => t === "star"), "sub triangle->4 stars");
  pan = applySub(s1, pan, "star").pan;
  ok(pan.length === 8 && pan.every((t) => t === "heart"), "sub stars->8 hearts");
  ok(applySub(s1, ["heart", "heart", "heart"], "heart").pan.join() === "star,heart", "reverse sub 2 hearts -> star");
  ok(applySub({ L: ["star"], R: ["heart"], rel: ">" }, ["star"], "star").err === "tilt", "no sub from tilted scale");
  ok(applySub({ L: ["star", "heart"], R: ["star", "circle"], rel: "=" }, ["heart"], "heart").err === "overlap", "no sub before cancel");
  const E = enumerate(["heart", "star", "triangle"], [s1, s2]);
  ok(numValue({ left: ["triangle"], rightBase: [], unit: "heart" }, E) === 8, "enumeration gives 8");
  const c = applyCancel({ L: [14], R: [6, "bird"], rel: "=" }, "#");
  ok(c.L.join() === "8" && c.R.join() === "bird", "cancel numbers 14 | 6+bird -> 8 | bird");
  const c2 = applyCancel({ L: ["star", "heart", "heart"], R: ["triangle", "star"] }, "star");
  ok(c2.L.join() === "heart,heart" && c2.R.join() === "triangle", "cancel pair");
  ok(applyCancel({ L: ["star"], R: ["heart"] }, "star").err, "cancel needs both sides");
  ok(weightOf(["star", 3], w) === 5, "weightOf");
  // bee+bee = 12, 14 = bee + bird  =>  bird = 8
  const s3 = { L: ["bee", "bee"], R: [12], rel: "=" }, s4 = { L: [14], R: ["bee", "bird"], rel: "=" };
  const s4b = { ...s4, R: applySub(s3, s4.R, "bee").pan };
  ok(s4b.R.join() === "6,bird", "bee -> 6");
  const s4c = applyCancel(s4b, "#");
  ok(applySub({ ...s4c, rel: "=" }, ["bird"], "bird").pan.join() === "8", "bird = 8");
}

/* ---- every problem type ---- */
const stats = {};
for (const type of TYPES) {
  const st = stats[type] = { n: 0, answers: {}, maxPan: 0, maxNum: 0, ms: 0 };
  const t1 = Date.now();
  for (let i = 0; i < N; i++) {
    const seed = (i * 2654435761 + type.length * 97) >>> 0, d = i % 5;
    let p;
    try { p = generate(type, d, seed); } catch (e) { ok(false, `${type} generate ${e.message}`); continue; }
    st.n++;
    const v = verify(p);
    ok(v.ok, `${type} d${d} verify ${v.reason}`);
    ok(replay(p).ok, `${type} replay`);
    // determinism
    if (i < 50) ok(JSON.stringify(generate(type, d, seed)) === JSON.stringify(p), `${type} deterministic`);
    // rigour beyond the bound on a sample
    if (i % 25 === 0) { const v2 = verify(p, 30); ok(v2.ok, `${type} verify bound 30: ${v2.reason}`); }
    // bounds
    const pans = [...p.scales, ...(p.extra || []), ...(p.q.options && p.q.kind === "which" ? p.q.options : [])].flatMap((s) => [s.L, s.R]);
    if (p.q.left) pans.push(p.q.left);
    for (const pn of pans) { st.maxPan = Math.max(st.maxPan, pn.length); for (const t of pn) if (isNum(t)) st.maxNum = Math.max(st.maxNum, t); }
    ok(pans.every((pn) => pn.length <= 10), `${type} pan <= 10`);
    if (type === "num10") ok(pans.flat().every((t) => !isNum(t) || t <= 10) && Object.values(p.w).every((x) => x <= 10), "num10 within 10");
    if (type === "num20") ok(pans.flat().every((t) => !isNum(t) || t <= 20) && (pans.flat().some((t) => isNum(t) && t > 10) || p.ans > 10), "num20 uses 11..20");
    if (p.q.kind === "num") ok(p.ans >= 1 && p.ans <= p.q.max, `${type} answer in pad`);
    if (["sub1", "sub2", "multisub", "cancel", "howmany"].includes(type)) ok(p.ans <= 10, `${type} count <= 10`);
    if (type === "transitive") ok(p.ans.length >= 2, "transitive has several correct answers");
    if (type === "order") ok(p.q.kinds.length >= 3, "order >= 3 animals");
    if (type.startsWith("always")) ok(p.scales.length >= 1 && p.scales.length <= 3, "always: 1-3 scales");
    // speech: no raw digits, Vietnamese present
    const says = [p.prompt.say, ...p.steps.filter((s) => s.say).map((s) => s.say)];
    ok(says.every((s) => !/\d/.test(s) && s.length > 2), `${type} speech has digits: ${says.find((s) => /\d/.test(s))}`);
    // grading
    ok(grade(p, p.ans), `${type} grade correct`);
    if (p.q.kind === "num") ok(!grade(p, p.ans + 1), `${type} grade wrong`);
    // exam form
    if (type !== "drag") {
      const ex = toExam(p, rngFrom(seed));
      ok(ex && ex.options.length >= 2 && ex.options.length <= 4 && ex.correct.length >= 1, `${type} exam options`);
      ok(gradeExam({ exam: ex }, ex.correct) && !gradeExam({ exam: ex }, []), `${type} exam grade`);
      if (p.q.kind === "num") ok(ex.options.filter((o) => o.n === p.ans).length === 1 && new Set(ex.options.map((o) => o.n)).size === ex.options.length, `${type} exam numbers unique`);
      if (p.q.kind === "order") ok(new Set(ex.options.map((o) => o.seq.join())).size === ex.options.length, "order exam unique");
      ok(ex.multi === (p.q.kind === "pick" || p.q.kind === "stmt"), `${type} multi flag`);
    }
    const a = JSON.stringify(p.ans); st.answers[a] = (st.answers[a] || 0) + 1;
  }
  st.ms = Date.now() - t1;
  ok(Object.keys(st.answers).length >= 2, `${type} answers vary`);
  ok(LEVEL[type], `${type} has a level`);
}

/* ---- exams ---- */
for (let i = 0; i < 30; i++) {
  const ex = makeExam(["heavier", "balanced", "drag", "howmany", "transitive", "sub1", "sub2", "cancel"], 1000 + i);
  ok(ex.length === 10 && ex.every((it) => it.exam && it.p.type !== "drag"), "exam of 10");
}

/* ---- learner log: a logged problem regenerates exactly, and events pass the helper's checks ---- */
{
  const now = Date.now();
  let n = 0;
  const base = (ev, extra) => ({ id: "t" + (n++).toString(36).padStart(8, "0"), v: 1, t: now - 1000, sid: "testsession", ev, ...extra });
  for (const type of TYPES) for (let k = 0; k < 40; k++) {
    const p = generate(type, k % 5);                       // random seed, as in the game
    const e = base("problem", { mode: "play", level: type, type, world: LEVEL[type].world, round: k % 5, d: p.d, gen: p.gen, run: "r1", sum: summarize(p),
      acts: [{ a: "ans", dt: 1200, v: p.q.kind === "num" ? p.ans + 1 : 0, ok: false }, { a: "hint", dt: 1300, rung: 1, via: "auto", auto: true }, { a: "hint", dt: 4000, rung: 2, via: "button" }],
      wrongs: 1, hints: 1, hint_btn: 1, max_rung: 2, demo: false, ms: 9000, first_ms: 1200, outcome: "solved", first_try: false });
    const c = cleanKidEvent(JSON.parse(JSON.stringify(e)), now);
    ok(!!c.ok, `${type} problem event accepted: ${c.why}`);
    const back = JSON.parse(c.ok || "{}");                 // what the helper stores
    const q = back.gen && regenerate(back.gen).p;
    ok(q && JSON.stringify(q) === JSON.stringify(p), `${type} regenerates from logged gen`);
    ok(q && JSON.stringify(summarize(q)) === JSON.stringify(back.sum), `${type} logged summary matches regenerated problem`);
  }
  for (let k = 0; k < 10; k++) {
    const ex = makeExam(["heavier", "balanced", "howmany", "transitive", "sub1", "sub2", "cancel", "order", "num10", "always1"]);
    for (const it of ex) {
      const back = JSON.parse(JSON.stringify(it.gen)), r = regenerate(back);
      ok(JSON.stringify(r.p) === JSON.stringify(it.p) && JSON.stringify(r.exam) === JSON.stringify(it.exam), "exam item regenerates with the same options");
      ok(JSON.stringify(regenerate(JSON.parse(JSON.stringify(it.p.gen))).p) === JSON.stringify(it.p), "exam problem regenerates from its own gen");
    }
  }
  const good = [base("session_start", { app: "x", device: { w: 1280, h: 800, dpr: 1.5, orient: "landscape-primary", platform: "Android", touch: 10, standalone: false }, voice: { found: true, name: "Tiếng Việt (vi-VN)", available: true, count: 3 }, settings: { voice: true, rate: 0.9, sound: true }, unlock_all: false, stars_total: 0 }),
    base("session_end", { on_ms: 5000, vis_ms: 4000 }), base("visibility_hidden", { on_ms: 1, vis_ms: 1 }), base("level_end", { level: "sub1", world: 2, run: "r1", stars: 3, best_before: 0, rounds: 5, first: 5, hints: 0, ms: 60000, sticker: true }),
    base("exam_end", { run: "e1", exam_seed: 5, types: ["sub1"], score: 7, n: 10, ms: 1, items: [{ type: "sub1", correct: true, ms: 1000, chosen: [1], right: [1] }] }),
    base("unlock", { level: "sub2", via: "stars" }), base("settings_change", { key: "rate", value: 0.8 })];
  for (const e of good) ok(!!cleanKidEvent(e, now).ok, `good ${e.ev} accepted: ${cleanKidEvent(e, now).why}`);
  ok(good.every((e) => KIDS_EV.has(e.ev)), "event names known");
  const badCases = [
    ["unknown event", base("chat", {})], ["bad id", { ...base("unlock", {}), id: "x y" }], ["no version", { ...base("unlock", {}), v: 2 }],
    ["future time", { ...base("unlock", {}), t: now + 10 * 864e5 }], ["old time", { ...base("unlock", {}), t: 5 }], ["string time", { ...base("unlock", {}), t: "1" }],
    ["long string", base("settings_change", { key: "x", value: "a".repeat(201) })], ["bad key", base("unlock", { "a b": 1 })], ["proto key", JSON.parse('{"id":"abcdefgh","v":1,"t":' + now + ',"sid":"ssssss","ev":"unlock","__proto__":{"x":1}}')],
    ["huge number", base("unlock", { n: 1e20 })], ["long array", base("unlock", { a: Array(401).fill(1) })], ["deep", base("unlock", { a: { b: { c: { d: { e: { f: { g: { h: 1 } } } } } } } })],
    ["problem without seed", base("problem", { mode: "play", type: "sub1", acts: [], ms: 1, outcome: "solved", gen: { type: "sub1", d: 1 } })],
    ["problem bad outcome", base("problem", { mode: "play", type: "sub1", acts: [], ms: 1, outcome: "won", gen: { type: "sub1", d: 1, seed: 1 } })],
    ["bad setting key", base("settings_change", { key: "Ten Be", value: 1 })], ["not object", [1, 2]], ["big", base("unlock", { a: Array(400).fill("x".repeat(200)) })],
  ];
  for (const [why, e] of badCases) ok(!cleanKidEvent(e, now).ok, `refuses ${why}`);
}

console.log("type        n     ms   maxPan maxNum  distinct answers");
for (const [t, s] of Object.entries(stats)) console.log(t.padEnd(11), String(s.n).padStart(5), String(s.ms).padStart(6), String(s.maxPan).padStart(6), String(s.maxNum).padStart(6), String(Object.keys(s.answers).length).padStart(8));
console.log(`${checks} checks, ${fails} failures, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fails ? 1 : 0);
