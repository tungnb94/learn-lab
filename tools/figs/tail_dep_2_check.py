"""Checks behind the numbers of the lesson tail-dep-2 and of its questions whose code is not in the lesson (no figure is drawn).
python tools/figs/tail_dep_2_check.py [part ...] [folder with the two Kenneth French daily CSV files]
Parts (each runs in under a minute; no part named = a b c):
a  lambda(p) for Gaussian and t copulas; t5 by hand; variance of selected days and the correlation it implies; exceedance correlation
b  factor model, simulation of 2e7 pairs, seed 0 (table of the lesson)
c  heavy factor and one-sided selection (4e6 days, seed 0); two-factor problem (Pareto parts, 4e7 pairs, seed 1); other numbers of the questions
d  with data: block-bootstrap intervals of lab 1, details of lab 2, deep question 4 (residuals after the market)
e  with data: acceptance numbers of the project on the factor model (tail-dep-p1)
f  with data: acceptance numbers of the replication of Ang and Chen (tail-dep-p2)
Data: 49 industry portfolios (daily, value-weighted) and daily factors, downloaded 31 December 2026.
"""
import sys, os, numpy as np
from scipy.stats import norm, t as student, rankdata
from scipy.optimize import brentq
args = sys.argv[1:]; folder = next((a for a in args if os.path.isdir(a)), None); parts = [a for a in args if a != folder] or list("abc")

def gauss(p, r):                                   # lambda(p), Gaussian copula
    z = norm.isf(p); x, w = np.polynomial.legendre.leggauss(120); x, w = z + 4.5 * (x + 1), 4.5 * w
    return float(np.sum(w * norm.pdf(x) * norm.sf((z - r * x) / np.sqrt(1 - r * r))) / p)
def tcop(p, r, nu, n=20000):                       # lambda(p), t copula: average of 2 P(X2 > t | X1 = t) over the tail
    x = student.isf((np.arange(n) + .5) / n * p, nu); return float(2 * np.mean(student.sf((1 - r) * x / np.sqrt((1 - r * r) * (nu + x * x) / (nu + 1)), nu + 1)))
tlim = lambda r, nu: 2 * student.sf(np.sqrt((nu + 1) * (1 - r) / (1 + r)), nu + 1)
var1 = lambda p: (lambda z, h: 1 + z * h - h * h)(norm.isf(p), norm.pdf(norm.isf(p)) / p)       # Var(x | x > z), P(x > z) = p
var2 = lambda p: 1 + 2 * norm.isf(p / 2) * norm.pdf(norm.isf(p / 2)) / p                        # Var(x | |x| > z)
rA = lambda r, v: r / np.sqrt(r * r + (1 - r * r) / v)
def exceed(r, th, n=200):                          # correlation of a normal pair given both beyond th
    x, w = np.polynomial.legendre.leggauss(n); x, w = th + 4.5 * (x + 1), 4.5 * w; X, Y = np.meshgrid(x, x)
    f = np.exp(-(X * X - 2 * r * X * Y + Y * Y) / (2 * (1 - r * r))) * np.outer(w, w); f /= f.sum(); mx = (f * X).sum()
    return ((f * X * Y).sum() - mx * mx) / ((f * X * X).sum() - mx * mx)

if "a" in parts:
    P = (.05, .01, .001, 1e-4)
    for r in (.5, .7, .9): print("a. Gaussian", r, [round(gauss(p, r), 3) for p in P])
    for r in (0, .5): print("   t4", r, [round(tcop(p, r, 4), 3) for p in P], "limit", round(tlim(r, 4), 4))
    print("   t10 0.5 at 1%:", round(tcop(.01, .5, 10), 3), "limit", round(tlim(.5, 10), 3), "| t5 by hand:", round(.5 - 4 / (3 * np.pi), 4), "scipy", round(2 * student.sf(5 ** .5, 5), 4))
    Q = (.5, .1, .05, .01, .001)
    print("   two-sided: variance", [round(var2(p), 3) for p in Q], "rho_A", [round(rA(.5, var2(p)), 3) for p in Q])
    print("   one-sided: variance", [round(var1(p), 3) for p in Q], "rho_A", [round(rA(.5, var1(p)), 3) for p in Q])
    print("   lab reading: rho 0.75, normal worst 5%%: %.3f; ratio 1.40: %.3f | rho 0.72, normal: %.3f; ratios 0.75, 0.21: %.3f %.3f" % (rA(.75, var1(.05)), rA(.75, 1.40), rA(.72, var1(.05)), rA(.72, .75), rA(.72, .21)))
    print("   exceedance correlation, rho 0.5, theta 0, 1, 2:", [round(exceed(.5, t), 3) for t in (0, 1, 2)])
    print("   R2 to lambda, alpha 3:", [round(R ** 1.5 / (R ** 1.5 + (1 - R) ** 1.5), 3) for R in (.3, .5, .7)])
    for p in (1e-2, 1e-3, 1e-4): print("   q1: log lambda / log p at", p, round(np.log(gauss(p, .5)) / np.log(p), 3))
    k = brentq(lambda k: (2 * .01 - 1 + .99 ** k) / .01 - .33, 1, 2); rg = brentq(lambda r: gauss(.01, r) - .33, .1, .99)
    print("   x2: kappa %.4f, Gumbel at 0.1%% %.4f, limit %.4f | Gaussian rho %.3f, at 0.1%% %.3f, at 0.01%% %.3f" % (k, (2 * .001 - 1 + .999 ** k) / .001, 2 - k, rg, gauss(.001, rg), gauss(1e-4, rg)))
    print("   q3: %.3f" % rA(.10, 10))
    from scipy.integrate import quad                # t4 factor scaled to variance one, R2 = 0.5: exact variance of the worst days, then formula (5)
    for p in (.05, .01, .001):
        q = student.isf(p, 4); m1 = quad(lambda x: x * student.pdf(x, 4), q, np.inf)[0] / p; m2 = quad(lambda x: x * x * student.pdf(x, 4), q, np.inf)[0] / p
        print("   t4 factor, worst", p, "variance ratio %.3f, correlation %.3f (all days %.3f)" % ((m2 - m1 * m1) / 2, rA(.5 ** .5, (m2 - m1 * m1) / 2), .5 ** .5))

if "b" in parts:
    rng = np.random.default_rng(0); N = 20_000_000; F = rng.standard_t(3, N)          # scale is irrelevant: only shares of variance enter
    lam = lambda x, y: [round(float(((x > q) & (y > q)).mean() / p), 3) for p in (.05, .01, .001, 1e-4) for q in [np.quantile(np.r_[x, y], 1 - p)]]
    for R2 in (.3, .5, .7):
        x = np.sqrt(R2) * F + np.sqrt(1 - R2) * rng.standard_t(3, N); y = np.sqrt(R2) * F + np.sqrt(1 - R2) * rng.standard_t(3, N); print("b. t3 noise, R2", R2, lam(x, y)); del x, y
    rng = np.random.default_rng(0); F = rng.standard_t(3, N) / 3 ** .5               # normal noise: a second stream, seed 0 again, factor scaled to variance one
    for R2 in (.3, .5, .7):
        x = R2 ** .5 * F + (1 - R2) ** .5 * rng.standard_normal(N); y = R2 ** .5 * F + (1 - R2) ** .5 * rng.standard_normal(N)
        if R2 == .5: print("   normal noise, R2 0.5", lam(x, y))
    print("   Monte Carlo standard error at 0.01%: about", round((.4 * .6 / 2000) ** .5, 3))

if "c" in parts:
    rng = np.random.default_rng(0); N = 4_000_000; x = rng.standard_t(4, N) / 2 ** .5; v = rng.standard_t(4, N) / 2 ** .5; y = (x + v) * .5 ** .5
    print("c. t4 factor, R2 0.5, t4 noise: all days", np.corrcoef(x, y)[0, 1].round(3), [(p, np.corrcoef(x[A], y[A])[0, 1].round(3), x[A].var().round(2)) for p in (.05, .01, .001) for A in [x > np.quantile(x, 1 - p)]])
    del x, v, y; rng = np.random.default_rng(1); N = 40_000_000
    F, G, e1, e2 = (rng.pareto(3, N).astype("f4") - .5 for _ in range(4))
    lam = lambda x, y, p: float(((x > np.quantile(x, 1 - p)) & (y > np.quantile(y, 1 - p))).mean() / p)
    for p in (1e-2, 1e-4): print("   x3 at", p, "raw %.3f hedged %.3f loadings 0.8 and 0.4 %.3f" % (lam(F + .8 * G + e1, F + .8 * G + e2, p), lam(.8 * G + e1, .8 * G + e2, p), lam(.8 * G + e1, .4 * G + e2, p)))
    print("   x3 limits: %.3f %.3f %.3f %.3f" % (1.512 / 2.512, 1 / 2.512, .512 / 1.512, .064 / 1.064))
    w = np.r_[.2, np.ones(10) * .08]
    for a, c in ((2, 4), (3, 8)): K = 1 + c * (w ** a).sum(); print("   q7 alpha", a, "factor share %.3f, share of the large name %.3f" % (1 / K, (w[0] + c * w[0] ** a) / K))

if set(parts) & set("def"):
    import pandas as pd
    assert folder, "give the data folder"
    d = pd.read_csv(os.path.join(folder, "49_Industry_Portfolios_Daily.csv"), skiprows=9, nrows=26360, index_col=0)
    d.columns = d.columns.str.strip(); d.index = d.index.astype(int); full = d.astype(float).mask(lambda x: x <= -99); d = full.loc[19700101:].dropna()
    f = pd.read_csv(os.path.join(folder, "F-F_Research_Data_Factors_daily.csv"), skiprows=4, index_col=0)
    f = f[pd.to_numeric(f.index, errors="coerce").notna()].astype(float); f.index = f.index.astype(int); fall = f; f = f.loc[d.index]
    L = -d.to_numpy(); M = -(f["Mkt-RF"] + f["RF"]).to_numpy(); n, m = L.shape; iu = np.triu_indices(m, 1); names = list(d.columns)
    worst = lambda L, k: np.argsort(np.argsort(-L, axis=0), axis=0) < k
    def ewma(L, lam=0.94):
        s, out = L[:250].var(axis=0), np.empty_like(L)
        for i, x in enumerate(L):
            out[i] = x / np.sqrt(s); s = lam * s + (1 - lam) * x ** 2
        return out[250:]
    def inside(x, Y, A):
        x, Y = x[A] - x[A].mean(), Y[A] - Y[A].mean(axis=0); b = x @ Y / (x @ x); return b * np.sqrt((x @ x) / (Y ** 2).sum(axis=0)), b
    def lam_hat(L, p):
        k = round(p * len(L)); W = worst(L, k).astype(np.float32); return (W.T @ W)[iu] / k
    block = lambda n, b, rng: ((rng.integers(0, n, -(-n // b))[:, None] + np.arange(b)).ravel()[:n]) % n
    gj = lambda r: gauss(.01, r)

if "d" in parts:
    rng = np.random.default_rng(0)
    for name, x, Y in (("raw", M, L), ("standardised", ewma(M[:, None])[:, 0], ewma(L))):
        R = []
        for _ in range(300):
            i = block(len(x), 250, rng); X, Z = x[i], Y[i]; b = inside(X, Z, X == X)[1]; lo, hi = X >= np.quantile(X, .95), X <= np.quantile(X, .05)
            R.append([np.median(inside(X, Z, lo)[1] / b), np.median(inside(X, Z, hi)[1] / b), X[lo].var() / X.var(), X[hi].var() / X.var()])
        print("d.", name, "95% intervals: slope ratio worst, slope ratio best, variance ratio worst, variance ratio best", np.quantile(R, [.025, .975], axis=0).round(2).T.tolist())
    e = lam_hat(L, .01); o = np.argsort(e); print("   pairs at 1%: sd across pairs", e.std().round(3), "| independent-days formula", np.median(np.sqrt(e * (1 - e) / 143)).round(3), "at the median", round((.329 * .671 / 143) ** .5, 3),
                                                   "| lowest", [(names[iu[0][j]], names[iu[1][j]], e[j].round(2)) for j in o[:2]], "highest", [(names[iu[0][j]], names[iu[1][j]], e[j].round(2)) for j in o[-2:]], "| days at 0.2%:", round(.002 * n))
    b = np.array([np.cov(L[:, j], M)[0, 1] for j in range(m)]) / M.var(ddof=1); R = L - np.outer(M, b)
    for nm, X in (("residuals", R), ("standardised residuals", ewma(R))):
        r = np.corrcoef(norm.ppf(rankdata(X, axis=0) / (len(X) + 1)).T)[iu]; l = lam_hat(X, .01); g = np.array([gj(q) for q in r]); o = np.argsort(-l)[:5]
        print("   q4", nm, "median correlation", np.median(r).round(3), "Gaussian share", np.median(g).round(3), "observed 5%, 50%, 95%", np.quantile(l, [.05, .5, .95]).round(3), "above Gaussian", (l > g).mean().round(2), [(names[iu[0][i]], names[iu[1][i]], l[i].round(2)) for i in o])

if "e" in parts:
    def run(L, F, nm, p):
        n = len(F); k = round(p * n); b = (L - L.mean(0)).T @ (F - F.mean()) / n / F.var(); E = L - np.outer(F, b); W = worst(L, k); lam = (W.T.astype(int) @ W)[iu] / k
        lm = (W & (np.argsort(np.argsort(-F)) < k)[:, None]).sum(0) / k; qF = np.sort(F)[::-1][k]; qE = np.sort(E, axis=0)[::-1][k]
        for a in (3, 4):
            s = (b * qF) ** a / ((b * qF) ** a + qE ** a); pred = np.minimum(s[iu[0]], s[iu[1]])
            print("e.", nm, p, "alpha", a, "pairs: observed", np.median(lam).round(3), "predicted", np.median(pred).round(3), "correlation", np.corrcoef(lam, pred)[0, 1].round(2), "| with market: observed", np.median(lm).round(3), "predicted", np.median(s).round(3), "correlation", np.corrcoef(lm, s)[0, 1].round(2))
            if a == 3 and nm == "raw": o = np.argsort(pred - lam)[:5]; print("   largest under-predictions", [(names[iu[0][j]], names[iu[1][j]], lam[j].round(2), pred[j].round(2)) for j in o])
    run(L, M, "raw", .01); run(L, M, "raw", .005); run(ewma(L), ewma(M[:, None])[:, 0], "standardised", .01)

if "f" in parts:
    g = 1 + pd.concat([full, (fall["Mkt-RF"] + fall["RF"]).rename("M"), fall["RF"]], axis=1, join="inner") / 100; g.index = pd.to_datetime(g.index.astype(str)); g = g.loc["1963-07-01":"1998-12-31"]
    wk = np.log(g).groupby(pd.Grouper(freq="W-WED")).sum(min_count=1); w = wk.sub(wk["RF"], axis=0).dropna(axis=1, how="any").dropna(); print("f. weeks", len(w), "columns with complete data", w.shape[1] - 2)
    y = w["M"].to_numpy(); ys = (y - y.mean()) / y.std(); th = [0, .5, 1, 1.5]; rows = {}
    def stat(xs, ys):
        r = np.corrcoef(xs, ys)[0, 1]; q = np.array([exceed(r, t, 120) for t in th]); out = []
        for sgn in (-1, 1):
            c, k = [], []
            for t in th: A = (sgn * xs > t) & (sgn * ys > t); c.append(np.corrcoef(xs[A], ys[A])[0, 1]); k.append(A.sum())
            out.append((np.array(c), np.array(k)))
        (dn, nd), (up, nu) = out; H = np.sqrt((nd @ (dn - q) ** 2 + nu @ (up - q) ** 2) / (nd.sum() + nu.sum()))
        return [r, H, np.sqrt(nd @ (dn - q) ** 2 / nd.sum()), np.sqrt(nu @ (up - q) ** 2 / nu.sum()), *dn, *up, *q, nd[-1], nu[-1]]
    for c in w.columns:
        if c not in ("M", "RF"): x = w[c].to_numpy(); rows[c] = stat((x - x.mean()) / x.std(), ys)
    D = pd.DataFrame(rows, index=["rho", "H", "H-", "H+", "d0", "d.5", "d1", "d1.5", "u0", "u.5", "u1", "u1.5", "n0", "n.5", "n1", "n1.5", "nd", "nu"]).T
    print(D.round(3).loc[["Util", "Oil", "Trans", "Food"], ["rho", "H", "H-", "H+"]].to_string()); print("   means", D.mean().round(3).to_dict()); print("   H- above H+ in", int((D["H-"] > D["H+"]).sum()), "of", len(D), "| median rho", D.rho.median().round(3))
    rng = np.random.default_rng(0); r = D.rho.median(); o = []
    for _ in range(200):
        a = rng.standard_normal(len(w)); b = r * a + np.sqrt(1 - r * r) * rng.standard_normal(len(w)); o.append(stat(a, b)[2])
    print("   H- under a normal pair: mean", np.mean(o).round(3), "95% quantile", np.quantile(o, .95).round(3))
