/* Prediction labs for RL Theory. Each lab: predict first, then compute. Pure JS, SVG charts. */
(function () {
  const LABS = window.LABS = window.LABS || [];
  const W = 640, H = 260, P = { l: 52, r: 14, t: 14, b: 34 };
  const svg = (inner, label) => `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${label}">${inner}</svg>`;

  /* ---------- Lab: value iteration on a trading MDP with costs ---------- */
  // State = (signal level i, current position p in {-1,0,1}); action = next position. Reward = position * signal - cost * |trade|.
  // The signal is an AR(1) on a grid (transition weights from the normal density, normalised).
  function tradingMDP(rho, cost, m) {
    const z = Array.from({ length: m }, (_, i) => -2 + 4 * i / (m - 1)), sd = Math.sqrt(1 - rho * rho);
    const T = z.map(x => { const w = z.map(y => Math.exp(-0.5 * ((y - rho * x) / sd) ** 2)), s = w.reduce((a, b) => a + b, 0); return w.map(v => v / s); });
    return { z, T, m, r: (i, p, a) => a * z[i] - cost * Math.abs(a - p) };
  }
  function solve(M, gamma) {
    const { T, m, r } = M, zero = () => Array.from({ length: m }, () => [0, 0, 0]);
    const cont = V => T.map(row => [0, 1, 2].map(a => row.reduce((s, w, j) => s + w * V[j][a], 0)));   // E[V(next signal, position a)]
    const qOf = V => { const C = cont(V); return (i, p, a) => r(i, p - 1, a - 1) + gamma * C[i][a]; };
    const greedy = V => { const q = qOf(V); return V.map((_, i) => [0, 1, 2].map(p => [0, 1, 2].reduce((b, a) => q(i, p, a) > q(i, p, b) + 1e-12 ? a : b, p))); };
    const same = (A, B) => A.every((x, i) => x.every((v, p) => v === B[i][p]));
    // optimum: value iteration to numerical convergence
    let V = zero(), k = 0;
    for (; k < 200000; k++) { const q = qOf(V), N = V.map((_, i) => [0, 1, 2].map(p => Math.max(q(i, p, 0), q(i, p, 1), q(i, p, 2)))); let d = 0; N.forEach((x, i) => x.forEach((v, p) => d = Math.max(d, Math.abs(v - V[i][p])))); V = N; if (d * gamma / (1 - gamma) < 1e-9) break; }
    const Vs = V, pi = greedy(Vs), qs = qOf(Vs); let scale = 0; Vs.forEach(x => x.forEach(v => scale = Math.max(scale, Math.abs(v))));
    // An action counts as optimal when it loses less than 1e-7 of the value scale, so ties do not matter.
    const optimal = G => G.every((x, i) => x.every((a, p) => Vs[i][p] - qs(i, p, a) < 1e-7 * scale));
    V = zero(); const err = []; let lastBad = -1, tol = null;
    for (let j = 0; ; j++) {
      let e = 0; V.forEach((x, i) => x.forEach((v, p) => e = Math.max(e, Math.abs(v - Vs[i][p])))); err.push(e / scale);
      if (!optimal(greedy(V))) lastBad = j;
      if (tol === null && e <= 0.01 * scale) tol = j;
      if (tol !== null && j >= tol) break;
      const q = qOf(V); V = V.map((_, i) => [0, 1, 2].map(p => Math.max(q(i, p, 0), q(i, p, 1), q(i, p, 2))));
    }
    const hold = [0, 1, 2].map(p => pi.filter(x => x[p] === p).length);
    return { err, policyAt: lastBad + 1, valueAt: tol, pi, hold };
  }
  LABS.push({
    id: "rlt-lab-vi", module: "rlt-mdp",
    title: "Value iteration on a trading problem: when is the policy already right?",
    question: "You hold −1, 0 or +1 unit of one asset. The state is a mean-reverting signal (33 levels between −2 and 2) and your current position; each period you choose the new position and earn new position × signal minus a cost per unit traded. Value iteration starts from <i>V</i> = 0. By the contraction bound it needs at most log(100)/log(1/γ) sweeps before the values are within 1% of the optimum, and usually close to that many. <b>Predict how many sweeps are needed before the greedy policy is optimal in every state and stays optimal (up to the 1% point).</b>",
    unit: "sweeps", guessLabel: "Your predicted sweeps until the policy is optimal",
    params: [
      { k: "gamma", label: "Discount factor γ", min: 0.8, max: 0.99, step: 0.01, value: 0.95 },
      { k: "rho", label: "Signal persistence ρ", min: 0, max: 0.98, step: 0.02, value: 0.9 },
      { k: "cost", label: "Cost per unit traded", min: 0, max: 3, step: 0.1, value: 1 }
    ],
    run(p) {
      const M = tradingMDP(p.rho, p.cost, 33), s = solve(M, p.gamma), n = s.err.length - 1, lo = -2.2, hi = 0.1;
      const X = v => P.l + v / Math.max(n, 1) * (W - P.l - P.r), Y = e => { const v = Math.max(lo, Math.log10(e)); return H - P.b - (v - lo) / (hi - lo) * (H - P.t - P.b); };
      let g = `<line x1="${P.l}" y1="${H - P.b}" x2="${W - P.r}" y2="${H - P.b}" class="ax"/><line x1="${P.l}" y1="${P.t}" x2="${P.l}" y2="${H - P.b}" class="ax"/>`;
      for (const [e, t] of [[1, "100%"], [0.1, "10%"], [0.01, "1%"]]) g += `<text x="${P.l - 6}" y="${Y(e) + 4}" class="tk" text-anchor="end">${t}</text>`;
      for (let i = 0; i <= 4; i++) g += `<text x="${X(n * i / 4)}" y="${H - P.b + 16}" class="tk" text-anchor="middle">${Math.round(n * i / 4)}</text>`;
      g += `<text x="${(W + P.l) / 2}" y="${H - 4}" class="al" text-anchor="middle">Sweeps of value iteration</text><text x="12" y="${(H - P.b + P.t) / 2}" class="al" text-anchor="middle" transform="rotate(-90 12 ${(H - P.b + P.t) / 2})">Value error (log scale)</text>`;
      const path = s.err.map((e, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(e).toFixed(1)).join(" "), k = Math.min(s.policyAt, n), right = X(k) > W * 0.62;
      const mark = `<line x1="${X(k)}" x2="${X(k)}" y1="${P.t}" y2="${H - P.b}" class="ref"/><text x="${X(k) + (right ? -5 : 5)}" y="${P.t + 12}" class="vl" text-anchor="${right ? "end" : "start"}">policy optimal from sweep ${s.policyAt}</text>`;
      const band = q => { const z = M.z.filter((_, i) => s.pi[i][q] === q); return z.length ? `${z[0].toFixed(2)} to ${z[z.length - 1].toFixed(2)}` : "none"; };
      return {
        actual: s.policyAt,
        chart: svg(g + `<path d="${path}" class="curve"/>` + mark, "Value error per sweep, with the sweep at which the policy becomes optimal"),
        detail: `The greedy policy is optimal from sweep ${s.policyAt}, when the value error was still ${(s.err[k] * 100).toFixed(0)}%; the values come within 1% only at sweep ${s.valueAt}. Each sweep multiplies the distance to V* by at most γ (the contraction). Most of the remaining error is a common shift that does not change which action is best. What the policy needs is the value of tomorrow's position relative to another position, and that settles on the time scale of the signal and the cost, not of 1/(1−γ). The optimal policy has a no-trade band: from flat, stay flat for signals ${band(1)}; when long, stay long for signals ${band(2)}. Try ρ = 0 (the signal does not persist), then ρ = 0.98 with a high cost.`
      };
    }
  });
  /* ---------- shared helpers for the labs below ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(u) { return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); }
  // series: {pts:[[x,y]...], cls, name}; ticks: [[value, text]...]
  function plot(o) {
    const X = v => P.l + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - P.l - P.r), Y = v => H - P.b - (v - o.y[0]) / (o.y[1] - o.y[0]) * (H - P.t - P.b);
    let g = `<line x1="${P.l}" y1="${H - P.b}" x2="${W - P.r}" y2="${H - P.b}" class="ax"/><line x1="${P.l}" y1="${P.t}" x2="${P.l}" y2="${H - P.b}" class="ax"/>`;
    if (!o.log && o.y[0] < 0 && o.y[1] > 0) g += `<line x1="${P.l}" y1="${Y(0)}" x2="${W - P.r}" y2="${Y(0)}" class="ax" stroke-dasharray="2 4"/>`;
    for (const [v, t] of o.xt) g += `<text x="${X(v)}" y="${H - P.b + 16}" class="tk" text-anchor="middle">${t}</text>`;
    for (const [v, t] of o.yt) g += `<text x="${P.l - 6}" y="${Y(v) + 4}" class="tk" text-anchor="end">${t}</text>`;
    g += `<text x="${(W + P.l) / 2}" y="${H - 4}" class="al" text-anchor="middle">${o.xl}</text><text x="12" y="${(H - P.b + P.t) / 2}" class="al" text-anchor="middle" transform="rotate(-90 12 ${(H - P.b + P.t) / 2})">${o.yl}</text>`;
    for (const s of o.series) {
      g += `<path d="${s.pts.map((q, i) => (i ? "L" : "M") + X(q[0]).toFixed(1) + " " + Y(Math.max(o.y[0], Math.min(o.y[1], q[1]))).toFixed(1)).join(" ")}" class="${s.cls}" fill="none"/>`;
      if (s.at) g += `<text x="${X(s.at[0])}" y="${Y(s.at[1])}" class="vl" text-anchor="${s.anchor || "start"}">${s.name}</text>`;
    }
    return svg(g, o.label);
  }
  const lin = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => { const v = a + (b - a) * i / n; return [v, f(v)]; });

  /* ---------- Lab: how loose is the crude sample-complexity bound? ---------- */
  function twoState(g, p1, p2) {   // optimal Q of the running example with P(h|w,b)=p1, P(h|h,a)=p2
    let w = 0, h = 0, Q;
    // policy enumeration: four 2x2 linear systems, exact
    let best = null;
    for (const aw of [0, 1]) for (const ah of [0, 1]) {
      const rw = aw ? 0 : 0.3, rh = ah ? 0.6 : 1, pw = aw ? p1 : 0, ph = ah ? 1 : p2;   // probability of moving to h
      const a = 1 - g * (1 - pw), b = -g * pw, c = -g * (1 - ph), d = 1 - g * ph, D = a * d - b * c, x = (rw * d - b * rh) / D, y = (a * rh - c * rw) / D;
      if (!best || x + y > best[0] + best[1]) best = [x, y];
    }
    [w, h] = best;
    Q = [0.3 + g * w, g * (p1 * h + (1 - p1) * w), 1 + g * (p2 * h + (1 - p2) * w), 0.6 + g * h];
    return Q;
  }
  LABS.push({
    id: "rlt-lab-sample", module: "rlt-sample",
    title: "Planning in an estimated model: how loose is the crude bound?",
    question: "The running example has two states and two actions, with rewards in [0, 1]. Two of the four state-action pairs have random transitions (true probabilities 0.5 and 0.8); the other two are deterministic. You draw <i>N</i> next states for every state-action pair, estimate the transition probabilities, and solve the estimated MDP exactly. The Hoeffding argument, applied to the fixed vector <i>V</i>* with a union bound over the four pairs, gives max|<i>Q</i>* − estimated <i>Q</i>*| ≤ γ/(1−γ)² · √(log(8/δ)/(2<i>N</i>)) with probability 1 − δ, δ = 0.05. <b>Predict how many times larger this bound is than the actual 95% quantile of the error.</b>",
    unit: "times", guessLabel: "Your predicted ratio: bound / actual 95% error",
    params: [
      { k: "gamma", label: "Discount factor γ", min: 0.5, max: 0.98, step: 0.02, value: 0.9 },
      { k: "logN", label: "Samples per pair N = 10^x, x", min: 1.5, max: 5, step: 0.5, value: 3 }
    ],
    run(p) {
      const g = p.gamma, Qs = twoState(g, 0.5, 0.8), u = rng(7), z = gauss(u), M = 2000;
      const draw = (n, q) => { if (n <= 400) { let c = 0; for (let i = 0; i < n; i++) c += u() < q; return c / n; } return Math.min(1, Math.max(0, q + Math.sqrt(q * (1 - q) / n) * z())); };
      const q95 = n => { const e = []; for (let i = 0; i < M; i++) { const Q = twoState(g, draw(n, 0.5), draw(n, 0.8)); e.push(Math.max(...Q.map((v, k) => Math.abs(v - Qs[k])))); } e.sort((a, b) => a - b); return e[Math.floor(0.95 * M)]; };
      const bound = n => g / (1 - g) ** 2 * Math.sqrt(Math.log(8 / 0.05) / (2 * n));
      const xs = [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], act = xs.map(x => [x, Math.log10(q95(Math.round(10 ** x)))]), bd = xs.map(x => [x, Math.log10(bound(Math.round(10 ** x)))]);
      const i = xs.indexOf(p.logN), a = 10 ** act[i][1], b = 10 ** bd[i][1], lo = Math.floor(Math.min(...act.map(v => v[1]))), hi = Math.ceil(Math.max(...bd.map(v => v[1])));
      const vmax = Math.max(...Qs), sg = v => v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toPrecision(2), yt = []; for (let k = lo; k <= hi; k++) yt.push([k, k >= 0 ? String(10 ** k) : (10 ** k).toFixed(-k)]);
      return {
        actual: b / a,
        chart: plot({ x: [1.5, 5], y: [lo, hi], xt: [[2, "100"], [3, "1,000"], [4, "10,000"], [5, "100,000"]], yt, xl: "Samples per pair N (log scale)", yl: "Error in Q (log scale)", label: "Actual error and bound against the number of samples", log: true,
          series: [{ pts: bd, cls: "ref", name: "bound", at: [3.6, bd[4][1] + 0.25] }, { pts: act, cls: "curve", name: "actual 95% error", at: [3.6, act[4][1] + 0.25] }, { pts: [[p.logN, lo], [p.logN, hi]], cls: "ax", name: "" }] }),
        detail: `At N = ${Math.round(10 ** p.logN).toLocaleString("en-US")} the actual 95% error is ${sg(a)} and the bound is ${sg(b)}; the largest optimal value is ${vmax.toFixed(2)}.${b > 1 / (1 - g) ? " The bound exceeds the whole range of values, 1/(1−γ), so here it says nothing." : ""} Both fall like 1/√N, so the ratio hardly changes with N, but it grows as γ rises. The bound charges for the worst case three times: a next-state value that swings over the full range 1/(1−γ), the same error at every step of the horizon, and a union over all pairs. In this problem V* differs by ${Math.abs((Qs[2] > Qs[3] ? Qs[2] : Qs[3]) - Math.max(Qs[0], Qs[1])).toFixed(2)} between the two states, against the range 1/(1−γ) = ${+(1 / (1 - g)).toFixed(1)} that the bound allows for. The variance argument of the last lesson of this module closes part of that gap.${p.logN > 2.6 ? " (For N above 400 the estimated frequencies are drawn from the normal approximation.)" : ""}`
      };
    }
  });

  /* ---------- Lab: softmax policy gradient from a bad start ---------- */
  LABS.push({
    id: "rlt-lab-pg", module: "rlt-pg",
    title: "Softmax policy gradient from a bad start",
    question: "One state, two actions, exact gradients, no noise. The good action earns Δ more than the bad one. The softmax policy starts with probability 1/<i>k</i> on the good action. Gradient ascent changes the difference of the two parameters by 2ηΔ·<i>p</i>(1−<i>p</i>) per step, where <i>p</i> is the current probability of the good action. The natural gradient with the same step size changes it by ηΔ. <b>Predict how many times more steps the plain gradient needs than the natural gradient to bring the good action to probability 0.9.</b>",
    unit: "times", guessLabel: "Your predicted ratio of steps, plain / natural",
    params: [
      { k: "k", label: "Starting probability of the good action is 1 in k; k", min: 2, max: 500, step: 1, value: 100 },
      { k: "eta", label: "Step size η", min: 0.1, max: 1, step: 0.1, value: 0.5 },
      { k: "delta", label: "Reward gap Δ", min: 0.05, max: 1, step: 0.05, value: 0.2 }
    ],
    run(p) {
      const c = p.eta * p.delta, d0 = -Math.log(p.k - 1), sig = d => 1 / (1 + Math.exp(-d)), pts = [[0, 1 / p.k]], npts = [[0, 1 / p.k]];
      let d = d0, n = 0, half = null; const lg = x => Math.log10(1 + x);
      while (sig(d) < 0.9) { const q = sig(d); d += 2 * c * q * (1 - q); n++; if (half === null && sig(d) >= 0.5) half = n; if (n < 200 || n % Math.ceil(n / 100) === 0 || sig(d) >= 0.9) pts.push([lg(n), sig(d)]); }
            let e = d0, m = 0; while (sig(e) < 0.9) { e += c; m++; npts.push([lg(m), sig(e)]); }
      const top = Math.ceil(lg(n) * 10) / 10, xt = []; for (let k = 0; k <= top; k++) xt.push([lg(k ? 10 ** k : 0), k ? (10 ** k).toLocaleString("en-US") : "0"]);
      return {
        actual: n / m,
        chart: plot({ x: [0, top], y: [0, 1], xt: xt.filter(t => t[0] <= top), yt: [[0, "0"], [0.5, "0.5"], [0.9, "0.9"]], xl: "Steps (log scale)", yl: "Probability of good action", label: "Probability of the good action during training, plain and natural gradient",
          series: [{ pts: npts, cls: "ref2", name: "natural", at: [Math.max(0.02, npts[Math.floor(npts.length / 2)][0] - 0.05), npts[Math.floor(npts.length / 2)][1] + 0.05], anchor: "end" }, { pts, cls: "curve", name: "plain", at: [lg(n) - 0.02, 0.8], anchor: "end" }] }),
        detail: `Plain gradient: ${n.toLocaleString("en-US")} steps${p.k > 2 ? `, of which ${half.toLocaleString("en-US")} ${half === 1 ? "is" : "are"} spent getting from 1/${p.k} to 1/2` : " (the start is already at 1/2)"}. Natural gradient: ${m.toLocaleString("en-US")} steps. The plain gradient is weighted by p(1−p): an action that is almost never chosen gets almost no gradient, however good it is, so from a small 1/k the escape takes about k/(2ηΔ) steps, linear in k. The natural gradient removes that weight, and its time grows only like log k. Changing η or Δ rescales both counts and leaves the ratio almost the same (up to rounding when the counts are small). With sampled rather than exact gradients the plain version is worse still: the good action must be drawn before it can be reinforced.`
      };
    }
  });

  /* ---------- Lab: the surrogate against the truth ---------- */
  LABS.push({
    id: "rlt-lab-npg", module: "rlt-npg",
    title: "Surrogate or truth: how far can the policy move?",
    question: "Running example, starting in state <i>h</i>. In <i>w</i>: <i>a</i> pays 0.3 and stays in <i>w</i>; <i>b</i> pays 0 and moves to <i>h</i> with probability 0.5. In <i>h</i>: <i>a</i> pays 1 and falls to <i>w</i> with probability 0.2; <i>b</i> pays 0.6 and stays in <i>h</i>. The current policy always plays <i>b</i>. The candidate always plays <i>a</i>. The surrogate of TRPO and PPO keeps the state distribution of the current policy, and from there it says that moving towards the candidate is an improvement. Play the mixture: <i>a</i> with probability α, <i>b</i> with probability 1 − α, independently at each step. <b>Predict the true change of the value of <i>h</i>, V(mixture) − V(current).</b> The current value is 0.6/(1−γ).",
    unit: "value", guessLabel: "Your predicted true change in value (can be negative)",
    params: [
      { k: "alpha", label: "Mixing weight α", min: 0.05, max: 1, step: 0.05, value: 1 },
      { k: "gamma", label: "Discount factor γ", min: 0.5, max: 0.98, step: 0.02, value: 0.9 }
    ],
    run(p) {
      const g = p.gamma;
      const V = al => {   // value of h under the mixture; state order w, h
        const rw = 0.3 * al, rh = al + 0.6 * (1 - al), pw = 0.5 * (1 - al), ph = 0.8 * al + (1 - al);
        const a = 1 - g * (1 - pw), b = -g * pw, c = -g * (1 - ph), d = 1 - g * ph; return (a * rh - c * rw) / (a * d - b * c);
      };
      const V0h = V(0), V0w = 0.5 * g * V0h / (1 - 0.5 * g), adv = 1 + g * (0.8 * V0h + 0.2 * V0w) - V0h, advW = 0.3 - (1 - g) * V0w, slope = adv / (1 - g);   // from h, "always b" stays in h
      const f = al => V(al) - V0h, pts = lin(0, 1, 100, f), sur = lin(0, 1, 1, al => al * slope), all = [...pts, ...sur].map(q => q[1]);
      const lo = Math.min(0, ...all) * 1.1 - 0.02, hi = Math.max(0, ...all) * 1.15 + 0.02, best = pts.reduce((b, q) => q[1] > b[1] ? q : b), t = f(p.alpha);
      const step = (hi - lo) / 4, yt = [0, 1, 2, 3, 4].map(i => [lo + i * step, (lo + i * step).toFixed(2)]);
      return {
        actual: t,
        chart: plot({ x: [0, 1], y: [lo, hi], xt: [[0, "0"], [0.25, "0.25"], [0.5, "0.5"], [0.75, "0.75"], [1, "1"]], yt, xl: "Mixing weight α", yl: "Change in value of h", label: "Surrogate and true change in value against the mixing weight",
          series: [{ pts: sur, cls: "ref", name: "surrogate", at: [0.7, 0.7 * slope + (hi - lo) * 0.09], anchor: "end" }, { pts, cls: "curve", name: "truth", at: [0.62, f(0.62) - (hi - lo) * 0.09], anchor: "start" }, { pts: [[p.alpha, lo], [p.alpha, hi]], cls: "ax", name: "" }] }),
        detail: `The surrogate predicts ${(p.alpha * slope).toFixed(3)}; the truth is ${t.toFixed(3)}. ${best[0] >= 1 ? `The best mixture is the candidate itself (α = 1), which gains ${best[1].toFixed(3)}.` : best[0] > 0 ? `The best mixture has α ≈ ${best[0].toFixed(2)} and gains ${best[1].toFixed(3)}.` : "No mixture improves on the current policy."} The two curves share their slope at α = 0, which is the policy gradient. After that the truth falls below the surrogate, because playing a sends the process to state w, where the current policy never goes. There the candidate stays for ever and collects 0.3, and the advantage of a over the current policy is ${advW.toFixed(3)} per step, against ${adv.toFixed(3)} in h${advW < 0 ? ": in w, switching to a loses" : ": in w, switching to a still gains, but less"}. The surrogate never sees w. The gap grows like α² at first, with a factor that grows as γ approaches 1. This is the error that the KL limit of TRPO and the clipping or penalty of PPO keep small. Trading reading: a backtest on the states the current book visits says little about the states a very different book would visit.`
      };
    }
  });

  /* ---------- Lab: UCB for choosing among strategies ---------- */
  LABS.push({
    id: "rlt-lab-bandit", module: "rlt-bandit",
    title: "UCB on trading strategies: how fast does it find the good one?",
    question: "You have <i>K</i> strategies. One has the annual Sharpe ratio you choose; the others have zero. Daily returns are independent and normal, scaled to volatility 1. Each day you run one strategy and see only its return. UCB runs the one with the largest mean + √(2 log <i>T</i>/<i>n</i>), where <i>n</i> is the number of days it has been run and <i>T</i> the total number of days (252 a year). <b>Predict the percentage of all days on which UCB runs the good strategy</b> (choosing at random gives 100/<i>K</i>).",
    unit: "%", guessLabel: "Your predicted share of days on the good strategy, %",
    params: [
      { k: "sharpe", label: "Annual Sharpe ratio of the good strategy", min: 0.5, max: 6, step: 0.5, value: 1.5 },
      { k: "K", label: "Number of strategies K", min: 2, max: 10, step: 1, value: 5 },
      { k: "years", label: "Years", min: 1, max: 20, step: 1, value: 10 }
    ],
    run(p) {
      const T = 252 * p.years, K = p.K, mu = p.sharpe / Math.sqrt(252), R = Math.max(60, Math.min(300, Math.round(Math.min(4e6 / (T * K), 8e5 / T)))), z = gauss(rng(11)), G = 60, every = T / G;
      const sim = bonus => {
        const path = new Float64Array(G + 1), tot = []; let zero = 0;
        for (let r = 0; r < R; r++) {
          const n = new Float64Array(K), s = new Float64Array(K), good = r % K; let c = 0, k = 1;
          for (let t = 0; t < T; t++) {
            let a = 0, best = -Infinity;
            if (t < K) a = t; else for (let i = 0; i < K; i++) { const v = s[i] / n[i] + bonus / Math.sqrt(n[i]); if (v > best) { best = v; a = i; } }
            n[a]++; s[a] += (a === good ? mu : 0) + z(); if (a === good) c++;
            while (k <= G && t + 1 >= k * every) { path[k] += c / (t + 1) / R; k++; }
          }
          tot.push(c / T); if (c / T < 0.05) zero++;
        }
        path[0] = 1 / K; return { path, mean: tot.reduce((a, b) => a + b, 0) / R, zero: zero / R };
      };
      const U = sim(Math.sqrt(2 * Math.log(T))), F = sim(0), toPts = q => Array.from(q.path, (v, k) => [k * p.years / G, v]);
      const need = 8 * Math.log(T) / (mu * mu), tot = (K - 1) * need, nf = v => Math.round(v).toLocaleString("en-US");
      return {
        actual: 100 * U.mean,
        chart: plot({ x: [0, p.years], y: [0, 1], xt: [0, 0.25, 0.5, 0.75, 1].map(f => [f * p.years, +(f * p.years).toFixed(2)]), yt: [[0, "0"], [0.5, "50%"], [1, "100%"]], xl: "Years", yl: "Share of days on good one", label: "Share of days on the good strategy so far, UCB and greedy",
          series: [{ pts: [[0, 1 / K], [p.years, 1 / K]], cls: "ax", name: "" }, { pts: toPts(F), cls: "ref2", name: "greedy (green)", at: [p.years * 0.98, 0.95], anchor: "end" }, { pts: toPts(U), cls: "curve", name: "UCB (gold)", at: [p.years * 0.98, 0.87], anchor: "end" }] }),
        detail: `Average over ${R} runs: UCB is on the good strategy ${(100 * U.mean).toFixed(0)}% of the days, against ${(100 / K).toFixed(0)}% at random (thin line). Always running the strategy with the best average so far (greedy) gives ${(100 * F.mean).toFixed(0)}% on average, but in ${(100 * F.zero).toFixed(0)}% of runs it is on the good one less than 5% of the time. The regret proof lets each bad strategy be run up to about 8·log(T)/gap² days: here ${nf(need)} days (${(need / 252).toFixed(1)} years)${K > 2 ? `, or ${nf(tot)} days for the ${K - 1} bad ones together` : ""}. ${tot >= T ? `That is longer than the whole experiment (${nf(T)} days), so the guarantee says nothing yet` : `That is shorter than the experiment (${nf(T)} days), so the guarantee has started to bite: it puts the good strategy on at least about ${(100 * (1 - tot / T)).toFixed(0)}% of the days`}. The gap is measured in daily volatility units, and a Sharpe ratio of ${p.sharpe} is only ${mu.toFixed(3)} of those. In practice you observe the paper returns of all strategies every day, which is a much easier problem than a bandit; the bandit view matters when running a strategy is the only way to learn its costs.`
      };
    }
  });

  /* ---------- Lab: trading a decaying signal with quadratic costs (LQR) ---------- */
  function lqTrade(g, rho, kap, lam) {   // V(q,x) = -A q^2/2 + B q x + const; reward x q' - kap q'^2/2 - lam (q'-q)^2/2
    let A = 0; for (let i = 0; i < 100000; i++) { const N = lam * (1 - lam / (kap + lam + g * A)); if (Math.abs(N - A) < 1e-14 * lam) { A = N; break; } A = N; }
    const D = kap + lam + g * A, B = lam / (D - g * rho * lam), rate = 1 - lam / D;
    return { rate, aim: (1 + g * rho * B) / (D - lam) * kap };   // aim as a multiple of the no-cost position x/kap
  }
  LABS.push({
    id: "rlt-lab-lqr", module: "rlt-lqr",
    title: "Trading a decaying signal with quadratic costs",
    question: "One asset. The signal <i>x</i> follows an AR(1) with persistence ρ per day. Each day you see <i>x</i>, choose the position <i>q</i> and earn <i>xq</i> − ½<i>q</i>² − ½λ(change in <i>q</i>)²; you maximise the expected sum discounted by γ per day. Without trading costs you would hold <i>q</i> = <i>x</i> every day. With costs the optimal rule is linear: each day, close a fixed fraction of the gap between your position and an aim position <i>m·x</i>. <b>Predict the multiplier <i>m</i>, in percent</b> (100 means you aim at the no-cost position).",
    unit: "%", guessLabel: "Your predicted aim, % of the no-cost position",
    params: [
      { k: "rho", label: "Signal persistence per day ρ", min: 0, max: 0.99, step: 0.01, value: 0.9 },
      { k: "lam", label: "Trading cost λ (relative to risk)", min: 1, max: 200, step: 1, value: 50 },
      { k: "gamma", label: "Discount factor γ", min: 0.9, max: 0.999, step: 0.001, value: 0.99 }
    ],
    run(p) {
      const s = lqTrade(p.gamma, p.rho, 1, p.lam), z = gauss(rng(5)), sd = Math.sqrt(1 - p.rho * p.rho), n = 150, xs = [], qs = []; let x = 0, q = 0;
      for (let t = -200; t <= n; t++) { x = p.rho * x + sd * z(); q += s.rate * (s.aim * x - q); if (t >= 0) { xs.push([t, x]); qs.push([t, q]); } }
      const hl = s.rate >= 1 ? 0 : Math.log(0.5) / Math.log(1 - s.rate), sh = p.rho > 0 ? Math.log(0.5) / Math.log(p.rho) : 0;
      return {
        actual: 100 * s.aim,
        chart: plot({ x: [0, n], y: [-3, 3], xt: [0, 50, 100, 150].map(v => [v, v]), yt: [[-2, "-2"], [0, "0"], [2, "2"]], xl: "Days", yl: "Position", label: "Simulated no-cost position and optimal position with costs",
          series: [{ pts: xs, cls: "ax", name: "no-cost position (thin)", at: [n * 0.99, 2.75], anchor: "end" }, { pts: qs, cls: "curve", name: "optimal with costs (gold)", at: [n * 0.99, 2.4], anchor: "end" }] }),
        detail: `Aim: ${(100 * s.aim).toFixed(1)}% of the no-cost position. Each day the rule closes ${(100 * s.rate).toFixed(1)}% of the gap to the aim (half-life of the gap ${hl.toFixed(1)} days; ${p.rho > 0 ? `half-life of the signal ${sh.toFixed(1)} days` : "the signal has no memory"}). The two numbers do different jobs. The trading rate depends on cost, risk and γ, and not at all on ρ: it comes from the Riccati equation, which never sees the signal. The aim depends on ρ, because a signal that will be gone before the position is built is not worth chasing in full. Set ρ = 0 and then ρ = 0.99 with the same cost to see the aim move while the rate stays put. This is the one-asset case of trading partially towards an aim (Gârleanu and Pedersen, 2013).`
      };
    }
  });
})();
