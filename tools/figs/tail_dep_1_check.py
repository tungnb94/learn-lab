"""Checks behind the numbers of the lesson tail-dep-1 whose code is not in the lesson (no figure is drawn).
python tools/figs/tail_dep_1_check.py [folder with the two Kenneth French daily CSV files]

1. Attainable correlations of two lognormals; prices driven by one Brownian motion.
2. Model A (normal, rho 0.5) against model B (coin between rho 0.4 and 0.9): tail of the sum, the table.
3. Five names, all pairs 0.5: all five in their worst 1%, Gaussian copula against t copula with nu = 4.
4. Deep question 2: correlation of the pair that is equal above the 99% level, with an independent or a countermonotone rest.
5. With the data folder: the remarks after the lab (years of the joint days, volatility-standardised returns).
Without the folder, part 5 is skipped. Data: 49 industry portfolios (daily, value-weighted), files downloaded 31 December 2026.
"""
import sys, os, numpy as np
from scipy.stats import norm, t as student, chi2, rankdata
from scipy.optimize import brentq
from scipy.integrate import quad

# ---- 1
def rng_ln(a, b):
    den = np.sqrt(np.expm1(a * a) * np.expm1(b * b)); return np.expm1(-a * b) / den, np.expm1(a * b) / den
print("1. lognormal (1,2)", np.round(rng_ln(1, 2), 4), " (1,4)", np.round(rng_ln(1, 4), 4))
print("   one Brownian motion, vol 0.2 and 0.6, after 1, 5, 10 years:", [round(rng_ln(.2 * T ** .5, .6 * T ** .5)[1], 3) for T in (1, 5, 10)])

# ---- 2
mix = ((.8, .4), (.2, .9))
def joint(p, r):                                   # P(both above their (1-p) quantile), normal pair
    z = norm.isf(p); return quad(lambda x: norm.pdf(x) * norm.sf((z - r * x) / np.sqrt(1 - r * r)), z, z + 12, epsabs=1e-15)[0]
tailA = lambda x, v=lambda r: 2 * (1 + r): norm.sf(x / np.sqrt(v(.5)))
tailB = lambda x, v=lambda r: 2 * (1 + r): sum(w * norm.sf(x / np.sqrt(v(r))) for w, r in mix)
print("2. P(sum > 6): A %.3e  B %.3e  parts %.3e %.3e  ratio %.3f  limit of VaR ratio %.4f" % (tailA(6), tailB(6), norm.sf(6 / 2.8 ** .5), norm.sf(6 / 3.8 ** .5), tailB(6) / tailA(6), (3.8 / 3) ** .5))
for name, v in (("pair's sum", lambda r: 2 * (1 + r)), ("mean of 50", lambda r: r + (1 - r) / 50)):
    for p in (.01, .001):
        a = norm.isf(p) * np.sqrt(v(.5)); b = brentq(lambda x: tailB(x, v) - p, 0, 40); print("   VaR", name, 1 - p, round(a, 3), round(b, 3), round(b / a, 3))
for p in (.01, .001):
    a = joint(p, .5); b = sum(w * joint(p, r) for w, r in mix); print("   both in worst", p, "%.3e %.3e" % (a, b), round(b / a, 2))

# ---- 3
def all_gauss(p, d, r=.5, s=1.):                   # one-factor form of equal correlation r; s scales the level
    z = s * norm.isf(p) if s == 1. else s
    return quad(lambda m: norm.pdf(m) * norm.sf((z - np.sqrt(r) * m) / np.sqrt(1 - r)) ** d, -9, 14, epsabs=1e-16, limit=200)[0]
def all_t(p, d, nu, r=.5, n=4000):                 # mix over the common scale: X = Z / sqrt(V), V = chi2/nu
    q = student.isf(p, nu); u = (np.arange(n) + .5) / n; z = q * np.sqrt(chi2.ppf(u, nu) / nu); x, w = np.polynomial.legendre.leggauss(400); x, w = 2.5 + 11.5 * x, 11.5 * w
    return float(np.mean((w * norm.pdf(x) * norm.sf((z[:, None] - np.sqrt(r) * x) / np.sqrt(1 - r)) ** d).sum(axis=1)))
for d in (2, 5):
    a, b = all_gauss(.01, d), all_t(.01, d, 4); print("3. %d names: Gaussian %.2e (once in %.0f years)  t4 %.2e (once in %.1f years)  factor %.1f" % (d, a, 1 / a / 252, b, 1 / b / 252, b / a))

# ---- 4
q = norm.isf(.01); c_ind = .01 + q * norm.pdf(q) + norm.pdf(q) ** 2 / .99
low = quad(lambda u: norm.ppf(u) * norm.ppf(.99 - u), 0, .99, epsabs=1e-12, limit=400)[0]       # countermonotone on (0, 0.99)
print("4. equal above 99%%: independent rest %.4f (parts %.4f, %.4f), countermonotone rest %.3f" % (c_ind, .01 + q * norm.pdf(q), norm.pdf(q) ** 2 / .99, .01 + q * norm.pdf(q) + low))

# ---- 5
if len(sys.argv) > 1:
    import pandas as pd
    d = pd.read_csv(os.path.join(sys.argv[1], "49_Industry_Portfolios_Daily.csv"), skiprows=9, nrows=26360, index_col=0)
    d.columns = d.columns.str.strip(); d.index = d.index.astype(int); d = d.astype(float).mask(lambda x: x <= -99).loc[19700101:].dropna()
    L = -d.to_numpy(); n, m = L.shape; pair = np.triu_indices(m, 1)
    worst = lambda L, k: np.argsort(np.argsort(-L, axis=0), axis=0) < k
    def gj(p, r):
        z = norm.isf(p); x, w = np.polynomial.legendre.leggauss(80); x, w = z + 4.5 * (x + 1), 4.5 * w
        return np.sum(w * norm.pdf(x) * norm.sf((z - r * x) / np.sqrt(1 - r * r)))
    def ewma(L, lam=0.94):
        s, out = L[:250].var(axis=0), np.empty_like(L)
        for i, x in enumerate(L):
            out[i] = x / np.sqrt(s); s = lam * s + (1 - lam) * x ** 2
        return out[250:]
    W = worst(L, 143); c = W.sum(axis=1); yr = d.index.to_numpy() // 10000
    print("5. days", n, "first", d.index[0], "last", d.index[-1], "| all 49:", int((c == 49).sum()), "| at least 40:", int((c >= 40).sum()), dict(zip(*map(lambda a: a.tolist(), np.unique(yr[c >= 40], return_counts=True)))))
    S = ewma(L); n2 = len(S); k = round(.01 * n2); G = np.corrcoef(norm.ppf(rankdata(S, axis=0) / (n2 + 1)).T); W = worst(S, k)
    both = (W.T.astype(int) @ W)[pair]; ex = np.array([n2 * gj(k / n2, r) for r in G[pair]])
    rng = np.random.default_rng(0); A = np.linalg.cholesky(G)
    sim = np.mean([(worst(rng.standard_normal((n2, m)) @ A.T, k).sum(axis=1) >= 40).sum() for _ in range(20)])
    print("   standardised: days", n2, "k", k, "median pair ratio", np.median(both / ex).round(2), "days with at least 40:", int((W.sum(axis=1) >= 40).sum()), "refitted Gaussian copula:", sim)
