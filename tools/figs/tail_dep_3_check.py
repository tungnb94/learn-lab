"""Checks behind the numbers of the lesson tail-dep-3 whose code is not in the lesson (no figure is drawn).
python tools/figs/tail_dep_3_check.py [part ...] [folder with the two Kenneth French daily CSV files]
Parts (each runs in under a minute; no part named = a b):
a  the three-position example; the stress example (banks fall by 8%)
b  minimum ES against minimum variance where the truth is known: ten assets, correlations 0.3, normal and t4, seed 0 for each row
c  with data: minimum ES against minimum variance on 49 industries, long only, refitted every 250 days on 500 days (acceptance of tail-dep-p3)
d  with data: the remarks after the lab (market on the tail days of the hedged book, two dates)
Data: 49 industry portfolios (daily, value-weighted) and daily factors, downloaded 31 December 2026.
"""
import sys, os, numpy as np
from scipy.stats import norm, t as student, chi2
from scipy.optimize import linprog, minimize
from scipy.sparse import eye, hstack, csr_matrix
args = sys.argv[1:]; folder = next((a for a in args if os.path.isdir(a)), None); parts = [a for a in args if a != folder] or list("ab")

def min_es(X, a, long_only=False):                 # X: losses, T x d. Linear programme in (w, z, u): min z + sum(u) / ((1-a) T), u >= X w - z, u >= 0, sum(w) = 1
    T, d = X.shape; c = np.r_[np.zeros(d), 1, np.ones(T) / ((1 - a) * T)]; A = hstack([csr_matrix(X), -np.ones((T, 1)), -eye(T)]).tocsr()
    r = linprog(c, A_ub=A, b_ub=np.zeros(T), A_eq=np.r_[np.ones(d), 0, np.zeros(T)][None], b_eq=[1], bounds=[(0, None) if long_only else (None, None)] * d + [(None, None)] + [(0, None)] * T, method="highs")
    return r.x[:d], r.fun
es = lambda L, a: np.sort(L)[::-1][:round((1 - a) * len(L))].mean()

if "a" in parts:
    T = np.array([[2.4, .8, 1.8], [2, 1, .9], [1.9, .4, .8], [1.4, 1.2, .2], [1.3, .6, .8]]); m = T.mean(0)
    print("a. book", T.sum(1), "means", m, "ES", m.sum(), "shares", (m / m.sum()).round(3), "| C: sd %.3f, se %.3f, mean without day 1 %.3f" % (T[:, 2].std(ddof=1), T[:, 2].std(ddof=1) / 5 ** .5, T[1:, 2].mean()))
    sd = np.array([.8, .6, .2]); C = np.array([[1, .5, .6], [.5, 1, .3], [.6, .3, 1]]) * np.outer(sd, sd); print("   covariances with the book", C.sum(1).round(3), "total", C.sum().round(3), "volatility", (C.sum() ** .5).round(3), "shares", (C.sum(1) / C.sum()).round(3))
    sd = np.array([1.6, 1.5, .9]); S = np.array([[1, .6, .5], [.6, 1, .4], [.5, .4, 1]]) * np.outer(sd, sd); w = np.array([.3, .5, .2]); x = S[:, 0] / S[0, 0] * 8; y = np.array([8., 0, 0]); v = w @ S @ w
    D = lambda x: (x @ np.linalg.solve(S, x)) ** .5; xs = 5.1 / v * S @ w
    print("   completed", x, "loss", w @ x, "D", D(x), "| others fixed: loss", w @ y, "D^2 %.1f D %.2f" % (D(y) ** 2, D(y)))
    print("   Sigma w", (S @ w).round(3), "variance %.3f volatility %.3f" % (v, v ** .5), "reverse", xs.round(2), "D %.2f" % D(xs), "shares", (w * xs / 5.1).round(3))
    rest = w[1:] @ (S[1:, 1:] - np.outer(S[1:, 0], S[1:, 0]) / S[0, 0]) @ w[1:]; print("   conditional volatility of the rest %.2f | P(D >= 5), three normal factors %.2e, once in %.0f years of 252 days" % (rest ** .5, chi2.sf(25, 3), 1 / chi2.sf(25, 3) / 252))

if "b" in parts:
    d, rho, a = 10, .3, .975; C = (1 - rho) * np.eye(d) + rho; e = np.ones(d) / d; opt = np.sqrt(e @ C @ e); ch = np.linalg.cholesky(C)
    for nu in (None, 4):
        k1 = norm.pdf(norm.isf(1 - a)) / (1 - a)                      # ES of a standard normal
        if nu: q = student.isf(1 - a, nu); k1 = student.pdf(q, nu) / (1 - a) * (nu + q * q) / (nu - 1) * np.sqrt((nu - 2) / nu)   # ES of a Student variable scaled to variance one
        for T, reps in ((500, 200), (2500, 60)):
            rng = np.random.default_rng(0); r = []
            for _ in range(reps):
                X = rng.standard_normal((T, d)) @ ch.T
                if nu: X = X * np.sqrt((nu - 2) / rng.chisquare(nu, (T, 1)))
                we, f = min_es(X, a); wv = np.linalg.solve(np.cov(X.T), np.ones(d)); wv /= wv.sum()
                r.append([np.sqrt(we @ C @ we) / opt - 1, np.sqrt(wv @ C @ wv) / opt - 1, f / (k1 * np.sqrt(we @ C @ we))])
            r = np.array(r); print("b.", "normal" if nu is None else "t4", T, "excess risk: min ES %.1f%% (se %.1f), min variance %.1f%% | in-sample ES over true ES %.2f" % (100 * r[:, 0].mean(), 100 * r[:, 0].std() / reps ** .5, 100 * r[:, 1].mean(), r[:, 2].mean()))

if set(parts) & set("cd"):
    import pandas as pd
    assert folder, "give the data folder"
    d = pd.read_csv(os.path.join(folder, "49_Industry_Portfolios_Daily.csv"), skiprows=9, nrows=26360, index_col=0)
    d.columns = d.columns.str.strip(); d.index = d.index.astype(int); d = d.astype(float).mask(lambda x: x <= -99).loc[19700101:].dropna()
    f = pd.read_csv(os.path.join(folder, "F-F_Research_Data_Factors_daily.csv"), skiprows=4, index_col=0)
    f = f[pd.to_numeric(f.index, errors="coerce").notna()].astype(float); f.index = f.index.astype(int); f = f.loc[d.index]
    L = -d.to_numpy(); M = -(f["Mkt-RF"] + f["RF"]).to_numpy(); n, m = L.shape
    block = lambda n, b, rng: ((rng.integers(0, n, -(-n // b))[:, None] + np.arange(b)).ravel()[:n]) % n

if "c" in parts:
    def min_var(X):
        C = np.cov(X.T); return minimize(lambda w: w @ C @ w, np.ones(m) / m, jac=lambda w: 2 * C @ w, bounds=[(0, 1)] * m, constraints={"type": "eq", "fun": lambda w: w.sum() - 1, "jac": lambda w: np.ones(m)}, method="SLSQP", options={"maxiter": 300, "ftol": 1e-10}).x
    P = {"min ES": [], "min variance": [], "equal": []}; last, turn = {}, {"min ES": [], "min variance": []}
    for s in range(500, n, 250):
        tr, te = L[s - 500:s], L[s:s + 250]
        for k, w in (("min ES", min_es(tr, .975, True)[0]), ("min variance", min_var(tr)), ("equal", np.ones(m) / m)):
            P[k].append(te @ w)
            if k in last and k in turn: turn[k].append(abs(w - last[k]).sum() / 2)
            last[k] = w
    R = {k: np.concatenate(v) for k, v in P.items()}; N = len(R["equal"]); print("c. refits", len(P["equal"]), "days out of sample", N)
    for k, v in R.items(): print("  ", k, "ES 97.5%% %.2f, ES 99%% %.2f, volatility %.2f, turnover %.2f" % (es(v, .975), es(v, .99), v.std(), np.mean(turn.get(k, [0]))))
    rng = np.random.default_rng(0); B = []
    for _ in range(500): i = block(N, 250, rng); B.append(es(R["min ES"][i], .975) - es(R["min variance"][i], .975))
    print("   difference in ES 97.5%%: %.3f, 95%% interval" % (es(R["min ES"], .975) - es(R["min variance"], .975)), np.quantile(B, [.025, .975]).round(3))

if "d" in parts:
    w = np.ones(m) / m; beta = np.cov(L @ w, M)[0, 1] / M.var(ddof=1); H = L @ w - beta * M; A = np.argsort(-H)[:358]; o = np.argsort(-M)[:20]; ix = list(d.index)
    print("d. beta %.3f | market rose on %.0f%% of the 358 worst days of the hedged book; mean market loss on them %.2f | 20 worst market days: mean market loss %.1f" % (beta, 100 * (M[A] < 0).mean(), M[A].mean(), M[o].mean()))
    for day in (19871019, 20200312): print("  ", day, "market loss %.1f, hedged book loss %.2f" % (M[ix.index(day)], H[ix.index(day)]))
    C = np.cov(L.T); k = np.argsort(-(L @ w))[:358]; e = w * L[k].mean(0); print("   long book: largest difference between ES share and variance share %.2f points" % (100 * abs(e / e.sum() - w * (C @ w) / (w @ C @ w)).max()))
    put = np.maximum(M - 2, 0); print("   put: mean cost %.3f%% a day, days beyond 2%%: %d" % (put.mean(), (M > 2).sum()))
