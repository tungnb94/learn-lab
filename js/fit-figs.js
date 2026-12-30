/* Small moving stick figures for exercises (used by js/fit.js). Own drawings: a figure is a list of poses; each pose gives the
   hip, the angle of the spine and where hands and feet are, and elbows and knees are solved so that the limbs keep their length.
   LAB_FIGS.svg(key) -> markup; LAB_FIGS.watch(root) starts the ones on screen (tap a figure to stop it; static when the reader
   prefers reduced motion: the first pose faint, the last one solid). */
(function () {
  "use strict";
  const T = 26, ARM = 12, LEG = 15, G = 76, rad = d => d * Math.PI / 180;
  // bend: which of the two solutions is meant: r / l = the joint further right / left, u / d = higher / lower
  function joint(a, b, len, bend) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6;
    if (d > 2 * len) { b[0] = a[0] + dx * 2 * len / d; b[1] = a[1] + dy * 2 * len / d; dx = b[0] - a[0]; dy = b[1] - a[1]; d = 2 * len; }
    const h = Math.sqrt(Math.max(0, len * len - d * d / 4)), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, px = -dy / d * h, py = dx / d * h;
    const A = [mx + px, my + py], B = [mx - px, my - py], i = bend === "r" || bend === "l" ? 0 : 1, big = bend === "r" || bend === "d";
    return (A[i] > B[i]) === big ? A : B;
  }
  const up = (p, t, L) => [p[0] + L * Math.cos(rad(t)), p[1] - L * Math.sin(rad(t))];
  // a body held straight from the feet (or knees) to the shoulders at an angle
  const straight = (foot, t, o) => Object.assign({ p: up(foot, t, 30), t, f1: foot, f2: foot }, o);
  const onKnees = (knee, t, o) => { const f = [knee[0] - 12.8, knee[1] - 7.8]; return Object.assign({ p: up(knee, t, LEG), t, f1: f, f2: f, k1: "d", k2: "d" }, o); };
  const P = (o, x) => Object.assign({}, o, x);
  const stand = { p: [55, 46.2], t: 90, h1: [59, 43], h2: [54, 43], f1: [56, G], f2: [54, G], k1: "r", k2: "r", e1: "l", e2: "l" };
  const F = {};
  const add = (k, poses, o) => { F[k] = Object.assign({ k: poses, s: 1.1 }, o); };
  // ---- squat, lunge
  const sqA = P(stand, { h1: [77, 24], h2: [77, 24], e1: "d", e2: "d" }), sqB = P(sqA, { p: [43, 62], t: 58, h1: [78, 38], h2: [78, 38] }), sqM = P(sqA, { p: [48, 54], t: 73, h1: [78, 31], h2: [78, 31] });
  add("squat", [sqA, sqB]); add("squat15", [sqA, sqB, sqM, sqB]);
  add("wallsquat", [P(sqA, { h1: [78, 28], h2: [78, 28] }), P(sqM, { h1: [78, 32], h2: [78, 32] })], { wall: 79 });
  const atS = { hr1: [6, 2], hr2: [6, 2], e1: "d", e2: "d" };
  add("squatband", [P(stand, atS), P(sqB, atS)].map(x => { x = P(x); delete x.h1; delete x.h2; return x; }), { band: [["f1", "h1"]] });
  const spA = { p: [54, 50], t: 90, f1: [68, G], f2: [40, G], k1: "r", k2: "d", h1: [58, 47], h2: [52, 47], e1: "l", e2: "l" }, spB = P(spA, { p: [54, 63], h1: [58, 60], h2: [52, 60] });
  add("split", [spA, spB]);
  add("splitband", [spA, spB].map(x => { x = P(x, atS); delete x.h1; delete x.h2; return x; }), { band: [["f1", "h1"]] });
  const luA = P(stand, { p: [62, 46.2], f1: [62, G], f2: [61, G], h1: [66, 43], h2: [60, 43], k2: "d" }), luB = P(luA, { p: [51, 62.5], f2: [33, G], h1: [55, 59], h2: [49, 59] });
  add("lunge", [luA, luB]); add("lungewall", [P(luA, { h1: [74, 30], e1: "d" }), P(luB, { h1: [74, 34], e1: "d" })], { wall: 75 });
  add("lungeband", [luA, luB].map(x => { x = P(x, atS); delete x.h1; delete x.h2; return x; }), { band: [["f1", "h1"]] });
  // ---- push
  const pu = { h1: [86, G], h2: [86, G], e1: "l", e2: "l" }, puA = straight([35.4, G], 25.4, pu), puB = straight([35.4, G], 8, pu);
  add("push", [puA, puB]); add("pushband", [puA, puB], { band: [["h1", "s"]] });
  add("kneepush", [onKnees([52, G], 35.8, pu), onKnees([52, G], 11, pu)]);
  const wp = { h1: [91, 27], h2: [91, 27], e1: "d", e2: "d" };
  add("wallpush", [straight([58, G], 78.5, wp), straight([58, G], 65, wp)], { wall: 92 });
  const piA = { p: [60, 49.5], t: -32, n: 6, f1: [46, G], f2: [46, G], h1: [102, G], h2: [102, G], e1: "u", e2: "u", k1: "l", k2: "l" }, piB = P(piA, { p: [66, 53.6], t: -40, n: 22 });
  add("pike", [piA, piB]); add("pikeshort", [piA, P(piA, { p: [62.5, 51], t: -35, n: 12 })]);
  // ---- core
  const pl = { h1: [98, G], h2: [98, G], e1: "d", e2: "d" }, plk = straight([31.3, G], 12.4, pl);
  add("plank", [plk, straight([31.3, G], 12.9, pl)], { hold: 1, s: 1.8 });
  add("kneeplank", [onKnees([46.8, G], 17, pl), onKnees([46.8, G], 17.8, pl)], { hold: 1, s: 1.8 });
  add("planklift", [plk, P(plk, { f1: [32, 60] }), plk, P(plk, { f2: [32, 60] })], { s: .8 });
  add("taps", [puA, P(puA, { h1: [87, 54], e1: "d" }), puA, P(puA, { h2: [87, 54], e2: "d" })], { s: .7 });
  add("sideplank", [P(plk, { h2: [86, 40], e2: "l" }), P(straight([31.3, G], 13, pl), { h2: [86.4, 40], e2: "l" })], { hold: 1, s: 1.8 });
  add("kneesideplank", [P(onKnees([46.8, G], 17, pl), { h2: [86, 40], e2: "l" }), P(onKnees([46.8, G], 17.8, pl), { h2: [86, 40], e2: "l" })], { hold: 1, s: 1.8 });
  const db = { p: [62, 72], t: 180, h1: [36, 48], h2: [38, 48], f1: [77, 57], f2: [76, 58], k1: "u", k2: "u", e1: "l", e2: "l" };
  add("deadbug", [db, P(db, { f1: [91, 68], h2: [13, 67] }), db, P(db, { f2: [91, 68], h1: [13, 67] })]);
  add("deadbugbent", [db, P(db, { f1: [81, 74], h2: [13, 67] }), db, P(db, { f2: [81, 74], h1: [13, 67] })]);
  add("deadbugband", [P(db, { h1: [31, 49], h2: [42, 49] }), P(db, { h1: [31, 49], h2: [42, 49], f1: [91, 68] }), P(db, { h1: [31, 49], h2: [42, 49] }), P(db, { h1: [31, 49], h2: [42, 49], f2: [91, 68] })], { band: [["h1", "h2"]] });
  const quad = { p: [48, 61], t: 20, n: -10, f1: [33, G], f2: [33, G], k1: "d", k2: "d", h1: [73, G], h2: [73, G], e1: "l", e2: "l" };
  add("birddog", [quad, P(quad, { h1: [96, 48], f2: [18.5, 57] }), quad, P(quad, { h2: [96, 48], f1: [18.5, 57] })]);
  add("catcow", [P(quad, { c: 8, n: -55 }), P(quad, { c: -7, n: 30 })], { s: 1.5 });
  // ---- hinge
  const br = { p: [62, 72], t: 180, f1: [84, G], f2: [83, G], k1: "u", k2: "u", h1: [58, G], h2: [58, G], e1: "u", e2: "u" }, brB = P(br, { p: [58.5, 60.5], t: 209, n: -29 });
  add("bridge", [br, brB]); add("bridgeband", [br, brB], { band: [["h1", "p"]] });
  const b1 = [P(br, { f2: [89, 60] }), P(brB, { f2: [84, 47] })];
  add("bridge1", b1); add("bridge1band", b1, { band: [["h1", "p"]] });
  const hiA = P(stand, { p: [53, 46.2], h1: [57, 43], h2: [55, 43] }), hiB = P(hiA, { p: [44, 48.4], t: 18, h1: [69, 64], h2: [67, 64] });
  add("rdlband", [hiA, hiB], { band: [["f1", "h1"]] });
  const neck = { hr1: [-1, -7], hr2: [-1, -7], e1: "r", e2: "r" }, gm = [hiA, hiB].map(x => { x = P(x, neck); delete x.h1; delete x.h2; return x; });
  add("gm", gm); add("gmband", gm, { band: [["f1", "h1"]] });
  const r1 = [hiA, P(hiB, { t: 10, f2: [15, 43], k2: "u", h1: [70, 66], h2: [68, 66] })];
  add("rdl1", r1); add("rdl1band", r1, { band: [["f1", "h1"]] });
  add("rdl1wall", [P(r1[0], { h2: [76, 27], e2: "d" }), P(r1[1], { h2: [91, 36], e2: "d" })], { wall: 92 });
  // ---- pull
  const se = { p: [48, 72], t: 88, f1: [77.5, 71], f2: [77, 71], k1: "u", k2: "u", h1: [72, 52], h2: [71, 52], e1: "l", e2: "l" }, seB = P(se, { t: 96, h1: [53, 57], h2: [52, 57] });
  add("rowseat", [se, seB], { band: [["f1", "h1"]] }); add("towel", [P(se, { h1: [66, 55], h2: [65, 55], t: 92 }), P(seB, { h1: [58, 57], h2: [57, 57] })], { band: [["f1", "h1"]], hold: 1, s: 1.4 });
  add("towel1", [P(se, { h1: [66, 55], h2: [47, 70], t: 92 }), P(seB, { h1: [58, 57], h2: [44, 70] })], { band: [["f1", "h1"]], hold: 1, s: 1.4 });
  const stR = P(stand, { p: [48, 46.2], f1: [52, G], f2: [44, G] }), rA = P(stR, { h1: [71, 26], h2: [70, 26] }), rB = P(stR, { h1: [54, 31], h2: [53, 31] });
  add("rowstand", [rA, rB], { wall: 108, band: [[[108, 26], "h1"]] });
  add("row1", [P(rA, { h2: [46, 43] }), P(rB, { h2: [46, 43] })], { wall: 108, band: [[[108, 26], "h1"]] });
  const kn = { p: [52, 61], t: 90, f1: [37, G], f2: [37, G], k1: "d", k2: "d", e1: "d", e2: "d" };
  add("pulldownkneel", [P(kn, { h1: [68, 18], h2: [67, 18] }), P(kn, { h1: [60, 49], h2: [59, 49], e1: "l", e2: "l" })].map(x => P(x, { e1: "l", e2: "l" })), { wall: 100, band: [[[100, -3], "h1"]] });
  const pdA = P(stR, { h1: [66, 4], h2: [65, 4] }), pdB = P(stR, { h1: [57, 36], h2: [56, 36] });
  add("pulldown", [pdA, pdB], { wall: 100, band: [[[100, -5], "h1"]] });
  add("pulldown1", [P(pdA, { h2: [46, 43] }), P(pdB, { h2: [46, 43] })], { wall: 100, band: [[[100, -5], "h1"]] });
  add("pressseat", [P(se, { t: 90, h1: [54, 46], h2: [53, 46], e1: "d", e2: "d" }), P(se, { t: 90, h1: [51, 23], h2: [50, 23], e1: "r", e2: "r" })].map(x => P(x, { e1: "r", e2: "r" })), { band: [["p", "h1"]] });
  add("press", [P(stand, { h1: [61, 20], h2: [60, 20] }), P(stand, { h1: [57, -3], h2: [56, -3] })].map(x => P(x, { e1: "r", e2: "r" })), { band: [["f1", "h1"]] });
  const fpB = P(stR, { h1: [55, 14], h2: [54, 14] });
  add("facepull", [P(stR, { h1: [71, 17], h2: [70, 17] }), fpB], { wall: 108, band: [[[108, 15], "h1"]] });
  add("faceext", [P(stR, { h1: [71, 17], h2: [70, 17] }), fpB, P(stR, { h1: [52, 3], h2: [51, 3] })], { wall: 108, band: [[[108, 15], "h1"]] });
  const prone = { p: [56, 73], t: 3, n: 4, f1: [27, 74], f2: [27, 74], k1: "u", k2: "u", h1: [105, 73], h2: [104, 73], e1: "u", e2: "u" }, prUp = P(prone, { t: 17, n: 0, f1: [27.5, 65], f2: [28, 66], h1: [102, 56], h2: [101, 57] });
  add("superman", [prone, prUp]); add("supermanpull", [prone, prUp, P(prUp, { h1: [73, 67], h2: [72, 67] }), prUp], { s: .9 });
  // ---- seen from above or from the front (shoulders have a width)
  const top = { p: [60, 46.4], t: 90, f1: [65, 76], f2: [55, 76], k1: "r", k2: "l", e1: "r", e2: "l", h1: [70, 44], h2: [50, 44] }, mat = { w: 7, mat: 1 };
  const LT = P(top, { h1: [91, 21], h2: [29, 21] }), LY = P(top, { h1: [82, 2], h2: [38, 2] }), LW = P(top, { h1: [84, 17], h2: [36, 17], e1: "d", e2: "d" });
  add("raiseT", [top, LT], mat); add("raiseY", [P(top, { h1: [70, -2], h2: [50, -2] }), LY], mat); add("raiseW", [P(LW, { h1: [79, 20], h2: [41, 20] }), LW], mat); add("raiseYTW", [LY, LT, P(LW, { e1: "r", e2: "l" })], Object.assign({ s: 1.3 }, mat));
  add("snowangel", [P(top, { h1: [70, -2], h2: [50, -2] }), LT, top, LT], mat);
  const fr = P(top, { p: [60, 46.2], f1: [65, G], f2: [55, G] });
  add("pullapart", [P(fr, { h1: [70, 24], h2: [50, 24], e1: "d", e2: "d" }), P(fr, { h1: [90, 21], h2: [30, 21], e1: "d", e2: "d" })], { w: 7, band: [["h1", "h2"]] });
  add("armcircle", [[88, 12], [91, 21], [88, 30], [84, 21]].map(([x, y]) => P(fr, { h1: [x, y], h2: [120 - x, y], e1: "d", e2: "d" })), { w: 7, s: .45 });
  add("joints", [-5, 5].map(d => P(fr, { p: [60 + d, 47], h1: [67 + d, 41], h2: [53 + d, 41] })), { w: 7 });
  add("cheststretch", [P(fr, { h1: [90, 14], h2: [50, 44], e1: "u" }), P(fr, { p: [55, 46.6], t: 93, h1: [89, 14], h2: [44, 44], e1: "u" })].map(x => P(x, { h1: [90, 14] })), { w: 7, wall: 91, hold: 1, s: 1.8 });
  add("openbook", [[84, 26], [66, 0], [36, 14]].map(([x, y], i) => P(top, { p: [58, 48], h1: [84, 28], h2: [x, y], e2: i ? "l" : "d", e1: "d", f1: [70, 68], f2: [68, 72], k1: "r", k2: "r" })), mat);
  // ---- moving about, stretches
  const st1 = P(stand, { f1: [67, 62], h2: [68, 30], h1: [47, 40] }), st2 = P(stand, { f2: [67, 62], h1: [68, 30], h2: [47, 40] });
  add("march", [st1, st2], { s: .5 });
  add("walk", [P(stand, { p: [55, 47.5], f1: [66, G], f2: [44, 74], h1: [47, 40], h2: [66, 36] }), P(stand, { f1: [55, G], f2: [57, 70], h1: [56, 43], h2: [57, 43] }), P(stand, { p: [55, 47.5], f2: [66, G], f1: [44, 74], h2: [47, 40], h1: [66, 36] }), P(stand, { f2: [55, G], f1: [57, 70], h1: [57, 43], h2: [56, 43] })], { s: .4, loop: 1 });
  const sw = { p: [54, 40], t: 4, n: 4, f1: [25, 37], f2: [25, 44], k1: "u", k2: "u", e1: "u", e2: "u" };
  add("swim", [P(sw, { h1: [103, 40], h2: [58, 44] }), P(sw, { h1: [82, 60], h2: [78, 18], f1: [25, 44], f2: [25, 37] }), P(sw, { h1: [58, 44], h2: [103, 40] }), P(sw, { h2: [82, 60], h1: [78, 18], f1: [25, 44], f2: [25, 37] })], { s: .5, loop: 1, water: 34 });
  add("quadstretch", [P(stand, { h1: [78, 24], e1: "d", f2: [44, 57], k2: "d", h2: [44, 43] }), P(stand, { h1: [78, 24], e1: "d", f2: [43, 53], k2: "d", h2: [44, 43] })], { wall: 79, hold: 1, s: 1.8 });
  add("hamstretch", [P(se, { t: 62, h1: [74, 62], h2: [73, 62], e1: "u", e2: "u" }), P(se, { t: 38, h1: [77, 68], h2: [76, 68], e1: "u", e2: "u" })], { hold: 1, s: 1.8 });
  add("figure4", [P(db, { f1: [76, 58], f2: [66, 50], h1: [58, 60], h2: [58, 61], e1: "u", e2: "u", k2: "r" }), P(db, { f1: [70, 53], f2: [61, 46], h1: [55, 58], h2: [55, 59], e1: "u", e2: "u", k2: "r" })], { hold: 1, s: 1.8 });
  const child = { p: [42, 66], t: -5, f1: [39, 75], f2: [39, 75], k1: "r", k2: "r", h1: [90, 75], h2: [89, 75], e1: "u", e2: "u" };
  add("child", [child, P(child, { t: -3, p: [42.4, 65.7] })], { hold: 1, s: 2 });
  const hf = { p: [52, 60], t: 90, f1: [72, G], f2: [33, G], k1: "u", k2: "d", h1: [58, 56], h2: [56, 56], e1: "l", e2: "l" };
  add("hipflexor", [hf, P(hf, { p: [57, 61.5], t: 94, h1: [63, 57], h2: [61, 57] })], { hold: 1, s: 1.8 });

  /* ---------- drawing ---------- */
  const lerp = (a, b, u) => typeof a === "number" ? a + (b - a) * u : [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  function mix(A, B, u) {
    const o = {}; for (const k of Object.keys(A)) o[k] = typeof A[k] === "string" ? A[k] : B[k] == null ? A[k] : lerp(A[k], B[k], u);
    for (const k of ["n", "c"]) if (A[k] != null || B[k] != null) o[k] = lerp(A[k] || 0, B[k] || 0, u);
    return o;
  }
  const n1 = v => Math.round(v * 10) / 10, pt = a => n1(a[0]) + " " + n1(a[1]);
  function solve(q, w) {
    const s = up(q.p, q.t, T), nx = Math.sin(rad(q.t)), ny = Math.cos(rad(q.t)), side = (c, d) => [c[0] + nx * d, c[1] + ny * d];
    const hd = up(s, q.t + (q.n || 0), 10), S1 = side(s, w || 0), S2 = side(s, -(w || 0)), H1 = side(q.p, (w || 0) * .55), H2 = side(q.p, -(w || 0) * .55);
    const at = (h, r) => h ? [h[0], h[1]] : [s[0] + r[0], s[1] + r[1]], h1 = at(q.h1, q.hr1), h2 = at(q.h2, q.hr2), f1 = [...q.f1], f2 = [...q.f2];
    const e1 = joint(S1, h1, ARM, q.e1), e2 = joint(S2, h2, ARM, q.e2), k1 = joint(H1, f1, LEG, q.k1), k2 = joint(H2, f2, LEG, q.k2);
    const m = [(q.p[0] + s[0]) / 2 - nx * 2 * (q.c || 0), (q.p[1] + s[1]) / 2 - ny * 2 * (q.c || 0)];
    return { p: q.p, s, hd, h1, h2, f1, f2, a1: `M${pt(S1)}L${pt(e1)}L${pt(h1)}`, a2: `M${pt(S2)}L${pt(e2)}L${pt(h2)}`, l1: `M${pt(H1)}L${pt(k1)}L${pt(f1)}`, l2: `M${pt(H2)}L${pt(k2)}L${pt(f2)}`,
      b: `M${pt(q.p)}Q${pt(m)} ${pt(s)}` + (w ? `M${pt(S1)}L${pt(S2)}M${pt(H1)}L${pt(H2)}` : "") + `M${pt(s)}L${pt(up(s, q.t + (q.n || 0), 5))}` };
  }
  const bandD = (f, j) => (f.band || []).map(([a, b]) => `M${pt(Array.isArray(a) ? a : j[a])}L${pt(j[b])}`).join("");
  const parts = (f, j, cls) => `<g class="${cls || "ff"}"><path class="far" data-p="a2" d="${j.a2}"/><path class="far" data-p="l2" d="${j.l2}"/><path data-p="b" d="${j.b}"/><circle data-p="hd" cx="${n1(j.hd[0])}" cy="${n1(j.hd[1])}" r="5"/><path data-p="l1" d="${j.l1}"/><path data-p="a1" d="${j.a1}"/>${f.band ? `<path class="band" data-p="band" d="${bandD(f, j)}"/>` : ""}</g>`;
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function svg(key, label) {
    const f = F[key]; if (!f) return "";
    const A = solve(f.k[0], f.w), B = solve(f.k[1], f.w);
    const ground = f.mat ? `<rect class="mat" x="40" y="-6" width="40" height="86" rx="4"/>` : f.water ? `<path class="water" d="M4 ${f.water}q7 -5 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0"/>` : `<path class="gnd" d="M4 78.5H116"/>`;
    return `<svg class="fig" viewBox="0 -9 120 92" data-fig="${key}" role="img" aria-label="Minh họa: ${esc(label || key)}">${ground}${f.wall ? `<path class="gnd" d="M${f.wall + 1.5} -7V78.5"/>` : ""}${calm() ? parts(f, A, "ff ghost") + parts(f, B) : parts(f, A)}${f.hold ? `<text x="116" y="0" text-anchor="end">giữ</text>` : ""}</svg>`;
  }
  /* ---------- one clock for every figure on screen ---------- */
  const live = new Set(); let raf = 0, last = 0, io = null;
  function frame(now) {
    raf = 0; for (const el of live) if (!el.isConnected) live.delete(el);
    if (!live.size) return;
    if (now - last > 30) {
      last = now;
      for (const el of live) {
        if (el.dataset.off) continue;
        const f = F[el.dataset.fig], n = f.k.length, seq = f.loop || n > 2 ? n : 2, x = now / 1000 / f.s, i = Math.floor(x) % seq, r = x % 1, v = Math.min(1, r / .8), u = f.loop ? r : v * v * (3 - 2 * v);   // move, then rest a moment in the pose
        const j = solve(mix(f.k[i % n], f.k[(i + 1) % n], u), f.w);
        for (const e of el.querySelectorAll("[data-p]")) { const p = e.dataset.p; if (p === "hd") { e.setAttribute("cx", n1(j.hd[0])); e.setAttribute("cy", n1(j.hd[1])); } else e.setAttribute("d", p === "band" ? bandD(f, j) : j[p]); }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  function watch(root) {
    if (calm() || !window.IntersectionObserver) return;
    if (io) io.disconnect(); live.clear();
    io = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? live.add(e.target) : live.delete(e.target); if (live.size && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: "60px" });
    root.querySelectorAll("svg.fig").forEach(el => { io.observe(el); if (!el.dataset.w) { el.dataset.w = 1; el.addEventListener("click", () => { el.dataset.off ? delete el.dataset.off : el.dataset.off = 1; }); } });
  }
  window.LAB_FIGS = { svg, watch, keys: Object.keys(F), F, solve };
})();
