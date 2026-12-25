/* Prediction labs for High-Dimensional Statistics. Each lab: predict first, then compute. Pure JS, SVG charts. */
(function () {
  const LABS = window.LABS = window.LABS || [];

  /* ---------- shared: random numbers ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(u) { let keep = null; return () => { if (keep !== null) { const v = keep; keep = null; return v; } const r = Math.sqrt(-2 * Math.log(1 - u())), a = 2 * Math.PI * u(); keep = r * Math.sin(a); return r * Math.cos(a); }; }
  // chi-square with k >= 1 degrees of freedom (Marsaglia and Tsang; k = 1 is a squared normal)
  function chi2(k, u, z) {
    if (k === 1) { const g = z(); return g * g; }
    const d = k / 2 - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { const x = z(), t = 1 + c * x, v = t * t * t, w = 1 - u(), xx = x * x; if (w < 1 - 0.0331 * xx * xx && v > 0) return 2 * d * v; if (v > 0 && Math.log(w) < 0.5 * x * x + d * (1 - v + Math.log(v))) return 2 * d * v; }
  }

  /* ---------- shared: the normal distribution, from one table ---------- */
  const STEP = 0.005, ZMAX = 10, NZ = Math.round(2 * ZMAX / STEP);
  let lowerTail = null;
  const dens = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function cdfTable() {
    if (lowerTail) return lowerTail;
    lowerTail = new Float64Array(NZ + 1); lowerTail[0] = 7.62e-24;
    for (let i = 1; i <= NZ; i++) { const b = -ZMAX + i * STEP, a = b - STEP; lowerTail[i] = lowerTail[i - 1] + STEP / 6 * (dens(a) + 4 * dens(b - STEP / 2) + dens(b)); }
    return lowerTail;
  }
  // P(g <= x); accurate in the lower tail, so upper tails are taken as cdf(-x)
  function cdf(x) { const t = cdfTable(); if (x <= -ZMAX) return 0; if (x >= ZMAX) return 1; const s = (x + ZMAX) / STEP, i = Math.floor(s), h = (s - i) * STEP, d = dens(-ZMAX + i * STEP); return t[i] + d * h * (1 - (-ZMAX + i * STEP) * h / 2); }
  const powCdf = (x, N) => x <= -ZMAX ? 0 : Math.exp(N * (x < 0 ? Math.log(cdf(x)) : Math.log1p(-cdf(-x))));   // P(max of N independent normals <= x)

  /* ---------- shared: charts ---------- */
  // Narrow screens get a narrower drawing, so that the text stays readable instead of shrinking with the picture.
  const chartW = () => typeof window.innerWidth === "number" && window.innerWidth < 600 ? 360 : 640;
  const nice = (lo, hi, n) => { const raw = (hi - lo) / n, e = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].map(k => k * e).find(v => v >= raw * 0.999), out = []; for (let k = Math.ceil(lo / s - 1e-9); k * s <= hi + 1e-9 * s; k++) out.push([k * s, String(+(k * s).toFixed(6))]); return out; };
  // o: {x:[a,b], y:[a,b], xt, yt:[[value,text]...], xl, yl, label, bars:[[x0,x1,height]...], barName, series:[{pts,cls,name,thin,dots}], marks:[{x,text}]}
  // Names go to a legend above the plot, so no slider position can push a label onto a curve.
  // Thin solid lines come in two colours (ax, ref2); ref2 is drawn dash-dotted so that the two do not differ by colour alone.
  const dash = s => s.cls === "ref2" ? ' style="stroke-dasharray:9 3 2 3"' : "";
  function plot(o) {
    const W = chartW(), l = 50, r = 14, b = 34, plotH = W < 600 ? 210 : 225;
    let lx = l, row = 0, leg = "";
    for (const s of [...o.series, { name: o.barName, box: true }]) {
      if (!s.name) continue;
      const w = 34 + s.name.length * 6.3; if (lx > l && lx + w > W - 4) { lx = l; row++; }
      const y = 12 + row * 16; leg += s.box ? `<rect x="${lx + 6}" y="${y - 9}" width="14" height="10" class="b2" style="opacity:.4"/>` : s.dots ? `<circle cx="${lx + 12}" cy="${y - 4}" r="3.2" class="b1"/>` : `<line x1="${lx}" y1="${y - 4}" x2="${lx + 24}" y2="${y - 4}" class="${s.cls}"${dash(s)}/>`;
      leg += `<text x="${lx + 29}" y="${y}" class="al">${s.name}</text>`; lx += w + 8;
    }
    const top = 16 * (row + 1) + (o.marks && o.marks.length ? 20 : 8), H = top + plotH + b, B = H - b;
    const X = v => l + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - l - r), Y = v => B - (Math.max(o.y[0], Math.min(o.y[1], v)) - o.y[0]) / (o.y[1] - o.y[0]) * plotH;
    let g = leg;
    for (const q of o.bars || []) g += `<rect x="${(X(q[0]) + 0.5).toFixed(1)}" y="${Y(q[2]).toFixed(1)}" width="${Math.max(0.5, X(q[1]) - X(q[0]) - 1).toFixed(1)}" height="${(B - Y(q[2])).toFixed(1)}" class="b2" style="opacity:.4"/>`;
    g += `<line x1="${l}" y1="${B}" x2="${W - r}" y2="${B}" class="ax"/><line x1="${l}" y1="${top}" x2="${l}" y2="${B}" class="ax"/>`;
    if (o.y[0] < 0 && o.y[1] > 0) g += `<line x1="${l}" y1="${Y(0)}" x2="${W - r}" y2="${Y(0)}" class="ax" stroke-dasharray="2 4"/>`;
    for (const [v, t] of o.xt) { const end = X(v) + t.length * 3.4 > W - 2; g += `<text x="${(end ? W - 2 : X(v)).toFixed(1)}" y="${B + 16}" class="tk" text-anchor="${end ? "end" : "middle"}">${t}</text>`; }
    for (const [v, t] of o.yt) g += `<text x="${l - 6}" y="${(Y(v) + 4).toFixed(1)}" class="tk" text-anchor="end">${t}</text>`;
    g += `<text x="${(W + l) / 2}" y="${H - 3}" class="al" text-anchor="middle">${o.xl}</text><text x="11" y="${(B + top) / 2}" class="al" text-anchor="middle" transform="rotate(-90 11 ${(B + top) / 2})">${o.yl}</text>`;
    for (const m of o.marks || []) {
      const x = X(m.x), half = m.text.length * 3.4, tx = Math.max(l + half, Math.min(W - 4 - half, x));
      g += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${top}" y2="${B}" class="ax" stroke-dasharray="1 3"/><text x="${tx.toFixed(1)}" y="${top - 5}" class="vl" text-anchor="middle">${m.text}</text>`;
    }
    for (const s of o.series) g += s.dots ? s.pts.map(q => `<circle cx="${X(q[0]).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="3.2" class="b1"/>`).join("")
      : `<path d="${s.pts.map((q, i) => (i ? "L" : "M") + X(q[0]).toFixed(1) + " " + Y(q[1]).toFixed(1)).join(" ")}" class="${s.cls}"${dash(s)} fill="none"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${o.label}">${g}</svg>`;
  }
  const lin = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => { const v = a + (b - a) * i / n; return [v, f(v)]; });
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const int = v => Math.round(v).toLocaleString("en-US");
  const pct = v => v < 0.1 ? "less than 0.1%" : v < 10 ? v.toFixed(1) + "%" : v.toFixed(0) + "%";

  /* ---------- Lab: the best of N useless signals ---------- */
  const meanMaxCache = {};
  function meanMax(N) {   // E max of N independent N(0,1): integral of 1 - Phi^N over (0, inf) minus integral of Phi^N over (-inf, 0)
    if (meanMaxCache[N]) return meanMaxCache[N];
    let s = 0; for (let i = 0; i <= NZ; i++) { const x = -ZMAX + i * STEP, F = powCdf(x, N), w = i === 0 || i === NZ ? 0.5 : 1; s += Math.abs(x) < 1e-9 ? 0.5 * (1 - F) - 0.5 * F : x > 0 ? w * (1 - F) : -w * F; }
    return meanMaxCache[N] = s * STEP;
  }
  function quantileMax(N, rho, q) {   // equal correlation rho: X_i = sqrt(rho) Z + sqrt(1 - rho) g_i, integrate over Z
    const a = Math.sqrt(rho), b = Math.sqrt(1 - rho), h = 0.2;
    const F = m => { if (!rho) return powCdf(m, N); let s = 0; for (let z = -6; z < 6.1; z += h) s += dens(z) * powCdf((m - a * z) / b, N); return s * h; };
    let lo = -8, hi = 9; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (F(m) < q) lo = m; else hi = m; } return (lo + hi) / 2;
  }
  LABS.push({
    id: "hds-lab-conc", module: "hds-conc",
    title: "The best Sharpe ratio among N useless signals",
    question: "You test <i>N</i> signals on the same <i>Y</i> years of returns. None of them has any predictive power: every true Sharpe ratio is zero. Each estimated annual Sharpe ratio is close to normal with mean 0 and variance 1/<i>Y</i>, and every pair of estimates has the same correlation ρ. You report the best one. <b>Predict the annual Sharpe ratio that the best signal shows on average.</b>",
    unit: "Sharpe ratio", guessLabel: "Your predicted average Sharpe ratio of the best signal",
    params: [
      { k: "logN", label: "Number of signals N = 10^x, x", min: 0.5, max: 5, step: 0.5, value: 3 },
      { k: "years", label: "Years of data Y", min: 1, max: 20, step: 1, value: 5 },
      { k: "rho", label: "Correlation between the estimates ρ", min: 0, max: 0.9, step: 0.1, value: 0.5 }
    ],
    run(p) {
      const N = Math.round(10 ** p.logN), c = Math.sqrt((1 - p.rho) / p.years), y = Math.sqrt(p.years), e = meanMax(N), m = c * e, bound = n => Math.sqrt(2 * Math.log(n) / p.years);
      const at = k => lin(0.5, 5, k, x => x).map(q => { const m = Math.round(10 ** q[0]); return [Math.log10(m), m]; }), xs = at(9), mid = at(18).map(q => [q[0], c * meanMax(q[1])]), hi = xs.map(q => [q[0], quantileMax(q[1], p.rho, 0.95) / y]), lo = xs.map(q => [q[0], quantileMax(q[1], p.rho, 0.05) / y]);
      const a = quantileMax(N, p.rho, 0.05) / y, b = quantileMax(N, p.rho, 0.95) / y, y0 = Math.min(0, lo[0][1]) * 1.05, y1 = Math.max(bound(1e5), hi[9][1]) * 1.04, need = (1 - p.rho) * e * e;
      return {
        actual: m,
        chart: plot({ x: [xs[0][0], 5], y: [y0, y1], xt: [[1, "10"], [2, "100"], [3, "1,000"], [4, "10,000"], [5, "100,000"]], yt: nice(y0, y1, 5), xl: "Number of signals N (log scale)", yl: "Best Sharpe ratio", label: "Average best Sharpe ratio against the number of useless signals, with its 5 to 95 per cent range and the bound",
          marks: [{ x: Math.log10(N), text: `N = ${int(N)}` }],
          series: [{ pts: xs.map(q => [q[0], bound(q[1])]), cls: "ref", name: "bound √(2 log N / Y)" }, { pts: mid, cls: "curve", name: "average best" }, { pts: hi, cls: "ax", name: "5% to 95% of searches" }, { pts: lo, cls: "ax" }] }),
        detail: `The best of ${int(N)} useless signals shows ${m.toFixed(2)} on average, and in nine searches out of ten it lies between ${a.toFixed(2)} and ${b.toFixed(2)}. One useless signal chosen in advance would reach ${m.toFixed(2)} with probability ${pct(100 * cdf(-m * y))}. The bound √(2 log N / Y) is ${bound(N).toFixed(2)}: it needs no independence, so it covers every pattern of correlation, and the average here is ${(100 * m / bound(N)).toFixed(0)}% of it. ${p.rho ? `Correlation ρ = ${p.rho} multiplies the independent value ${(e / y).toFixed(2)} by √(1−ρ) = ${Math.sqrt(1 - p.rho).toFixed(2)}, because the part that all signals share does not help to choose between them.` : "At ρ = 0 the signals are independent, which gives the largest average among equal correlations ρ ≥ 0."} The number of signals matters through √(log N): ten times as many would show ${(c * meanMax(10 * N)).toFixed(2)}. The length of the history matters through 1/√Y: twice as many years would show ${(m / Math.SQRT2).toFixed(2)}. The average best signal shows exactly 1 when Y = ${need < 10 ? need.toFixed(1) : need.toFixed(0)} years${need < 1 ? " (by the formula; so short a history strains the normal approximation)" : ""}. All values are computed by numerical integration, with no simulation. They assume that Y years contain enough periods for the estimates to be close to normal.`
      };
    }
  });

  /* ---------- Lab: the worst portfolio for a sample covariance matrix ---------- */
  function eigenvalues(A, n) {   // all eigenvalues of a symmetric matrix (row-major, overwritten): Householder reduction, then implicit QL
    const d = new Float64Array(n), e = new Float64Array(n), v = new Float64Array(n), w = new Float64Array(n);
    for (let k = 0; k < n - 2; k++) {
      let s = 0; for (let i = k + 1; i < n; i++) { v[i] = A[i * n + k]; s += v[i] * v[i]; }
      const al = v[k + 1] > 0 ? -Math.sqrt(s) : Math.sqrt(s); d[k] = A[k * n + k]; e[k] = al;
      const h = s - al * v[k + 1]; v[k + 1] -= al; if (!(h > 0)) continue;   // reflection I - v v'/h
      w.fill(0); for (let i = k + 1; i < n; i++) { const vi = v[i], o = i * n; let t = A[o + i] * vi; for (let j = k + 1; j < i; j++) { t += A[o + j] * v[j]; w[j] += A[o + j] * vi; } w[i] += t; }
      let q = 0; for (let i = k + 1; i < n; i++) { w[i] /= h; q += w[i] * v[i]; } q /= 2 * h; for (let i = k + 1; i < n; i++) w[i] -= q * v[i];
      for (let i = k + 1; i < n; i++) { const vi = v[i], wi = w[i], o = i * n; for (let j = k + 1; j <= i; j++) A[o + j] -= vi * w[j] + wi * v[j]; }
    }
    if (n > 1) { d[n - 2] = A[(n - 2) * n + n - 2]; e[n - 2] = A[(n - 1) * n + n - 2]; } d[n - 1] = A[(n - 1) * n + n - 1];
    for (let l = 0; l < n; l++) for (let it = 0; it < 60; it++) {
      let m = l; for (; m < n - 1; m++) { const s = Math.abs(d[m]) + Math.abs(d[m + 1]); if (Math.abs(e[m]) <= 1e-15 * s) break; } if (m === l) break;
      let g = (d[l + 1] - d[l]) / (2 * e[l]), r = Math.hypot(g, 1); g = d[m] - d[l] + e[l] / (g + (g >= 0 ? r : -r)); let s = 1, c = 1, p = 0, i = m - 1;
      for (; i >= l; i--) { const f = s * e[i], b = c * e[i]; r = Math.sqrt(f * f + g * g); e[i + 1] = r; if (r === 0) { d[i + 1] -= p; e[m] = 0; break; } s = f / r; c = g / r; g = d[i + 1] - p; r = (d[i] - g) * s + 2 * c * b; p = s * r; d[i + 1] = g + p; g = c * r - b; }
      if (r === 0 && i >= l) continue; d[l] -= p; e[l] = g; e[m] = 0;
    }
    return d.sort();
  }
  function sampleSpectrum(p, n, s, z, zv) {   // non-zero part of the spectrum of X'X/n (n < p: of XX'/n); row t of X is exp(s h_t - s^2) times a N(0, I) vector
    const k = Math.min(p, n), A = new Float64Array(k * k), X = new Float64Array(n * p);
    for (let t = 0; t < n; t++) { const v = Math.exp(s * zv() - s * s) / Math.sqrt(n); for (let j = 0; j < p; j++) X[t * p + j] = v * z(); }
    if (p <= n) {
      let t = 0; for (; t + 3 < n; t += 4) { const a = t * p, b = a + p, c = b + p, d = c + p; for (let i = 0; i < p; i++) { const x = X[a + i], y = X[b + i], v = X[c + i], w = X[d + i], q = i * p; for (let j = 0; j <= i; j++) A[q + j] += x * X[a + j] + y * X[b + j] + v * X[c + j] + w * X[d + j]; } }   // four days at a time, for speed
      for (; t < n; t++) { const o = t * p; for (let i = 0; i < p; i++) { const x = X[o + i], q = i * p; for (let j = 0; j <= i; j++) A[q + j] += x * X[o + j]; } }
    }
    else for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let q = 0; for (let m = 0; m < p; m++) q += X[i * p + m] * X[j * p + m]; A[i * n + j] = q; }
    return eigenvalues(A, k);
  }
  // Average overstatement in %, computed in advance (standard error below 1% of each value; at least 200 samples, many more when volatility varies).
  // One line per p/n = 0.2, 0.4, ..., 2; in it p = 20, 40, ..., 100; for each p the variability 0, 0.1, ..., 0.5.
  const OVER = [
    "96 98 109 127 158 203 101 104 115 139 180 246 102 107 118 146 196 270 104 108 121 152 204 291 105 109 121 152 213 309",
    "143 146 165 196 242 297 153 157 179 218 286 379 156 162 186 232 310 428 158 163 188 238 324 457 158 166 190 247 336 488",
    "182 189 215 254 308 380 196 203 232 282 366 485 200 208 242 304 402 543 203 211 248 319 431 600 204 214 245 323 448 642",
    "217 227 249 297 363 435 236 243 277 347 444 571 239 252 290 370 488 653 243 257 298 379 514 714 246 260 302 402 545 756",
    "251 261 290 343 410 499 268 281 325 397 504 646 279 293 336 431 558 755 279 297 348 455 611 813 287 298 353 468 636 886",
    "279 289 321 379 452 552 307 320 371 450 575 737 312 327 383 484 638 829 316 333 394 515 692 922 322 338 405 538 725 1005",
    "315 327 364 425 513 609 333 346 405 494 616 787 346 364 422 543 719 927 352 371 440 561 766 1002 356 377 450 589 811 1100",
    "327 343 380 444 521 630 363 386 447 541 694 861 374 395 467 598 758 1002 385 409 489 627 831 1110 386 410 494 640 874 1167",
    "370 383 427 491 577 688 405 424 485 590 740 919 411 441 520 643 843 1057 418 447 529 684 902 1179 422 442 539 693 962 1271",
    "394 411 454 521 619 712 425 447 517 632 782 975 438 466 552 698 881 1147 452 476 571 725 961 1236 455 478 584 773 1021 1369"
  ].map(r => r.split(" ").map(Number));
  LABS.push({
    id: "hds-lab-cov", module: "hds-cov",
    title: "How far off is the sample variance of the worst portfolio?",
    question: "You estimate the covariance matrix of <i>p</i> assets from <i>n</i> independent days; the mean is known to be zero. Whatever the true matrix Σ is, look for the portfolio <i>w</i> whose sample variance <i>w</i>ᵀΣ̂<i>w</i> overstates the true variance <i>w</i>ᵀΣ<i>w</i> by the largest percentage. The daily returns are normal, times a volatility that all assets share. The last slider is the standard deviation of the log of that volatility; at 0 the volatility is constant. <b>Predict the average overstatement for the worst portfolio, in percent of the true variance.</b>",
    unit: "%", guessLabel: "Your predicted largest overstatement of variance, %",
    params: [
      { k: "gamma", label: "Assets per day of data p/n", min: 0.2, max: 2, step: 0.2, value: 0.4 },
      { k: "p", label: "Number of assets p", min: 20, max: 100, step: 20, value: 80 },
      { k: "s", label: "Variability of the common volatility", min: 0, max: 0.5, step: 0.1, value: 0 }
    ],
    run(q) {
      const p = q.p, n = Math.round(p / q.gamma), g = p / n, k = Math.min(p, n), cost = n * p * 12 + Math.max(n, p) * k * k / 2 + 1.5 * k ** 3, R = Math.max(2, Math.min(60, Math.floor(1.2e7 / cost)));
      const u = rng(21), z = gauss(u), zv = gauss(rng(22)), top = [], low = [], all = [];
      for (let r = 0; r < R; r++) { const ev = sampleSpectrum(p, n, q.s, z, zv); top.push(ev[k - 1]); low.push(p > n ? 0 : Math.max(0, ev[0])); all.push(...ev); }
      const lp = (1 + Math.sqrt(g)) ** 2, lm = (1 - Math.sqrt(g)) ** 2, mx = Math.max(...top), over = OVER[Math.round(q.gamma * 5) - 1][6 * (p / 20 - 1) + Math.round(q.s * 10)], under = 100 * (1 - mean(low)), cap = Math.max(1.06 * lp, Math.min(1.03 * mx, 2 * lp)), bins = 26, h = cap / bins;
      const cnt = new Array(bins).fill(0); let off = 0; all.forEach(v => { const i = Math.floor(v / h); if (i < bins) cnt[Math.max(0, i)]++; else off++; });
      const bars = cnt.map((c, i) => [i * h, (i + 1) * h, c / (R * p * h)]).filter(b => b[2] > 0), mp = x => Math.sqrt(Math.max(0, (lp - x) * (x - lm))) / (2 * Math.PI * g * x);
      const curve = Array.from({ length: 121 }, (_, i) => { const a = Math.PI * i / 120, x = Math.max(1e-4, lm + (lp - lm) * (1 - Math.cos(a)) / 2); return [x, mp(x)]; });   // finer near both edges
      const peak = Math.max(...bars.map(b => b[2]), ...curve.filter(c => c[0] > h / 2).map(c => c[1])), y1 = Math.min(2.5, 1.08 * peak), cut = bars.some(b => b[2] > y1) || curve.some(c => c[1] > y1), fixed = 100 * Math.sqrt((3 * Math.exp(4 * q.s * q.s) - 1) / n), lim = 100 * (lp - 1);
      return {
        actual: over,
        chart: plot({ x: [0, cap], y: [0, y1], xt: nice(0, cap, 6), yt: nice(0, y1, 4), xl: "Sample variance / true variance", yl: "Density", label: "Histogram of the ratios of sample to true variance along the eigenvectors, with the Marchenko-Pastur curve and the true value 1", bars, barName: `${R} simulated samples`,
          marks: [{ x: 1, text: "truth = 1" }],
          series: [{ pts: curve, cls: "curve", name: cut ? `Marchenko-Pastur (chart cut off at ${+y1.toFixed(2)})` : "Marchenko-Pastur" }] }),
        detail: `The bars show, for p uncorrelated portfolios, sample variance divided by true variance: the eigenvalues of the sample matrix after the true matrix has been divided out. That is why Σ does not matter. Every one of these ratios should be 1. With p = ${p} and n = ${int(n)}, the largest is ${(1 + over / 100).toFixed(2)} on average, an overstatement of ${over}% (computed in advance from many samples). In the ${R} samples drawn for this chart it ranged from ${(100 * (Math.min(...top) - 1)).toFixed(0)}% to ${(100 * (mx - 1)).toFixed(0)}%. ${p > n ? `At the other end some portfolios have a sample variance of exactly zero, because ${int(n)} days cannot span ${p} assets; these ${p - n} zeros are left out of the bars.` : `At the other end, the most understated portfolio shows a variance that is ${under < 99.5 ? under.toFixed(0) : under < 99.95 ? under.toFixed(1) : "more than 99.9"}% too low.`} ${off ? `(${off === 1 ? "One ratio lies" : int(off) + " ratios, over all samples, lie"} beyond the right edge of the chart.) ` : ""}For a portfolio fixed before looking at the data the standard error is ${fixed < 10 ? fixed.toFixed(1) : fixed.toFixed(0)}% of the true variance. ${q.s === 0 ? `With constant volatility the overstatement tends to 2√(p/n) + p/n = ${lim.toFixed(0)}% as p and n grow together. It depends on the ratio alone: move p and keep p/n, and the error of each fixed portfolio shrinks while the worst case does not go away. An optimiser searches among all portfolios, and it is drawn to the understated end.` : `With constant volatility the limit would be 2√(p/n) + p/n = ${lim.toFixed(0)}%, the right end of the curve. The curve is no longer the limit when volatility varies, and the bars move further away from it as the last slider goes up: on a turbulent day all ${p} returns are large together, and such a day can dominate a whole direction of the sample matrix. The correlations are the same as before; only the independence of the sizes of the moves has gone. Compare with the last slider at 0.`}`
      };
    }
  });

  /* ---------- Lab: when does PCA see a factor? ---------- */
  // For Gaussian data and factor direction e1, orthogonal reflections that keep e1 fixed turn X into a bidiagonal matrix with independent chi entries.
  // So X'X/n has the same top eigenvalue and the same first eigenvector coordinate, in law, as the small tridiagonal matrix below. No approximation.
  function spikedDraw(p, n, u, z) {
    const m = Math.min(p, n + 1), D = new Float64Array(m), E = new Float64Array(m);   // squared diagonal and squared superdiagonal, divided by n
    for (let i = 0; i < m; i++) { D[i] = i < n ? chi2(n - i, u, z) / n : 0; E[i] = i < m - 1 ? chi2(p - 1 - i, u, z) / n : 0; }
    return { m, D, E };
  }
  function topSpike(S, ell, start) {   // top eigenvalue, and squared first coordinate of its eigenvector as a residue
    const { m, D, E } = S, d0 = D[0] * (1 + ell); let lo = d0, hi = 0;
    const diag = i => (i ? D[i] : d0) + (i ? E[i - 1] : 0), off2 = i => (i ? D[i] : d0) * E[i];
    for (let i = 0; i < m; i++) hi = Math.max(hi, diag(i) + (i < m - 1 ? Math.sqrt(off2(i)) : 0) + (i ? Math.sqrt(off2(i - 1)) : 0));
    let x = start < hi ? start : hi, best = [hi, 1];
    for (let it = 0; it < 80; it++) {
      let v = diag(m - 1) - x, dv = -1, ok = true;   // backward pivots of T - x and their derivatives
      for (let i = m - 2; i >= 0; i--) { if (v >= 0) { ok = false; break; } const o = off2(i); dv = -1 + o * dv / (v * v); v = diag(i) - x - o / v; }
      if (ok) best = [x, -1 / dv];
      if (!ok || v > 0) lo = x; else hi = x;
      let nx = ok ? x - v / dv : NaN; if (!(nx > lo && nx < hi)) nx = (lo + hi) / 2;
      if (Math.abs(nx - x) < 1e-7 * hi) break; x = nx;
    }
    return best;
  }
  LABS.push({
    id: "hds-lab-pca", module: "hds-pca",
    title: "When does PCA find a weak factor?",
    question: "Returns of <i>p</i> stocks on <i>n</i> independent days, normal, with one factor. Without the factor every portfolio of length 1 would have variance 1. The factor adds ℓ to the variance in the direction of its loading vector <i>v</i>, so the true top eigenvalue is 1 + ℓ. You run PCA and take the first eigenvector <i>v̂</i> of the sample covariance matrix. <b>Predict the average squared overlap (<i>v̂</i>ᵀ<i>v</i>)², in percent</b>: 100 means that PCA finds the loadings exactly, 0 that it finds nothing of them.",
    unit: "%", guessLabel: "Your predicted squared overlap, %",
    params: [
      { k: "ell", label: "Strength of the factor ℓ", min: 0.1, max: 4, step: 0.1, value: 1 },
      { k: "gamma", label: "Stocks per day of data p/n", min: 0.1, max: 2, step: 0.1, value: 0.5 },
      { k: "p", label: "Number of stocks p", min: 50, max: 500, step: 50, value: 200 }
    ],
    run(q) {
      const p = q.p, n = Math.round(p / q.gamma), g = p / n, l = q.ell, R = Math.min(2500, Math.round(160000 / Math.min(p, n))), R0 = Math.max(40, Math.min(150, Math.round(9000 / Math.min(p, n)))), u = rng(31), z = gauss(u), at0 = x => x * x > g ? (1 + x) * (1 + g / x) : (1 + Math.sqrt(g)) ** 2, grid = Array.from({ length: 16 }, (_, i) => 0.25 * (i + 1));
      const lam = grid.map(() => 0), ov = grid.map(() => 0); let L = 0, O = 0;
      for (let r = 0; r < R; r++) { const S = spikedDraw(p, n, u, z), t = topSpike(S, l, 1.02 * at0(l)); L += t[0] / R; O += t[1] / R; if (r < R0) grid.forEach((x, i) => { const s = topSpike(S, x, 1.02 * at0(x)); lam[i] += s[0] / R0; ov[i] += s[1] / R0; }); }   // more samples for the graded number than for the dots
      const th = Math.sqrt(g), edge = (1 + th) ** 2, loc = x => x > th ? (1 + x) * (1 + g / x) : edge, ovl = x => x > th ? (1 - g / (x * x)) / (1 + g / x) : 0, lim = 100 * ovl(l), seen = l > th + 1e-9, at = Math.abs(l - th) < 1e-9;
      const y1 = Math.max(loc(4), ...lam) * 1.04, xt = [0, 1, 2, 3, 4].map(v => [v, String(v)]), marks = [{ x: l, text: `ℓ = ${l}` }], xs = [...lin(0, th, 1, x => x).map(v => v[0]), ...lin(th, 4, 120, x => x).map(v => v[0])], need = p / (l * l);
      const c1 = plot({ x: [0, 4], y: [0, 100], xt, yt: [0, 25, 50, 75, 100].map(v => [v, v + "%"]), xl: "Strength of the factor ℓ", yl: "Squared overlap", label: "Squared overlap of the sample eigenvector with the factor against its strength, limit and simulation", marks,
        series: [{ pts: xs.map(x => [x, 100 * ovl(x)]), cls: "curve", name: "limit for large p, n" }, { pts: grid.map((x, i) => [x, 100 * ov[i]]), dots: true, name: `simulated, p = ${p}` }, { pts: [[th, 0], [th, 100]], cls: "ref", name: `threshold √(p/n) = ${th.toFixed(2)}` }] });
      const c2 = plot({ x: [0, 4], y: [0, y1], xt, yt: nice(0, y1, 5), xl: "Strength of the factor ℓ", yl: "Top eigenvalue", label: "Top sample eigenvalue against the strength of the factor, with the true eigenvalue and the edge of the noise band", marks,
        series: [{ pts: xs.map(x => [x, loc(x)]), cls: "curve", name: "sample, limit" }, { pts: grid.map((x, i) => [x, lam[i]]), dots: true, name: "sample, simulated" }, { pts: [[0, 1], [4, 5]], cls: "ref2", name: "true value 1 + ℓ" }, { pts: [[0, edge], [4, edge]], cls: "ref", name: "edge of the noise" }] });
      return {
        actual: 100 * O,
        chart: c1 + c2,
        detail: `With p = ${p}, n = ${int(n)} the simulated squared overlap is ${pct(100 * O)} (average of ${R} samples); the limit for large p and n is ${lim.toFixed(0)}%. ${at ? `The factor is exactly at the threshold √(p/n) = ${th.toFixed(2)}. In the limit nothing of it is found, but at the threshold the convergence is slow, so finite samples still show something.` : seen ? `The factor is above the threshold √(p/n) = ${th.toFixed(2)}, so in the limit its eigenvalue leaves the noise band, which ends at ${edge.toFixed(2)}. The eigenvector is still tilted, and more stocks and days in the same proportion do not remove the tilt.` : `The factor is below the threshold √(p/n) = ${th.toFixed(2)}. In the limit the top eigenvalue sits at the edge of the noise band, ${edge.toFixed(2)}, with or without the factor, and its eigenvector has nothing to do with the loadings. What remains in the simulation is an effect of finite size; raise p to see it shrink.`} Three variances that are easy to confuse: the sample shows ${L.toFixed(2)} for the first component, the best direction truly has ${(1 + l).toFixed(2)}, and the direction that PCA found truly has about ${(1 + l * O).toFixed(2)}. With these ${p} stocks the factor is above the threshold once n is larger than p/ℓ² = ${int(need)} days${n > need && !at ? ", which holds here" : at ? ", which is where you are" : ""}. Adding stocks that do not load on the factor leaves ℓ unchanged and raises p/n, so it makes the factor harder to find.`
      };
    }
  });

  /* ---------- Lab: the lasso and a composite signal ---------- */
  // Exact lasso path from C = X'X/n and c = X'Y/n, objective |Y - Xb|^2/n + 2 tau |b|_1. Returns the knots [tau, coefficients, active set below this knot]; ends early once stop(active set) is true.
  const work = new Float64Array(64 * 66);   // scratch space for up to 64 variables
  function lassoPath(C, c, P, stop) {
    let tau = 0, first = 0; for (let j = 0; j < P; j++) if (Math.abs(c[j]) > tau) { tau = Math.abs(c[j]); first = j; }
    const act = [first], sg = [Math.sign(c[first])], isIn = new Array(P).fill(false), knots = [[tau, new Array(P).fill(0), [first]]]; isIn[first] = true;
    let last = -1, lastSign = 0;   // variable that entered or left at the last knot; lastSign: its sign if it left
    for (let it = 0; it < 12 * P && tau > 0; it++) {
      const k = act.length, w = k + 2, M = work;   // Gauss-Jordan on C_AA (a, b) = (c_A, s): the coefficients are a - tau b
      for (let a = 0; a < k; a++) { const r = C[act[a]]; for (let q = 0; q < k; q++) M[a * w + q] = r[act[q]]; M[a * w + k] = c[act[a]]; M[a * w + k + 1] = sg[a]; }
      for (let a = 0; a < k; a++) {   // C_AA is positive definite, so no pivoting is needed
        const d = M[a * w + a]; for (let q = a; q < w; q++) M[a * w + q] /= d;
        for (let r = 0; r < k; r++) if (r !== a) { const f = M[r * w + a]; for (let q = a; q < w; q++) M[r * w + q] -= f * M[a * w + q]; }
      }
      let nx = 0, who = -1, sign = 0; const cut = tau * (1 - 1e-10);
      for (let a = 0; a < k; a++) { const t = M[a * w + k] / M[a * w + k + 1]; if (act[a] !== last && t > nx && t < cut) { nx = t; who = a; sign = 0; } }   // coefficient a reaches zero
      for (let j = 0; j < P; j++) {
        if (isIn[j]) continue; let f = c[j], h = 0; for (let a = 0; a < k; a++) { const v = C[j][act[a]]; f -= v * M[a * w + k]; h += v * M[a * w + k + 1]; }   // residual correlation f + tau h
        for (let s = -1; s < 2; s += 2) { const den = s - h; if (Math.abs(den) < 1e-14) continue; const t = f / den; if (t > nx && t < cut && !(j === last && s === lastSign)) { nx = t; who = j; sign = s; } }
      }
      const b = new Array(P).fill(0); for (let a = 0; a < k; a++) b[act[a]] = M[a * w + k] - nx * M[a * w + k + 1];
      if (who >= 0) { if (sign) { last = who; act.push(who); sg.push(sign); isIn[who] = true; } else { last = act[who]; lastSign = sg[who]; b[last] = 0; isIn[last] = false; act.splice(who, 1); sg.splice(who, 1); } }
      tau = nx; knots.push([tau, b, act.slice()]); if (who < 0 || stop && stop(act)) break;
    }
    return knots;
  }
  function compositeSample(n, w, beta, u, z) {   // C and c for n Gaussian rows, drawn directly from the Wishart law (Bartlett factor), so the cost does not depend on n
    const T = new Float64Array(36), V = [], load = [w, w, w, w, Math.sqrt(1 - 4 * w * w), 0], C = [], c = [0, 0, 0, 0, 0];   // composite = w (x1 + ... + x4) + its own noise
    for (let i = 0; i < 6; i++) { for (let j = 0; j < i; j++) T[6 * i + j] = z(); T[7 * i] = Math.sqrt(chi2(n - i, u, z)); }
    for (let i = 0; i < 6; i++) { V.push([0, 0, 0, 0, 0, 0]); for (let j = 0; j <= i; j++) { let s = 0; for (let m = 0; m <= j; m++) s += T[6 * i + m] * T[6 * j + m]; V[i][j] = V[j][i] = s / n; } }   // second moments of (x1..x4, own noise of the composite, noise in Y)
    const dot = (r, a) => { let s = 0; for (let j = 0; j < 6; j++) s += r[j] * a[j]; return s; }, y = [...beta, 0, 1], cross = V.map(r => dot(r, load));
    for (let i = 0; i < 4; i++) { C.push([V[i][0], V[i][1], V[i][2], V[i][3], cross[i]]); c[i] = dot(V[i], y); }
    C.push([cross[0], cross[1], cross[2], cross[3], dot(cross, load)]); c[4] = dot(cross, y);
    return { C, c };
  }
  const exact = a => a.length === 4 && !a.includes(4);   // the active set is {x1, ..., x4}
  LABS.push({
    id: "hds-lab-sparse", module: "hds-sparse",
    title: "Can the lasso tell the signals from their composite?",
    question: "Four independent signals drive returns, with coefficients of size 0.2 and noise variance 1. A fifth variable is a composite of the four: it has correlation <i>w</i> with each of them and no effect of its own. All five have variance 1. You run the lasso on <i>n</i> observations and look at the whole path, from a penalty that removes everything down to zero. <b>Predict in what percentage of samples there is any penalty at all for which the lasso selects exactly the four signals and leaves the composite out.</b>",
    unit: "%", guessLabel: "Your predicted share of samples with an exact selection, %",
    params: [
      { k: "w", label: "Correlation w of the composite with each signal", min: 0, max: 0.48, step: 0.02, value: 0.3 },
      { k: "logn", label: "Observations n = 10^x, x", min: 2, max: 5, step: 0.5, value: 3 },
      { k: "neg", label: "Signals with a negative coefficient", min: 0, max: 2, step: 1, value: 0 }
    ],
    run(q) {
      const beta = [0, 1, 2, 3].map(i => i < q.neg ? -0.2 : 0.2), ns = [2, 2.5, 3, 3.5, 4, 4.5, 5], ic = q.w * (4 - 2 * q.neg);
      const RS = 1500; let shown = null, comp = 0; const share = ns.map((x, i) => { const u = rng(41 + i), z = gauss(u), n = Math.round(10 ** x), R = x === q.logn ? RS : 300; let c = 0; for (let r = 0; r < R; r++) { const s = compositeSample(n, q.w, beta, u, z), k = lassoPath(s.C, s.c, 5, r ? exact : null); if (k.some(v => exact(v[2]))) c++; if (x === q.logn) { if (!r) shown = k; if (k[0][2][0] === 4) comp++; } } return 100 * c / R; });
      const act = share[ns.indexOf(q.logn)], n = Math.round(10 ** q.logn), t0 = shown[0][0], ok = shown.map((k, i) => exact(k[2]) ? [k[0], shown[i + 1][0]] : null).filter(Boolean);
      const vals = shown.flatMap(k => k[1]), y0 = Math.min(0, ...vals) * 1.08, y1 = Math.max(0, ...vals) * 1.08, line = j => shown.map(k => [k[0], k[1][j]]), over = ic > 1 + 1e-9, at = Math.abs(ic - 1) < 1e-9;
      const c1 = plot({ x: [2, 5], y: [0, 100], xt: [[2, "100"], [3, "1,000"], [4, "10,000"], [5, "100,000"]], yt: [0, 25, 50, 75, 100].map(v => [v, v + "%"]), xl: "Observations n (log scale)", yl: "Exact selection", label: "Share of samples in which some penalty gives the exact selection, against the number of observations", marks: [{ x: q.logn, text: `n = ${int(n)}` }],
        series: [{ pts: ns.map((x, i) => [x, share[i]]), cls: "curve", name: "share of samples with an exact selection" }] });
      const c2 = plot({ x: [0, t0 * 1.05], y: [y0, y1], xt: nice(0, t0 * 1.05, 5), yt: nice(y0, y1, 5), xl: "Penalty τ (read from right to left)", yl: "Coefficient", label: "Lasso path of one sample: four true signals and the composite", bars: ok.map(v => [v[1], v[0], y1]), barName: ok.length ? "exact selection" : "",
        series: [...[0, 1, 2, 3].map(j => ({ pts: line(j), cls: "ref2", name: j ? "" : "four signals" })), { pts: line(4), cls: "ref", name: "composite" }] });
      return {
        actual: act,
        chart: c1 + c2,
        detail: `At n = ${int(n)}, ${act.toFixed(0)}% of ${int(RS)} simulated samples have a penalty with the exact selection. The second chart is the path of a single sample: ${ok.length ? "the shaded range of penalties selects exactly the four signals" : "no penalty selects exactly the four signals"}. What decides about large samples is one number: regress the composite on the four signals and add up the coefficients with the signs of the true effects. Here it is ${q.neg ? `w × (${4 - q.neg} − ${q.neg})` : "4w"} = ${ic.toFixed(2)}. ${over ? `It is above 1, so the lasso saves penalty by using the composite as a substitute for the signals. In ${(100 * comp / RS).toFixed(0)}% of these samples the composite is the very first variable to enter. More data does not help: as n grows the share tends to one half, the chance that noise makes the least squares coefficient of the composite negative, so that its path has to cross zero.` : at ? "It is exactly 1, the boundary between the two cases, where theory gives no guarantee in either direction." : `It is below 1, so the share of exact selections tends to 100% as n grows${act < 90 ? "; at this n the noise is still too large for that" : ""}.`} ${q.neg ? "The correlations between the variables do not depend on the signs of the effects, but this number does: positive and negative effects offset each other in it. Set the last slider to 0 to compare." : "Set the last slider to 1 or 2: the variables and their correlations stay the same, and only the signs of the effects change."} None of this says that the forecast is poor. A wrong list of variables can predict almost as well as the right one.`
      };
    }
  });

  /* ---------- Lab: a cleaned covariance matrix in the optimiser ---------- */
  const mpNodes = (g, n) => Array.from({ length: n }, (_, i) => {   // Marchenko-Pastur law with ratio g < 1 as n points and weights (midpoint rule in the angle)
    const a = Math.PI * (i + 0.5) / n, x = 1 + g - 2 * Math.sqrt(g) * Math.cos(a); return [x, 2 * Math.sin(a) ** 2 / (n * x)];
  });
  function cleanedRisk(g, s, a, H) {   // limits of realised and reported variance over best possible variance; H = [[true eigenvalue, weight]...] with mean 1
    const I = f => H.reduce((t, q) => t + q[1] * f(q[0]), 0), inv = I(t => 1 / t); if (a === 0) return [inv, inv];
    const lam = (1 - a) / a; let lo = 1 - g, hi = 1;   // (S + lam)^-1 behaves like (lam + u Sigma)^-1, where u = 1 - g * mean of u t / (lam + u t)
    for (let i = 0; i < 45; i++) { const u = (lo + hi) / 2; if (u - 1 + g * I(t => u * t / (lam + u * t)) < 0) lo = u; else hi = u; }
    const u = (lo + hi) / 2, f1 = I(t => 1 / (lam + u * t)), D = 1 - g * I(t => (u * t / (lam + u * t)) ** 2);
    return [inv * I(t => t / (lam + u * t) ** 2) / D / (f1 * f1), inv * a / f1];
  }
  LABS.push({
    id: "hds-lab-rmt", module: "hds-rmt",
    title: "How much cleaning does a minimum-variance portfolio need?",
    question: "You build a minimum-variance portfolio of <i>p</i> assets from <i>n</i> days. With the true covariance matrix its volatility would be 10%. You use a mixture instead: weight <i>a</i> on the sample matrix and 1 − <i>a</i> on the identity (the average variance is 1). So <i>a</i> = 1 is the raw sample matrix, and <i>a</i> = 0 gives equal weights. The slider for the spread is the standard deviation of the true eigenvalues, whose average is 1. <b>Predict the volatility that the portfolio realises on new data, in percent.</b>",
    unit: "%", guessLabel: "Your predicted realised volatility, %",
    params: [
      { k: "gamma", label: "Assets per day of data p/n", min: 0.05, max: 0.95, step: 0.05, value: 0.5 },
      { k: "a", label: "Weight a on the sample matrix", min: 0, max: 1, step: 0.05, value: 0.8 },
      { k: "s", label: "Spread of the true eigenvalues", min: 0.2, max: 1.5, step: 0.1, value: 0.7 }
    ],
    run(q) {
      const g = q.gamma, s2 = q.s * q.s, g0 = s2 / (1 + s2), H = mpNodes(g0, 60).map(v => [(1 - g0) / v[0], v[1]]), vol = v => 10 * Math.sqrt(v);
      const pts = lin(0, 1, 40, a => cleanedRisk(g, q.s, a, H)), now = cleanedRisk(g, q.s, q.a, H), out = vol(now[0]), rep = vol(now[1]), best = s2 / (s2 + g), bv = vol(cleanedRisk(g, q.s, best, H)[0]);
      const peak = 1.05 * Math.max(...pts.map(v => vol(v[1][0]))), y1 = Math.min(30, peak), y0 = Math.floor(Math.min(...pts.map(v => vol(v[1][1])))), gap = 100 * (out / rep - 1), one = 10 / Math.sqrt(1 - g), rel = q.a - best;
      return {
        actual: out,
        chart: plot({ x: [0, 1], y: [y0, y1], xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, String(v)]), yt: nice(y0, y1, 5), xl: "Weight a on the sample matrix", yl: "Volatility, %", label: "Realised and reported volatility against the weight on the sample matrix, with the best possible volatility", marks: [{ x: q.a, text: `a = ${q.a}` }],
          series: [{ pts: pts.map(v => [v[0], vol(v[1][0])]), cls: "curve", name: peak > 30 ? "realised (cut off at 30%)" : "realised" }, { pts: pts.map(v => [v[0], vol(v[1][1])]), cls: "ref", name: "reported by the optimiser" }, { pts: [[0, 10], [1, 10]], cls: "ref2", name: "best possible" }] }),
        detail: `The portfolio realises ${out.toFixed(1)}% and the optimiser reports ${rep.toFixed(1)}%${gap > 0.5 ? `, so the realised volatility is ${gap.toFixed(0)}% above the reported one` : gap < -0.5 ? `, so the realised volatility is ${(-gap).toFixed(0) === "0" ? "slightly" : (-gap).toFixed(0) + "%"} below the reported one` : ", which is practically the same"}. The raw sample matrix (a = 1) would realise 10/√(1−p/n) = ${one.toFixed(1)}% and report 10·√(1−p/n) = ${(10 * Math.sqrt(1 - g)).toFixed(1)}%; these two numbers depend on p/n alone, whatever the true matrix is. Equal weights (a = 0) would realise ${vol(1 + s2).toFixed(1)}%. The best weight for this spectrum is a = spread²/(spread² + p/n) = ${best.toFixed(2)}, and it realises ${bv.toFixed(1)}%. ${Math.abs(rel) < 0.03 ? "You are at or next to it. At the best weight itself the reported and the realised risk agree." : rel > 0 ? "You trust the sample more than that. The optimiser then buys hedges that existed only in the sample, and it reports less risk than it will take." : q.a === 0 ? "With a = 0 you do not use the sample at all: nothing is overfitted, but every true difference between the assets is ignored." : "You trust the sample less than that. The portfolio then ignores some true differences between the assets, and the optimiser reports, if anything, more risk than it takes."} A larger spread means more true structure to learn, so the best weight rises; more assets per day mean more noise, so it falls. The curves are limits for large p and n and Gaussian data, for one family of true spectra (inverse Wishart) and a budget constraint that has no special relation to the principal components. For this family the mixture with the best a is the best possible cleaning of the eigenvalues; for other spectra a nonlinear rule can do better.`
      };
    }
  });

  /* ---------- Lab: double descent and the optimal penalty ---------- */
  // Isotropic features, limits for p/n = g. sig = signal in the observed variables, noise = noise plus the signal of the missing ones.
  const riskLS = (g, sig, noise) => g < 1 ? noise * g / (1 - g) : sig * (1 - 1 / g) + noise / (g - 1);
  const riskRidge = (g, sig, noise) => { const l = noise * g / sig, b = 1 - g + l; return noise * g * 2 / (b + Math.sqrt(b * b + 4 * g * l)); };   // noise * g * h(l), h in a form without cancellation
  LABS.push({
    id: "hds-lab-ridge", module: "hds-ridge",
    title: "Least squares at p/n = 1, and what a penalty does to it",
    question: "You forecast <i>y</i> from <i>p</i> uncorrelated variables with <i>n</i> observations. You add variables one after the other, the more useful ones first: with <i>p</i> variables the share of the signal still missing is (1 + <i>p</i>/<i>n</i>)<sup>−<i>a</i></sup>, where <i>a</i> is the speed. Below <i>p</i> = <i>n</i> you use least squares; above it, the smallest coefficients that fit the sample exactly. The error is the mean squared distance from the best forecast that knows all variables. <b>Predict the error of this method in percent of the error of always forecasting zero.</b>",
    unit: "%", guessLabel: "Your predicted error, % of the zero forecast",
    params: [
      { k: "gamma", label: "Variables per observation p/n", min: 0.1, max: 4.1, step: 0.2, value: 0.7 },
      { k: "snr", label: "Signal variance / noise variance", min: 0.5, max: 8, step: 0.5, value: 4 },
      { k: "a", label: "Speed a at which the signal arrives", min: 0.5, max: 6, step: 0.5, value: 2 }
    ],
    run(q) {
      const part = g => { const miss = (1 + g) ** -q.a; return [1 - miss, 1 / q.snr + miss, miss]; }, LS = g => { const [s, e, m] = part(g); return 100 * (m + riskLS(g, s, e)); }, RR = g => { const [s, e, m] = part(g); return 100 * (m + riskRidge(g, s, e)); };
      const g = q.gamma, y = LS(g), r = RR(g), miss = 100 * part(g)[2], xs = [...lin(0.01, 0.995, 100, v => v), ...lin(1.005, 4.1, 200, v => v)].map(v => v[0]), top = 250, left = xs.filter(v => v < 1).reduce((b, v) => LS(v) < LS(b) ? v : b), right = xs.filter(v => v > 1).reduce((b, v) => LS(v) < LS(b) ? v : b), rb = xs.reduce((b, v) => RR(v) < RR(b) ? v : b);
      const bl = LS(left), br = LS(right), near = v => v.toFixed(v > 99 && v < 101 ? 1 : 0), wh = bl >= 99.95 ? "no point below p = n beats the zero forecast" : `the best point below p = n is p/n = ${left.toFixed(2)} with ${near(bl)}%`;
      return {
        actual: y,
        chart: plot({ x: [0, 4.1], y: [0, top], xt: [0, 1, 2, 3, 4].map(v => [v, String(v)]), yt: [0, 50, 100, 150, 200, 250].map(v => [v, v + "%"]), xl: "Variables per observation p/n", yl: "Error / zero forecast", label: "Error of least squares and of ridge with the best penalty against the number of variables per observation", marks: [{ x: g, text: `p/n = ${g}` }],
          series: [{ pts: xs.filter(v => v < 1).map(v => [v, LS(v)]), cls: "ref", name: `no penalty (cut off at ${top}%)` }, { pts: xs.filter(v => v > 1).map(v => [v, LS(v)]), cls: "ref" }, { pts: xs.map(v => [v, RR(v)]), cls: "curve", name: "ridge, best penalty" }, { pts: [[0, 100], [4.1, 100]], cls: "ax", name: "zero forecast" }] }),
        detail: `Without a penalty the error is ${y.toFixed(0)}% of that of the zero forecast${y > top ? " (beyond the top of the chart)" : ""}; ridge with the best penalty has ${r.toFixed(0)}%. Of these, ${miss.toFixed(0)} points are signal in variables that you have not included, which no method can recover. ${g < 1 ? `Below p = n the rest of the least squares error is variance: noise and missing signal, multiplied by (p/n)/(1−p/n) = ${(g / (1 - g)).toFixed(2)}.` : `Above p = n the fit to the sample is perfect. The variance falls again as p/n grows, because the noise is spread over many small coefficients, while a share 1−n/p = ${(1 - 1 / g).toFixed(2)} of the observed signal is lost.`} At p = n the error without a penalty is infinite, whatever the signal; the chart cuts this curve off at ${top}%. The best penalty removes the peak. It is the noise variance per observation divided by the signal variance per coefficient, where the missing signal counts as noise. In this setting: ${wh}; the best point above it, within this chart, is p/n = ${right.toFixed(2)} with ${near(br)}%. ${q.snr <= 1 ? "With a signal variance no larger than the noise variance, a perfect fit to the sample never beats the zero forecast with uncorrelated variables." : bl >= 99.95 && br >= 99.95 ? "So without a penalty nothing in this chart beats the zero forecast." : br < bl ? "So without a penalty the larger model is the better one here." : "So without a penalty the smaller model is the better one here."} Ridge is never worse than the zero forecast; its lowest error in the chart is ${RR(rb).toFixed(0)}% at p/n = ${rb.toFixed(2)}. The curves are limits for large p and n. The best penalty is assumed known; in practice it must be estimated. Daily stock returns have a far smaller ratio of signal to noise than any setting here.`
      };
    }
  });

  /* ---------- Lab: false discoveries among N strategies ---------- */
  const invCdf = q => { let lo = -9, hi = 9; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (cdf(m) < q) lo = m; else hi = m; } return (lo + hi) / 2; };
  function bhPower(N, n1, mu, q) {   // Benjamini-Hochberg at level q, independent one-sided tests: average share of good strategies found, and average FDP
    const R = Math.max(12, Math.min(300, Math.floor(1e5 / N))), u = rng(51), z = gauss(rng(52)), cnt = new Int32Array(N + 2), good = new Int32Array(N + 2); let pow = 0, fdr = 0;
    for (let r = 0; r < R; r++) {
      cnt.fill(0); good.fill(0);
      for (let i = 0; i < N; i++) { const p = i < n1 ? cdf(-z() - mu) : u(), k = Math.max(1, Math.ceil(p * N / q)); if (k <= N) { cnt[k]++; if (i < n1) good[k]++; } }   // k: smallest list length at which p passes
      let c = 0, g = 0, C = 0, G = 0; for (let k = 1; k <= N; k++) { c += cnt[k]; g += good[k]; if (c >= k) { C = c; G = g; } }
      pow += G / n1 / R; if (C) fdr += (C - G) / C / R;
    }
    return [pow, fdr];
  }
  LABS.push({
    id: "hds-lab-mult", module: "hds-mult",
    title: "How many of the significant strategies are false?",
    question: "You test <i>N</i> strategies. A given share of them is truly good; the rest earn nothing. The t-statistic of a useless strategy is standard normal; that of a good one is normal with variance 1 around the value you choose. The tests are independent. You keep every strategy with a t-statistic above 1.645, a one-sided test at 5%. <b>Predict what percentage of the strategies you keep are useless</b> (expected number of useless ones kept, divided by the expected number kept).",
    unit: "%", guessLabel: "Your predicted share of useless strategies among those kept, %",
    params: [
      { k: "good", label: "Truly good strategies, %", min: 1, max: 30, step: 1, value: 5 },
      { k: "mu", label: "Average t-statistic of a good strategy", min: 1, max: 5, step: 0.5, value: 2.5 },
      { k: "logN", label: "Number of strategies N = 10^x, x", min: 2, max: 4, step: 0.5, value: 3 }
    ],
    run(q) {
      const N = Math.round(10 ** q.logN), sh = q.good / 100, n1 = Math.max(1, Math.round(N * sh)), b = invCdf(0.05 / N), z05 = invCdf(0.05), pw = (c, m) => cdf(m + c), false0 = m => 100 * (1 - sh) * 0.05 / ((1 - sh) * 0.05 + sh * pw(z05, m)), falseB = m => 100 * (1 - sh) * 0.05 / N / ((1 - sh) * 0.05 / N + sh * pw(b, m));   // the graded number uses the share itself; only the simulation of BH needs a whole number n1 of good strategies
      const ms = lin(1, 5, 32, x => x).map(v => v[0]), bh = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map(m => [m, ...bhPower(N, n1, m, 0.1)]), h = bh.find(v => v[0] === q.mu), m = q.mu, xt = [1, 2, 3, 4, 5].map(v => [v, String(v)]), yt = [0, 25, 50, 75, 100].map(v => [v, v + "%"]), marks = [{ x: m, text: `t = ${m}` }], lim = 10 * (1 - sh), act = false0(m);
      const c1 = plot({ x: [1, 5], y: [0, 100], xt, yt, xl: "Average t-statistic of a good strategy", yl: "Useless, % of list", label: "Share of useless strategies in the list for three rules", marks, series: [{ pts: ms.map(x => [x, false0(x)]), cls: "curve", name: "t above 1.645" }, { pts: [[1, lim], [5, lim]], cls: "ref2", name: "BH at 10%" }, { pts: ms.map(x => [x, falseB(x)]), cls: "ref", name: "Bonferroni at 5%" }] });
      const c2 = plot({ x: [1, 5], y: [0, 100], xt, yt, xl: "Average t-statistic of a good strategy", yl: "Good ones found", label: "Share of the good strategies found by three rules", marks, series: [{ pts: ms.map(x => [x, 100 * pw(z05, x)]), cls: "curve", name: "t above 1.645" }, { pts: bh.map(v => [v[0], 100 * v[1]]), cls: "ref2", name: "BH at 10%" }, { pts: ms.map(x => [x, 100 * pw(b, x)]), cls: "ref", name: "Bonferroni at 5%" }] });
      const one = v => v < 10 ? v.toFixed(1) : int(v), e0 = N * (1 - sh) * 0.05, e1 = N * sh * pw(z05, m), whole = Math.abs(N * sh - n1) < 1e-9;
      return {
        actual: act,
        chart: c1 + c2,
        detail: `Of ${int(N)} strategies, ${whole ? "" : "about "}${int(n1)} ${n1 === 1 ? "is" : "are"} good. On average the 5% test keeps ${one(e1)} good and ${one(e0)} useless ones, so ${act.toFixed(0)}% of the list is useless. The 5% is the error rate among the useless strategies. The error rate of the list also depends on how rare the good ones are and how often they pass; the number N drops out. Bonferroni requires t above ${(-b).toFixed(2)}. It lets even one useless strategy through in fewer than one study in twenty, and finds ${pct(100 * pw(b, m))} of the good ones. Benjamini-Hochberg (BH) at 10% finds ${pct(100 * h[1])} (simulated). Its false discovery rate, the average share of useless strategies in the list with an empty list counted as 0, is exactly 10% × ${(1 - sh).toFixed(2)} = ${lim.toFixed(1)}% here, for every strength of the good ones. ${pw(b, m) < 0.2 && h[1] < 0.2 ? "At this strength both corrections miss most of what is good: they protect the list, but they cannot create evidence. Longer histories or fewer, better candidates can." : h[1] > pw(b, m) + 0.1 ? "The gap between the two is the price of asking for no false discovery at all rather than for a small share of them." : "At this strength the two corrections find a similar share of the good ones."} Real strategies are correlated. The average rate of BH survives positive correlation, but a single study can then have a much higher share of useless discoveries than the average.`
      };
    }
  });

  /* ---------- Lab: what the best signals are really worth ---------- */
  LABS.push({
    id: "hds-lab-eb", module: "hds-eb",
    title: "What are the top signals really worth?",
    question: "A library holds 1,000 signals. Some are live, the others are dead: their true t-statistic is 0. The live ones have true values that are normal with standard deviation 1 around the average you choose. Each measured t-statistic is the true value plus standard normal noise, independent across signals. You sort by the measured value and take the top ones. <b>Predict the average true value of the selected signals, in percent of their average measured value.</b>",
    unit: "%", guessLabel: "Your predicted true / measured value in the top group, %",
    params: [
      { k: "live", label: "Live signals, %", min: 2, max: 50, step: 2, value: 10 },
      { k: "m", label: "Average true t-statistic of a live signal", min: 1, max: 4, step: 0.5, value: 2.5 },
      { k: "K", label: "Number of signals selected", min: 10, max: 200, step: 10, value: 20 }
    ],
    run(q) {
      const p = 1000, R = 100, pi = q.live / 100, u = rng(61), z = gauss(rng(62)), g1 = x => pi * dens((x - q.m) / Math.SQRT2) / Math.SQRT2, live = x => { const a = g1(x); return a / (a + (1 - pi) * dens(x)); }, post = x => live(x) * (x + q.m) / 2;   // chance that a signal is live, and mean of its true value, given the measured value
      let raw = 0, tru = 0, js = 0, dead = 0, fac = 0, dots = null, cut = 0; const zz = new Float64Array(p), mu = new Float64Array(p);
      for (let r = 0; r < R; r++) {
        let ss = 0; for (let i = 0; i < p; i++) { const e = z(); mu[i] = u() < pi ? q.m + e : 0; zz[i] = mu[i] + z(); ss += zz[i] * zz[i]; }
        const c = zz.slice().sort()[p - q.K], f = Math.max(0, 1 - (p - 2) / ss); let a = 0; fac += f / R; const pts = [];
        for (let i = 0; i < p; i++) if (zz[i] >= c) { a += zz[i]; const w = live(zz[i]); tru += w * (zz[i] + q.m) / 2; dead += 1 - w; if (!r) pts.push([zz[i], mu[i]]); }
        raw += a; js += f * a; if (!r) { dots = pts; cut = c; }
      }
      const n = R * q.K; raw /= n; tru /= n; js /= n; dead *= 100 / n;
      const hi = Math.max(...dots.map(d => d[0])) + 0.3, lo = -1, y0 = Math.min(-1, ...dots.map(d => d[1])) * 1.05, y1 = Math.max(hi, ...dots.map(d => d[1]));
      return {
        actual: 100 * tru / raw,
        chart: plot({ x: [lo, hi], y: [y0, y1], xt: nice(lo, hi, 6), yt: nice(y0, y1, 5), xl: "Measured t-statistic", yl: "True value or estimate", label: "True values of the selected signals of one library against measured values, with three estimates", marks: [{ x: cut, text: `top ${q.K}` }],
          series: [{ pts: [[lo, lo], [hi, hi]], cls: "ax", name: "raw" }, { pts: [[lo, fac * lo], [hi, fac * hi]], cls: "ref", name: "James-Stein" }, { pts: lin(lo, hi, 80, post), cls: "curve", name: "Tweedie" }, { pts: dots, dots: true, name: "true values, one library" }] }),
        detail: `Averages over ${R} simulated libraries; the true values enter through their exact mean given the measured value. The top ${q.K} show a measured t-statistic of ${raw.toFixed(2)}; their true average is ${tru.toFixed(2)}, which is ${(100 * tru / raw).toFixed(0)}% of it. Of these signals, ${pct(dead)} are dead. No single measurement is biased; the bias comes from selecting by the measured value. James-Stein (positive part, towards zero) multiplies every t-statistic of a library by one factor, on average ${fac.toFixed(2)} here, and says ${js.toFixed(2)}. Tweedie's formula adds the slope of the log density of all measured values, and its average over the selected signals equals the true one: with the right density a posterior mean is immune to selection. A single factor is right when the true values are normal around zero. Here they are a spike at zero plus a hump, so the right correction changes with the measured value, as the curve shows, and no single factor can follow it. James-Stein still has a smaller total squared error than the raw values over all 1,000 signals; that promise says nothing about the few at the top. The lab gives Tweedie's formula the true density. In practice the slope must be estimated from the histogram of all measured values, and that is hardest in the tail, where the selected signals are. Correlated noise makes it harder still.`
      };
    }
  });

  /* ---------- Lab: block length and the coverage of a bootstrap interval ---------- */
  LABS.push({
    id: "hds-lab-boot", module: "hds-boot",
    title: "Does the bootstrap interval cover the true mean?",
    question: "A daily series is autocorrelated: AR(1) with coefficient ρ and normal shocks. You want a 95% interval for its mean and use the circular block bootstrap with blocks of <i>b</i> days; <i>b</i> = 1 is the ordinary bootstrap, which ignores the order of the days. The interval is the sample mean ± 1.96 bootstrap standard errors. <b>Predict the percentage of samples in which the interval contains the true mean.</b>",
    unit: "%", guessLabel: "Your predicted coverage, %",
    params: [
      { k: "rho", label: "Autocorrelation ρ", min: -0.4, max: 0.9, step: 0.1, value: 0.3 },
      { k: "lb", label: "Block length b = 2^x days, x", min: 0, max: 6, step: 1, value: 0 },
      { k: "years", label: "Years of 256 days", min: 1, max: 4, step: 1, value: 2 }
    ],
    run(q) {
      const n = 256 * q.years, rho = q.rho, R = Math.floor(5e5 / n), z = gauss(rng(71)), P = new Float64Array(n + 65), Q = new Float64Array(n + 65), x = new Float64Array(n), beta = new Float64Array(n), hit = new Array(7).fill(0), v = new Array(7).fill(0);
      let lr = 1; for (let k = 1; k < n; k++) lr += 2 * (1 - k / n) * rho ** k; lr /= 1 - rho * rho;   // Var(sqrt(n) mean)
      // The series is split as x_t = m beta_t + e_t, where m is the sample mean, beta_t = Cov(x_t, m) / Var(m), and e is independent of m (all normal).
      // Given e, the bootstrap variance is A + B m + C m^2, so the chance that the interval covers is a normal probability. Averaging it is far more precise than counting hits.
      for (let t = 0; t < n; t++) beta[t] = (1 + rho - rho ** (t + 1) - rho ** (n - t)) / ((1 - rho) * (1 - rho * rho) * lr);
      for (let t = 0; t < n + 64; t++) Q[t + 1] = Q[t] + beta[t < n ? t : t - n] - 1;
      const C = [0, 1, 2, 3, 4, 5, 6].map(k => { const b = 1 << k; let a = 0; for (let t = 0; t < n; t++) { const d = Q[t + b] - Q[t]; a += d * d; } return a / (n * b); }), sdm = Math.sqrt(lr / n), c2 = 1.96 * 1.96;
      for (let r = 0; r < R; r++) {
        x[0] = z() / Math.sqrt(1 - rho * rho); let s = x[0]; for (let t = 1; t < n; t++) { x[t] = rho * x[t - 1] + z(); s += x[t]; } const m = s / n;
        for (let t = 0; t < n + 64; t++) { const i = t < n ? t : t - n; P[t + 1] = P[t] + x[i] - m * beta[i]; }
        for (let k = 0; k < 7; k++) {
          const b = 1 << k; let A = 0, B = 0; for (let t = 0; t < n; t++) { const d = P[t + b] - P[t]; A += d * d; B += d * (Q[t + b] - Q[t]); } A /= n * b; B *= 2 / (n * b);
          v[k] += (A + B * m + C[k] * m * m) / R;   // bootstrap variance of sqrt(n) times the mean, exact for infinitely many resamples
          const g = n / c2 - C[k], root = Math.sqrt(B * B + 4 * g * A); hit[k] += cdf((B + root) / (2 * g * sdm)) - cdf((B - root) / (2 * g * sdm));   // covers when n m^2 <= 1.96^2 (A + B m + C m^2)
        }
      }
      const cov = hit.map(h => 100 * h / R);
      const b = 2 ** q.lb, act = cov[q.lb], ratio = 100 * Math.sqrt(v[q.lb] / lr), y0 = Math.min(50, 10 * Math.floor(Math.min(...cov) / 10)), G = 2 * Math.abs(rho) / (1 - rho * rho), bo = Math.max(1, Math.cbrt(1.5 * G * G * n)), z0 = Math.abs(rho) < 1e-9, kb = cov.reduce((j, c, k) => Math.abs(c - 95) < Math.abs(cov[j] - 95) ? k : j, 0);
      return {
        actual: act,
        chart: plot({ x: [0, 6], y: [y0, 100], xt: [0, 1, 2, 3, 4, 5, 6].map(k => [k, String(2 ** k)]), yt: nice(y0, 100, 5).map(t => [t[0], t[1] + "%"]), xl: "Block length b in days (log scale)", yl: "Coverage", label: "Coverage of the block bootstrap interval against the block length, with the target of 95 per cent", marks: [{ x: q.lb, text: `b = ${b}` }],
          series: [{ pts: cov.map((c, k) => [k, c]), cls: "curve", name: "coverage" }, { pts: [[0, 95], [6, 95]], cls: "ref2", name: "target 95%" }] }),
        detail: `With b = ${b} the interval covers the true mean of a series of ${int(n)} days with probability ${act.toFixed(1)}% (computed from ${int(R)} simulated series). The bootstrap standard error is typically about ${ratio.toFixed(0)}% of the true one. ${z0 ? "With ρ = 0 the order of the days carries no information. Blocks are not needed, and long blocks only make the standard error noisy and too small." : rho > 0 ? "With positive autocorrelation the days repeat part of each other's information, so the mean is less certain than the ordinary bootstrap (b = 1) believes. Longer blocks keep the dependence inside the block, but every cut between two blocks destroys some of it." : "With negative autocorrelation the shocks partly cancel, so the mean is more certain than the ordinary bootstrap (b = 1) believes: its interval is too wide and covers too often. Blocks of moderate length correct this."} In the chart the coverage closest to 95% is ${cov[kb].toFixed(1)}%, at b = ${2 ** kb}. Very long blocks have another problem: ${int(n)} days contain only ${n / 64} blocks of 64 days, a variance estimated from so few pieces is noisy, and the estimated mean biases it downwards. ${z0 ? "" : `The rule that minimises the error of the variance for large n gives b of about ${bo.toFixed(0)}, and it grows only like the cube root of n. `}${Math.max(...cov) < 93 ? "No block length comes within two points of the target here: short blocks miss part of the dependence, and long blocks give a variance that is noisy and too low on average. " : ""}More resamples would change nothing: the standard error used here is the exact value for infinitely many resamples.`
      };
    }
  });

  /* ---------- Lab: plug-in against residual-on-residual ---------- */
  LABS.push({
    id: "hds-lab-dml", module: "hds-dml",
    title: "How good must the learner be?",
    question: "You want the effect θ₀ of a signal <i>D</i> on returns <i>Y</i>, given controls <i>X</i>: <i>D</i> = <i>m</i>₀(<i>X</i>) + <i>V</i> and <i>Y</i> = θ₀<i>D</i> + <i>g</i>₀(<i>X</i>) + <i>U</i>. The controls explain a share <i>R</i>² of the variance of the signal, and the same combination moves returns: <i>g</i>₀ = <i>m</i>₀. The signal <i>D</i> and the noise <i>U</i> have variance 1. A learner, trained on separate data, finds the influence of the controls except for a fraction <i>e</i> = <i>N</i><sup>−φ</sup>, where <i>N</i> is the number of observations: it returns (1 − <i>e</i>) times the true function. The plug-in estimate subtracts the learned <i>g</i>₀ from <i>Y</i> only, and regresses the rest on <i>D</i>. <b>Predict the bias of the plug-in estimate, measured in standard errors</b> (1/√<i>N</i> here, the standard error of this regression if <i>g</i>₀ were known exactly).",
    unit: "standard errors", guessLabel: "Your predicted bias of the plug-in estimate, in standard errors",
    params: [
      { k: "phi", label: "Rate of the learner φ", min: 0.1, max: 0.5, step: 0.05, value: 0.35 },
      { k: "logN", label: "Observations N = 10^x, x", min: 2, max: 6, step: 0.5, value: 4 },
      { k: "r2", label: "Share R² of the signal explained by the controls", min: 0.1, max: 0.9, step: 0.1, value: 0.5 }
    ],
    run(q) {
      const a = q.r2 / (1 - q.r2), e = x => 10 ** (-q.phi * x), pl = x => 10 ** (x / 2) * e(x) * q.r2, dm = x => 10 ** (x / 2) * e(x) ** 2 * a / (1 + e(x) ** 2 * a), x = q.logN, N = Math.round(10 ** x), P = pl(x), M = dm(x), own = M * Math.sqrt(1 - q.r2), cover = b => 100 * (cdf(1.96 - b) - cdf(-1.96 - b)), E = e(x), sg = v => v >= 100 ? int(v) : v >= 10 ? v.toFixed(1) : v >= 0.01 ? v.toFixed(2) : "less than 0.01";
      const L = f => lin(2, 6, 40, v => Math.log10(f(v))), c1 = L(pl), c2 = L(dm), all = [...c1, ...c2].map(v => v[1]), ylo = Math.floor(Math.min(0, ...all) + 1e-9), yhi = Math.ceil(Math.max(1, ...all) - 1e-9), yt = []; for (let k = ylo; k <= yhi; k++) yt.push([k, k < 0 ? (10 ** k).toFixed(-k) : int(10 ** k)]);   // the axis covers both curves, so nothing is cut off
      const half = Math.abs(q.phi - 0.5) < 1e-9, quarter = Math.abs(q.phi - 0.25) < 1e-9;
      return {
        actual: P,
        chart: plot({ x: [2, 6], y: [ylo, yhi], xt: [[2, "100"], [3, "1,000"], [4, "10,000"], [5, "100,000"], [6, "1M"]], yt, xl: "Observations N (log scale; 1M = 1 million)", yl: "Bias / std. error (log)", label: "Bias in standard errors of the plug-in and the residual-on-residual estimate against the number of observations", marks: [{ x, text: `N = ${int(N)}` }],
          series: [{ pts: c1, cls: "ref", name: "plug-in" }, { pts: c2, cls: "curve", name: "residual-on-residual" }, { pts: [[2, 0], [6, 0]], cls: "ax", name: "one standard error" }] }),
        detail: `The learner misses a fraction e = ${E.toFixed(3)} of the influence of the controls. The bias of the plug-in is proportional to e: ${sg(P)} standard errors. The residual-on-residual estimate removes the learned influence from the signal as well as from returns, and its bias is proportional to e² as long as e is small: ${sg(M)} in the same unit, 1/√N. A 95% interval whose centre is off by ${sg(P)} of its standard errors covers the truth in ${pct(cover(P))} of samples. The residual-on-residual estimate has a larger standard error, 1/√(N(1−R²)), because it uses only the part of the signal that the controls do not explain. Its bias is ${sg(own)} of those, and its interval covers in ${pct(cover(own))} of samples. ${P < M ? `Here the plug-in is the less biased of the two. The square helps only when the error is small: with R² = ${q.r2} little of the signal is left after removing the controls, and what the learner missed is a large part of the remainder.` : "The errors are the same in both; what differs is whether they enter once or multiplied by each other."} As N grows, the plug-in bias ${half ? "stays the same number of standard errors, because e falls exactly as fast as the standard error" : "grows in standard errors, because e falls more slowly than 1/√N"}. The residual version needs only a rate above 1/4: with φ = ${q.phi} its bias ${quarter ? "is exactly at the boundary and settles at a constant number of standard errors" : q.phi > 0.25 ? "goes to zero in standard errors" : "also grows in the end"}. The formulas assume a learner that misses the same fraction in both equations and in the same direction, which is the unfavourable case, and separate data for learning, so that overfitting plays no role. The biases do not depend on the size of the true effect.`
      };
    }
  });

  /* ---------- Lab: coverage in calm and in stressed markets ---------- */
  LABS.push({
    id: "hds-lab-conf", module: "hds-conf",
    title: "A 90% band: right on average, wrong when it matters?",
    question: "Daily returns are normal with mean zero. On calm days the volatility is 1; on stressed days it is several times larger. You know before the day which kind it is. You build conformal 90% bands around zero: the score is |return| divided by a volatility forecast, and the band is one threshold times the forecast. The forecast captures a share <i>c</i> of the jump in log volatility: <i>c</i> = 0 is a band of constant width, <i>c</i> = 1 a perfect forecast. <b>Predict the coverage on stressed days, in percent.</b> Over all days it is 90%.",
    unit: "%", guessLabel: "Your predicted coverage on stressed days, %",
    params: [
      { k: "share", label: "Stressed days, % of all days", min: 5, max: 50, step: 5, value: 20 },
      { k: "k", label: "Volatility on stressed days (calm = 1)", min: 1.5, max: 6, step: 0.5, value: 3 },
      { k: "c", label: "Share c of the jump that the forecast captures", min: 0, max: 1, step: 0.1, value: 0 }
    ],
    run(q) {
      const w = q.share / 100, two = t => 1 - 2 * cdf(-t);
      const at = c => { const f = q.k ** (c - 1); let lo = 0, hi = 12; for (let i = 0; i < 45; i++) { const t = (lo + hi) / 2; if ((1 - w) * two(t) + w * two(t * f) < 0.9) lo = t; else hi = t; } const t = (lo + hi) / 2; return { t, calm: 100 * two(t), stress: 100 * two(t * f), wide: t * q.k ** c }; };
      const s = at(q.c), pts = lin(0, 1, 40, at), zero = at(0), y0 = Math.min(80, 10 * Math.floor(zero.stress / 10)), perfect = q.c > 1 - 1e-9;
      return {
        actual: s.stress,
        chart: plot({ x: [0, 1], y: [y0, 100], xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, String(v)]), yt: nice(y0, 100, 5).map(t => [t[0], t[1] + "%"]), xl: "Share c of the volatility jump in the forecast", yl: "Coverage", label: "Coverage on calm and on stressed days against the quality of the volatility forecast", marks: [{ x: q.c, text: `c = ${q.c}` }],
          series: [{ pts: pts.map(v => [v[0], v[1].calm]), cls: "ref2", name: "calm days" }, { pts: pts.map(v => [v[0], v[1].stress]), cls: "curve", name: "stressed days" }, { pts: [[0, 90], [1, 90]], cls: "ax", name: "all days, 90%" }] }),
        detail: `Coverage is ${s.stress.toFixed(1)}% on stressed days and ${s.calm.toFixed(1)}% on calm days; weighted by ${q.share}% and ${100 - q.share}% of the days, that is 90%. ${q.c ? `The band is ± ${s.t.toFixed(2)} on calm days and ± ${s.wide.toFixed(2)} on stressed days.` : `The band has the same width on all days, ± ${s.t.toFixed(2)}.`} ${perfect ? "With a perfect volatility forecast the scores have the same distribution on both kinds of days, so one threshold serves both." : `The conformal guarantee is kept in full, but it is an average over days. ${(100 * w * (100 - s.stress) / 10).toFixed(0)}% of all misses fall on the ${q.share}% of days that are stressed.`} ${q.c ? `A band of constant width would cover ${zero.stress.toFixed(1)}% of the stressed days. ` : ""}The guarantee holds for any score, so it cannot tell you which score is good. What balances the two kinds of days is the volatility forecast. The alternative is a separate threshold for each kind: that guarantees 90% in each group without a volatility model, at the price of fewer cases behind each threshold. The numbers are limits for a large calibration sample with the same share of stressed days as the future. If stress becomes more frequent than in the calibration sample, the overall coverage ${perfect ? "stays at 90% here, because the scores do not depend on the kind of day" : "falls below 90%"}.`
      };
    }
  });
})();
