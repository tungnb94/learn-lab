"""Checks behind the numbers of the lesson tail-size-2, its questions and projects 2 and 3 whose code is not in the lesson (no figure is drawn).
python tools/figs/tail_size_2_check.py [part ...] [folder with the Kenneth French daily factors CSV]
Parts (each runs in under a minute; no part named = a):
a  formulas: sensitivity of the Kelly size, locked days, break rates, the ES of the crash model, the learning rule, question 1, problems x3 to x6, numbers of question 8
b  simulation, seed 3: error of an empirical ES at 97.5% from n days of t4 losses, and the ES then taken
c  simulations, seed 0: question 3 (stop when the drawdown has recovered by a), question 8 (floor at a share of the peak, crash model)
d  with data: days with a fall beyond 1/m and their years; acceptance numbers of project 2 (HML before and after 2007)
e  simulation, seed 0: acceptance numbers of project 3 (a drawdown limit as a test)
Data: daily factors, downloaded 31 December 2026.
"""
import sys, os, numpy as np
from scipy.stats import norm, t as student
from scipy.optimize import brentq, minimize_scalar
args = sys.argv[1:]; folder = next((a for a in args if os.path.isdir(a)), None); parts = [a for a in args if a != folder] or ["a"]
mu, sg, lam, c = .10, .10, .05, .20
def fstar(mu=mu, sg=sg, lam=lam, c=c): A, B = mu / sg**2, 1 / c; return (A + B - np.sqrt((A - B)**2 + 4 * lam / sg**2)) / 2
def g(f, mu=mu, sg=sg, lam=lam, c=c): return f * mu - f * f * sg * sg / 2 + lam * np.log(1 - f * c)
def kfun(th, f): return -th * (f * mu - f * f * sg * sg / 2) + th * th * f * f * sg * sg / 2 + lam * ((1 - f * c)**-th - 1)
def theta(f): return brentq(kfun, 1e-6, 60, args=(f,))
def mdd(x): s = np.vstack([np.zeros(x.shape[1]), np.cumsum(x, axis=0)]); return (np.maximum.accumulate(s, axis=0) - s).max(axis=0)

if "a" in parts:
    f = fstar(); num = minimize_scalar(lambda x: -g(x), bounds=(0, 4.999), method="bounded").x; print("f*", f.round(4), "numerical", round(num, 4), "g", g(f).round(4), "g at f/2", g(f / 2).round(4), "g(3.75)", g(3.75).round(4), "theta at f/2 and 3.75", round(theta(f / 2), 2), round(theta(3.75), 2), "3.75/f*", (3.75 / f).round(3))
    print("rate:", [(l, fstar(lam=l).round(2)) for l in (.02, .05, .10, .20, .40)], " size:", [(x, fstar(c=x).round(2)) for x in (.1, .2, .3, .4)])
    print("growth kept at the true rate 0.05 by the sizes for 0.10 and 0.02:", (g(fstar(lam=.10)) / g(f)).round(3), (g(fstar(lam=.02)) / g(f)).round(3), " no crash in ten years:", np.exp(-.5).round(3), " loss at c = 0.3:", (f * .3).round(3))
    for k in (1, 2, 3, 5, 10): J = 1 - .93**k; print("locked", k, "days: fall", round(100 * J, 1), "largest m", round(1 / J, 1), "exposure at a 10% cushion", round(10 / J))
    for m in (5, 8, 10, 15): p = .01 * (3.06 * m / 100)**3.0; print("m", m, "breaks at", round(100 / m, 1), " expected days in 26,360:", round(26360 * p, 1), " in 25,200:", round(25200 * p, 1), " within 252 days:", round(100 * (1 - (1 - p)**252), 1))
    sd, pc = .10 / 252**.5, .05 / 252; q = brentq(lambda x: (1 - pc) * norm.sf(x / sd) + pc - .025, 0, .05); es = ((1 - pc) * sd * norm.pdf(q / sd) + pc * .2) / .025
    print("crash model: daily sd", round(100 * sd, 3), "normal ES 97.5%", round(100 * sd * norm.pdf(norm.ppf(.975)) / .025, 3), "exact ES with the crash", round(100 * es, 3), "size for 2%", round(.02 / es, 2), "crash costs", round(.02 / es * .2, 3), " ES budget of the example:", round(2 / 2.90, 2), round(2 / 2.23, 2))
    post = lambda X, T, m0=.10, tau=.05, s=.10: (m0 / tau**2 + X / s**2) / (1 / tau**2 + T / s**2); print("learning:", [round(post(*a), 4) for a in ((-.1, 1), (0, 1), (-.1, 1 / 12), (.2, 1))])
    h = lambda f: .1 - .01 * f - .025 * (.1 / (1 - .1 * f) + .3 / (1 - .3 * f)); f1 = brentq(h, 0, 3.33); print("q1: f*", round(f1, 3), "growth", round(.1 * f1 - .005 * f1**2 + .025 * (np.log(1 - .1 * f1) + np.log(1 - .3 * f1)), 4))
    for n in (1, 2, 4):
        A, B = mu / sg**2, 1 / (n * c); x = (A + B - np.sqrt((A - B)**2 + 4 * lam / (n * sg**2))) / 2; print("x3: n", n, "f", x.round(3), "total", (n * x).round(2), "crash loss", (n * x * c).round(3), "growth", (n * (x * mu - x * x * sg**2 / 2) + lam * np.log(1 - n * x * c)).round(3))
    P = lambda m, T=5: 1 - np.exp(-T * 83.5 * .34 * (1 - 1 / m)**(1 / .0262)); r5 = 83.5 * .34 * .95**(1 / .0262); m5 = brentq(lambda m: P(m) - .05, 2, 20)
    print("x4: P(5 years, m = 5)", P(5).round(4), "m for 5%", round(m5, 2), "| rate of falls above 5%", round(r5, 2), "power law at m = 5.33:", (1 - np.exp(-5 * r5 * (.05 * 5.33)**3)).round(3), "m for 5%", round(brentq(lambda m: 1 - np.exp(-5 * r5 * (.05 * m)**3) - .05, 1, 20), 2))
    th = np.log(.1) / np.log(.5); q = 2 / (1 + th); f2 = brentq(lambda x: theta(x) - th, .5, 4)
    print("x5: theta", round(th, 3), "q", round(q, 3), "| at 4.63: g'", round(mu - 4.63 * sg**2 - lam * c / (1 - 4.63 * c), 4), "k(1)", round(kfun(1, 4.63), 3), "theta", round(theta(4.63), 3), "bound", round(.5**theta(4.63), 2), "| size that meets it", round(f2, 3), "k(3.32, 2.39)", round(kfun(3.32, 2.39), 4), "growth", g(2.39).round(4), "share", (g(2.39) / g(fstar())).round(3), "crash", round(2.39 * c, 3))
    p6 = lambda X, T: post(X, T, .08, .04, .08); print("x6: posterior at the half-size line", [round(p6(.04 * T - .16, T), 4) for T in (1, 2, 4, 5)], "at -32%", round(p6(-.32, 3), 6), "P(X_1 <= -12%)", norm.cdf(-.20 / np.sqrt(.0064 + .0016)).round(4), "posterior at X_2 = 10%", round(p6(.10, 2), 4))
    m = fstar(); print("q8: growth with the floor", (.1 * g(m)).round(4), "exposure at a peak", (.1 * m).round(3), "crash", (.1 * m * c).round(3), "constant exposure:", g(.1 * m).round(4), [round(x, 4) for x in (.1 * m * mu, (.1 * m * sg)**2 / 2, lam * np.log(1 - .1 * m * c))])

if "b" in parts:
    rng = np.random.default_rng(3); q = student.ppf(.975, 4); true = student.pdf(q, 4) * (4 + q * q) / 3 / .025
    for n in (250, 1000):
        x = np.sort(rng.standard_t(4, (20_000, n)), axis=1)[:, ::-1]; k = .025 * n; j = int(k); es = (x[:, :j].sum(1) + (k - j) * x[:, j]) / k
        print(n, "days: relative sd of the estimate", (es.std() / true).round(3), " ES taken over budget: 5% and 95% points", np.quantile(true / es, [.05, .95]).round(2), "mean", (true / es).mean().round(3))

if "c" in parts:
    rng = np.random.default_rng(0); P, dt = 20_000, 1e-3; D, M, tau, on = np.zeros(P), np.zeros(P), np.zeros(P), np.ones(P, bool)
    while on.any():                                # D = |W|; stop when D is a = 1 below its running maximum
        j = np.where(on)[0]; D[j] = np.abs(D[j] + dt**.5 * rng.standard_normal(len(j))); M[j] = np.maximum(M[j], D[j]); tau[j] += dt; on[j] = M[j] - D[j] < 1
    print("q3: E MDD", M.mean().round(3), "(2)  E Lambda", tau.mean().round(3), "(2)  ratio", (M.mean() / np.sqrt(tau.mean())).round(3), "(1.414)  sqrt(pi/2)", np.sqrt(np.pi / 2).round(3))
    rho, P, dt, T = .9, 4000, 1 / 2520, 100
    for m in (fstar(), 2.0):                       # wealth V, peak M, cushion C = V - rho M, exposure m C; Euler steps of a tenth of a day
        V, Mx = np.ones(P), np.ones(P)
        for _ in range(int(T / dt)):
            C = V - rho * Mx; V = V + m * C * (mu * dt + sg * dt**.5 * rng.standard_normal(P) - c * (rng.random(P) < lam * dt)); Mx = np.maximum(Mx, V)
        x = np.log(V) / T; print(f"q8: m = {m:.2f}  growth of log wealth over {T} years {x.mean():.4f} +- {x.std() / P**.5:.4f}  (1 - rho) g(m) = {(1 - rho) * g(m):.4f}  lowest V / (rho M) {np.min(V / (rho * Mx)):.4f}")

if "d" in parts:
    import pandas as pd
    d = pd.read_csv(os.path.join(folder, "F-F_Research_Data_Factors_daily.csv"), skiprows=4, index_col=0); d = d[pd.to_numeric(d.index, errors="coerce").notna()].astype(float) / 100
    date = d.index.astype(int).to_numpy(); R = (d["Mkt-RF"] + d["RF"]).to_numpy()
    for m in (5, 8, 10, 15): i = np.where(R < -1 / m)[0]; print("m", m, "days with a fall beyond 1/m:", len(i), "years", sorted(set(int(x) for x in date[i] // 10000))[:12])
    h = d["HML"].to_numpy(); a, b = h[date < 20070101], h[date >= 20070101]; ann = lambda x: (round(252 * x.mean(), 4), round(x.std() * 252**.5, 4), round(x.mean() / x.std() * 252**.5, 3))
    S = np.r_[0, np.cumsum(a)]; worst = {k: (S[k:] - S[:-k]).min() for k in (1, 5, 21, 63)}; K = a.mean() / a.var(); emp = minimize_scalar(lambda f: -np.log1p(f * a).mean(), bounds=(0, .999 / -a.min()), method="bounded").x
    print("project 2. before 2007:", len(a), "days, mean, vol, Sharpe", ann(a), "t", round(ann(a)[2] * (len(a) / 252)**.5, 2), "worst 1, 5, 21, 63 days", {k: round(v, 4) for k, v in worst.items()}, "max drawdown, additive", round((np.maximum.accumulate(S) - S).max(), 3))
    print("  from 2007:", len(b), "days", ann(b)); k = int(.025 * len(a)); es = np.sort(-a)[::-1][:k].mean(); es5 = np.sort(-a[-1260:])[::-1][:31].mean(); sizes = [K, emp, K / 2, .01 / es, .01 / es5, .10 / -worst[63]]
    print("  ES 97.5%: all days", round(es, 5), "last 1,260 days", round(es5, 5), " sizes:", [round(float(x), 2) for x in sizes], " worst day at size 6:", round(6 * a.min(), 3))
    for f in sizes:
        o = []
        for x in (a, b): l = np.log1p(np.maximum(f * x, -.9999)); s = np.r_[0, np.cumsum(l)]; o += [round(252 * l.mean(), 4), round(1 - np.exp(-(np.maximum.accumulate(s) - s).max()), 3)]
        print(f"  size {f:5.2f}: before 2007 growth {o[0]:.3f}, drawdown {o[1]:.3f}; from 2007 growth {o[2]:.3f}, drawdown {o[3]:.3f}")

if "e" in parts:
    rng = np.random.default_rng(0); P, n = 20_000, 756
    def sim(sr, garch):                            # daily returns in units of daily volatility; t6 shocks with variance one; 500 days of burn-in
        v, out = np.ones(P), np.empty((n + 500, P))
        for t in range(n + 500): e = np.sqrt(v) * rng.standard_t(6, P) * np.sqrt(4 / 6); out[t] = e; v = .02 + .08 * e**2 + .90 * v if garch else v
        return out[500:] + sr / 252**.5
    md = lambda x: mdd(x) / 252**.5; se = lambda p: round(float(np.sqrt(p * (1 - p) / P)), 3)
    for garch in (False, True):
        a, b = sim(1., garch), sim(0., garch); A, B = md(a), md(b)
        for q in (.05, .20):
            L, T = np.quantile(A, 1 - q), np.quantile(a.sum(0), q); print(f"{'GARCH' if garch else 'independent'}, false alarms {q:.0%}: limit {L:.2f} annual vols, power {(B > L).mean():.3f} +- {se((B > L).mean())}; total profit below {T / 252**.5:.2f}: power {(b.sum(0) < T).mean():.3f}")
        if not garch: L0 = np.quantile(A, .95)
        else: print("  the 5% limit of independent days on GARCH paths: false alarms", (A > L0).mean().round(3), "power", (B > L0).mean().round(3))
    a = sim(1., False); b = a.copy(); b[252:] -= 2 / 252**.5; L, T = np.quantile(md(a), .95), np.quantile(a.sum(0), .05); print("Sharpe 1, then -1 after the first year: power of the drawdown limit", (md(b) > L).mean().round(3), " of total profit", (b.sum(0) < T).mean().round(3))
