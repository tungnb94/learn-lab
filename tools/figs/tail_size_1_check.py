"""Checks behind the numbers of the lesson tail-size-1, its questions and project 1 whose code is not in the lesson (no figure is drawn).
python tools/figs/tail_size_1_check.py [part ...] [folder with the two Kenneth French daily CSV files]
Parts (each runs in under a minute; no part named = a):
a  formulas: law of max|W|, the t3 table, the two kinds of year, the autocorrelation factors, problems x1, x2 and x7
b  simulation, seed 0: independent t3 days, 2 million years
f  simulations, seed 0: AR(1) years, smoothed marks (x7)
c  with data: worst 5% of drawdown days and their peaks, windows above 40%, autocorrelation by period, the why-box, question 4
d  with data: the remarks after the minimum-CDaR lab: gap to minimum variance, serial correlation of the yearly gaps, in-sample means.
   "d" alone repeats the lesson's rule, "d max" has the maximum drawdown as objective, "d demeaned" removes the sample means before the fit
e  with data: acceptance numbers of project 1 (Goldberg-Mahmoud, US equity 1982 to 2013)
Data: daily factors and 49 industry portfolios (daily, value-weighted), downloaded 31 December 2026.
"""
import sys, os, numpy as np
from scipy.stats import norm, t as student
from scipy.optimize import brentq
args = sys.argv[1:]; folder = next((a for a in args if os.path.isdir(a)), None); parts = [a for a in args if a != folder] or ["a"]

def G(x):                                          # P(max |W_t| on [0,1] > x), series from the reflection principle
    x = np.asarray(x, float)[..., None]; k = np.arange(200)
    return 1 - 4 / np.pi * np.sum((-1.)**k / (2 * k + 1) * np.exp(-(2 * k + 1)**2 * np.pi**2 / (8 * x**2)), -1)
def mdd(x):                                        # maximum drawdown of each column of additive returns
    s = np.vstack([np.zeros(x.shape[1]), np.cumsum(x, axis=0)]); return (np.maximum.accumulate(s, axis=0) - s).max(axis=0)
def dds(x): s = np.r_[0, np.cumsum(x)]; return (np.maximum.accumulate(s) - s)[1:]
def cdar(D, a):
    D = np.sort(D)[::-1]; k = (1 - a) * len(D); j = int(k + 1e-9); return (D[:j].sum() + (k - j) * D[min(j, len(D) - 1)]) / k
def market():
    import pandas as pd
    d = pd.read_csv(os.path.join(folder, "F-F_Research_Data_Factors_daily.csv"), skiprows=4, index_col=0)
    d = d[pd.to_numeric(d.index, errors="coerce").notna()].astype(float); return d.index.astype(int).to_numpy(), (d["Mkt-RF"] + d["RF"]).to_numpy() / 100

if "a" in parts:
    g = np.linspace(1e-3, 12, 200001); print("max|W|: mean", np.trapezoid(G(g), g).round(4), "sqrt(pi/2)", np.sqrt(np.pi / 2).round(4), "median", round(brentq(lambda x: G(x) - .5, .5, 3), 4), " G(2) and 4 Phibar(2):", G(2.), 4 * norm.sf(2))
    jump = lambda y: 252 * student.sf(y * np.sqrt(252 * 3), 3)                 # t3 has variance 3
    for y in (3, 4, 5): print(f"t3 table, y = {y}: Brownian {4 * norm.sf(y):.7f}  one jump {jump(y):.5f}")
    y = brentq(lambda y: 4 * norm.sf(y) - jump(y), 2, 6); print("the two cross at", round(y, 2), "annual vols; at 17%: log drawdown", round(.17 * y, 2), "fall", round(1 - np.exp(-.17 * y), 3))
    v1, v2, p = .12, .30, .2; s = np.sqrt((1 - p) * v1**2 + p * v2**2); mix = lambda x: (1 - p) * G(x / v1) + p * G(x / v2)
    print("two kinds of year: variance", (1 - p) * v1**2 + p * v2**2, "vol", s.round(4), "mean vol", (1 - p) * v1 + p * v2, "E MDD", round(1.2533 * ((1 - p) * v1 + p * v2), 4), (1.2533 * s).round(4),
          "median", round(brentq(lambda x: mix(x) - .5, .02, 2), 4), round(brentq(lambda x: G(x / s) - .5, .02, 2), 4), "P(>0.5)", G(.5 / s).round(5), mix(.5).round(4), "G(1.667)", G(.5 / v2).round(4), "calm part", ((1 - p) * G(.5 / v1)).round(6))
    for f in (.1, .13, -.08, .2, .4): print("phi", f, "factor", np.sqrt((1 + f) / (1 - f)).round(3), " fixed shock variance: vol x", (1 / np.sqrt(1 - f * f)).round(3), "drawdown x", round(1 / (1 - f), 3))
    print("x1: factor", np.exp(-1 / 8).round(4), "kurtosis", round(3 * np.e, 2), "| b: reference", (4 * norm.sf(2.5)).round(4), G(2.5).round(4), "mixture", (.8 * 4 * norm.sf(2.5 / .5**.5) + .2 * 4 * norm.sf(2.5 / 3**.5)).round(4),
          (.8 * G(2.5 / .5**.5) + .2 * G(2.5 / 3**.5)).round(4), "tails", norm.sf([2.5, 2.5 / .5**.5, 2.5 / 3**.5]).round(6), "| c:", round(.8 * .5**.5 + .2 * 3**.5, 3))
    r = np.array([[2, 1], [-4, 0], [1, -2], [-3, 1], [2, -3], [4, 2], [-1, 1], [2, 1]], float); y = np.vstack([[0, 0], np.cumsum(r, 0)]); P = y @ [.5, .5]; D = (np.maximum.accumulate(P) - P)[1:]
    print("x2: cumulative", P[1:], "drawdowns", D, "average", D.mean(), "CDaR .75", cdar(D, .75), "CDaR .7", round(cdar(D, .7), 3), "| contributions", .5 * ((y[1] - y[4]) + (y[1] - y[5])) / 2,
          "| alone", [(dds(r[:, i]), cdar(dds(r[:, i]), .75)) for i in (0, 1)])
    for e in ([2, -3, -1, 4, -5, -2, 3, 1, -1, 2], [2, -3, 4, -1, 3, -5, 2, -2, 1, -1]): D = dds(np.array(e, float)); print("lesson, ten weeks:", D, "average", D.mean(), "CDaR .8", cdar(D, .8), "CDaR .75", cdar(D, .75))
    th = .3; v = (1 - th)**2 + th**2; rho = th * (1 - th) / v; q = 1 / v; print("x7: volatility factor", round(v**.5, 3), "autocorrelation", round(rho, 3), "1/factor", round(v**-.5, 3), "q", round(q, 3), "share", round(2 * q - q * q, 3), "long-run variance", round(v * (1 + 2 * rho), 3), "half Kelly", round(q / 2, 2))

if "b" in parts:
    rng = np.random.default_rng(0); c = np.zeros(3); N = 2_000_000
    for _ in range(N // 50_000): c += [(mdd(rng.standard_t(3, (252, 50_000)) / np.sqrt(3 * 252)) > y).sum() for y in (3, 4, 5)]
    print("independent t3 days, P(MDD > 3, 4, 5 annual vols):", c / N, "+-", (np.sqrt(c) / N).round(6))

if "f" in parts:
    rng = np.random.default_rng(0)
    for phi in (0, .1, .2):                        # one year of AR(1) days with normal shocks and unit variance, 100 days of burn-in
        e = rng.standard_normal((352, 100_000)) * np.sqrt(1 - phi**2); x = np.zeros_like(e)
        for i in range(1, 352): x[i] = phi * x[i - 1] + e[i]
        m = mdd(x[100:]).mean() / 252**.5; base = m if phi == 0 else base; print("AR(1) phi", phi, "mean MDD in annual vols", m.round(4), "ratio", (m / base).round(3), "limit", np.sqrt((1 + phi) / (1 - phi)).round(3))
    e = rng.standard_normal((253, 100_000)); sm = .7 * e[1:] + .3 * e[:-1]; print("x7: MDD in own volatilities, smoothed over true:", (mdd(sm).mean() / sm.std() / mdd(e[1:]).mean()).round(3))

if "c" in parts:
    date, R = market(); r = np.log1p(R); n = len(r); S = np.r_[0, np.cumsum(r)]; M = np.maximum.accumulate(S); D = (M - S)[1:]; print(n, "days", date[0], date[-1])
    k = int(.05 * n); i = np.argsort(D)[::-1][:k]; pk = M[1:][i]; u, cnt = np.unique(pk, return_counts=True)
    print("worst 5%:", k, "days, drawdown at least", round(100 * (1 - np.exp(-D[i].min())), 2), "%; peaks:", [(int(date[np.where(S == x)[0][0] - 1]), int(c)) for x, c in zip(u, cnt)], " largest fall", round(100 * (1 - np.exp(-D.max())), 1))
    W = np.stack([r[s:s + 252] for s in range(0, n - 252, 21)], axis=1); st = date[np.arange(0, n - 252, 21)]; w = 100 * (1 - np.exp(-mdd(W))); print(W.shape[1], "windows; quantiles 5, 50, 95, 99%:", np.quantile(w, [.05, .5, .95, .99]).round(1))
    print("  start years of the windows at or above the 99% point:", sorted(set(st[w >= np.quantile(w, .99)] // 10000)), " above 40%:", sorted(set(st[w > 40] // 10000)), " P(> 25%)", (w > 25).mean().round(3))
    yr = 100 * (1 - np.exp(-mdd(np.stack([r[s:s + 252] for s in range(0, n - 251, 252)], axis=1)))); print("  separate years:", len(yr), " above 40%:", int((yr > 40).sum()), " above 20%:", (yr > 20).mean().round(3))
    rng = np.random.default_rng(0); sh = 100 * (1 - np.exp(-mdd(r[rng.integers(0, n, (252, 100_000))]))); print("  shuffled days: P(> 25%)", (sh > 25).mean().round(3), " P(> 40%) data over shuffled", ((w > 40).mean() / (sh > 40).mean()).round(0))
    ac = lambda x: np.corrcoef(x[1:], x[:-1])[0, 1]
    for a, b in ((1926, 2026), (1933, 1999), (2000, 2026), (1982, 2013)): x = R[(date // 10000 >= a) & (date // 10000 <= b)]; print("  first autocorrelation", a, b, ac(x).round(3), "of log returns", ac(np.log1p(x)).round(3))
    f = lambda x: (np.quantile(x, [.5, .99]).round(1), (x > 20).mean().round(3), (x > 40).mean().round(4)); win = lambda s, H=252, step=21: 100 * (1 - np.exp(-mdd(np.stack([s[i:i + H] for i in range(0, len(s) - H, step)], axis=1))))
    P = 100_000; nrm = lambda s, H=252: 100 * (1 - np.exp(-mdd(s.mean() + s.std() * rng.standard_normal((H, P)))))
    print("question 4. all days: median and 99%, P(>20%), P(>40%)", f(win(r))); s = r[date >= 19460101]; print("  since 1946: vol", (s.std() * 252**.5).round(3), "all:", (r.std() * 252**.5).round(3), f(win(s)), "normal days, 99%:", np.quantile(nrm(s), .99).round(1))
    ew = np.empty(n); v = r[:60].var()
    for t in range(n): ew[t] = v; v = .94 * v + .06 * r[t]**2
    lev = np.minimum(17 / np.sqrt(252 * ew), 4) if r.std() > 0.5 else np.minimum(.17 / np.sqrt(252 * ew), 4); s = r * lev; s = s * r.std() / s.std(); print("  scaled by the forecast: vol", (s.std() * 252**.5).round(3), f(win(s)), "normal 99%:", np.quantile(nrm(s), .99).round(1))
    X = np.stack([r[i:i + 252] for i in range(0, n - 252, 21)], axis=1); print("  weekly view:", f(100 * (1 - np.exp(-mdd(np.add.reduceat(X, np.arange(0, 252, 5), axis=0)))))); print("  half a year:", f(win(r, 126)), "median ratio", (np.median(win(r, 126)) / np.median(win(r))).round(2))

if "d" in parts:
    import pandas as pd, scipy.sparse as sp
    from scipy.optimize import linprog, nnls
    lines = open(os.path.join(folder, "49_Industry_Portfolios_Daily.csv")).read().splitlines(); i = next(j for j, l in enumerate(lines) if "Average Value Weighted Returns" in l) + 2
    end = next(j for j in range(i, len(lines)) if not lines[j][:8].isdigit()); F = pd.DataFrame([l.split(",") for l in lines[i:end]]).astype(float).set_index(0).replace([-99.99, -999], np.nan)
    X = F.loc[19700101:].dropna().to_numpy(); print(X.shape, int(F.loc[19700101:].dropna().index[0]), int(F.index[-1]))
    def min_cdar(X, a):                            # the linear programme of the lesson
        N, n = X.shape; Y = np.cumsum(X, axis=0); I, O, o = sp.identity(N), sp.csr_matrix((N, N)), sp.csr_matrix((N, 1))
        A = sp.vstack([sp.hstack([Y, o, -I, O]), sp.hstack([sp.csr_matrix((N, n + 1)), sp.diags(np.ones(N - 1), -1) - I, O]), sp.hstack([-Y, -np.ones((N, 1)), I, -I])])
        return linprog(np.r_[np.zeros(n), 1, np.zeros(N), np.full(N, 1 / ((1 - a) * N))], A.tocsr(), np.zeros(3 * N), sp.csr_matrix(np.r_[np.ones(n), np.zeros(2 * N + 1)][None]), [1], method="highs-ipm",
                       bounds=[(0, None)] * n + [(None, None)] + [(0, None)] * (2 * N)).x[:n]
    def min_var(X):
        L = np.linalg.cholesky(np.cov(X.T)).T; K = 1e3 * np.abs(L).max(); n = len(L); w = nnls(np.vstack([L, np.full(n, K)]), np.r_[np.zeros(n), K])[0]; return w / w.sum()
    W, H = 1260, 252; S = range(W, len(X) - 20, H); which = [a for a in parts if a in ("max", "demeaned")] or ["cdar"]   # "d" alone: the lesson's rule; "d max" or "d demeaned": the two variants (each under a minute)
    rule = {"cdar": lambda A: min_cdar(A, .95), "max": lambda A: min_cdar(A, 1 - 1 / W), "demeaned": lambda A: min_cdar(A - A.mean(0), .95)}[which[0]]
    wv = [min_var(X[s - W:s]) for s in S]; wc = [rule(X[s - W:s]) for s in S]; yv, yc = (np.array([dds(X[s:s + H] @ q).max() for s, q in zip(S, w)]) for w in (wv, wc)); g = yc - yv
    print(which[0], "- minimum variance, next year's maximum drawdown:", g.mean().round(2), "+-", (g.std(ddof=1) / len(g)**.5).round(2), " years", len(g), " first autocorrelation of the gaps", np.corrcoef(g[1:], g[:-1])[0, 1].round(2),
          " without the last, shorter year:", g[:-1].mean().round(2), " share of years with a deeper drawdown", (g > 0).mean().round(2))
    print("  in-sample mean, % a year:", np.mean([252 * X[s - W:s].mean(0) @ q for s, q in zip(S, wc)]).round(1), "against minimum variance", np.mean([252 * X[s - W:s].mean(0) @ q for s, q in zip(S, wv)]).round(1))

if "e" in parts:
    import pandas as pd
    from numpy.lib.stride_tricks import sliding_window_view as sw
    from scipy.signal import lfilter
    date, R = market(); R = R[(date >= 19820101) & (date <= 20131231)]; n = len(R); V = np.exp(np.r_[0, np.cumsum(np.log1p(R))])
    print(n, "days; volatility", (R.std() * 252**.5).round(4), " daily ES 90%", (-np.sort(R)[:n // 10].mean()).round(4), " first autocorrelation", np.corrcoef(R[1:], R[:-1])[0, 1].round(3))
    for h in (125, 250, 1250):                     # every path of h days, largest fall from a peak inside the path, mean of the largest 10%
        Wd = sw(V, h + 1); m = np.sort((1 - Wd / np.maximum.accumulate(Wd, axis=1)).max(axis=1))[::-1]; print(f"  paths of {h} days: {len(m)} paths, CED 90% {m[:len(m) // 10].mean():.3f}, threshold {m[len(m) // 10]:.3f}, largest {m[0]:.3f}")
    x = pd.Series(R); h = 125; phi = x.rolling(h).corr(x.shift(1)); Wd = sw(V, h + 1); md = pd.Series((1 - Wd / np.maximum.accumulate(Wd, axis=1)).max(axis=1), index=range(h - 1, n))
    es = x.rolling(h).apply(lambda a: -np.sort(a)[:12].mean(), raw=True); print("  rolling 125 days: correlation of the autocorrelation with volatility, ES, maximum drawdown:", phi.corr(x.rolling(h).std()).round(2), phi.corr(es).round(2), phi.corr(md).round(2))
    rng = np.random.default_rng(0); N = 2_000_000; e = rng.standard_normal(N); base = {}
    for fixed in ("shock", "return"):              # AR(1), 2 million days cut into paths of 125 days
        for k in (0, .2, .4):
            y = lfilter([1], [1, -k], .1 * e * (np.sqrt(1 - k * k) if fixed == "return" else 1)); q = np.sort(mdd(y.reshape(-1, 125).T))[::-1]; out = np.array([y.std(), -np.sort(y)[:N // 10].mean(), q[:len(q) // 10].mean()])
            base[fixed] = out if k == 0 else base[fixed]; print(f"  fixed {fixed} variance, kappa {k}: volatility, ES 90%, six-month CED 90% relative to kappa 0:", (out / base[fixed]).round(3))
