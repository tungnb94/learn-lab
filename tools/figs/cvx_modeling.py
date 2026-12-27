"""Figures for the module cvx-modeling.   python tools/figs/cvx_modeling.py [lesson numbers]
Everything is computed here: fits, designs, bounds and ellipsoids are solved with numpy, scipy and cvxpy (fixed seeds)."""
import sys, itertools
import numpy as np
import cvxpy as cp
from scipy.optimize import linprog, minimize
from scipy.linalg import solveh_banded, null_space
from scipy.stats import norm
from figlib import *
S = "convex-opt"
L = {}
lesson = lambda f: L.setdefault(f.__name__[1:], f)
Z = lambda x, y: list(zip(map(float, x), map(float, y)))


def plot(F, box, x, y, xl="", yl="", xt=(), yt=(), **k):
    a = F.ax(box, x, y, equal=False); names(a, xl, yl, xt, yt, **k); return a


def names(a, xl, yl, xt, yt, ydx=0, **k):
    """axes() with the x label a little higher, so that subscripts stay clear of the arrow"""
    a.axes("", "", xt, yt, **k); o = k.get("origin") or (a.x[0], a.y[0])
    if xl: a.math((a.x[1], o[1]), xl, "nw", "mute", dx=4, dy=-4 if "_" in xl else 0)
    if yl: a.math((o[0], a.y[1]), yl, "se", "mute", dx=2 + ydx, dy=-4)


def hist(a, v, edges, col="a", scale=1.0):
    """filled step outline of a histogram; returns the counts"""
    h = np.histogram(v, edges)[0]; assert h.sum() == len(v); P = [(float(edges[0]), 0.0)]
    for c, l, r in zip(h, edges[:-1], edges[1:]): P += [(float(l), c * scale), (float(r), c * scale)]
    a.poly(P + [(float(edges[-1]), 0.0)], col, w=1.2); return h


def solve(obj, cons=(), **k):
    p = cp.Problem(obj, list(cons)); p.solve(**k); assert p.status in ("optimal", "optimal_inaccurate"), p.status; return p.value


hub = lambda u: np.where(abs(u) <= 1, u * u, 2 * abs(u) - 1)


@lesson
def _1():
    dz = lambda a: (lambda u: max(abs(u) - a, 0)); lb = lambda u: -np.log(1 - u * u)
    F = Fig("cvx-modeling-1-penalties", 460, 280, "Quadratic, deadzone-linear and log barrier penalty functions", "Three penalties φ(u): quadratic, deadzone-linear with a = 1/4, log barrier with a = 1 (infinite from ±1 on).")
    a = plot(F, (30, 14, 400, 236), (-1.95, 1.65), (0, 2.4), "u", "φ(u)", [-1, 0, 1], [1, 2], origin=(-1.95, 0)); u1 = float(np.sqrt(1 - np.exp(-2.3)))
    for s in (-1, 1): a.line([(s, 0), (s, 2.35)], "mute", 1, True)
    a.curve(lambda u: u * u, -1.5, 1.5, "a", 2.2, n=60); a.line([(-1.5, 1.25), (-.25, 0), (.25, 0), (1.5, 1.25)], "g", 2.2); a.curve(lb, -u1, u1, "c", 2.2, True)
    assert -np.log(1 - .0625) / .0625 < 1.034
    a.text((1.42, 2.2), "quadratic", "n", "a", dx=-6, dy=0); a.text((1.36, .6), "deadzone", "c", "g"); a.text((-.88, 1.85), "log barrier", "e", "c", dx=2); F.save(S)

    rng = np.random.default_rng(3); A = rng.normal(size=(100, 30)); b = rng.normal(size=100); x = cp.Variable(30); b *= .85 / solve(cp.Minimize(cp.norm_inf(A @ x - b))); r = A @ x - b; R = []
    for o in (cp.norm1(r), cp.sum_squares(r), cp.sum(cp.pos(cp.abs(r) - .5)), -cp.sum(cp.log(1 - r) + cp.log(1 + r))): solve(cp.Minimize(o), solver="CLARABEL"); R.append(A @ x.value - b)
    F = Fig("cvx-modeling-1-hist", 1280, 220, "Histograms of the optimal residuals for four penalties", "Our own run (random A of size 100×30): residuals for the ℓ₁, ℓ₂, deadzone and log barrier penalties, in this order. Dashed: the penalty, scaled.", (0, 320, 640, 960)); e = np.linspace(-2.05, 2.05, 42)
    H = [np.histogram(q, e)[0] for q in R]; top = 44; assert max(map(max, H)) < top - 2
    for k, (q, t, f, sc) in enumerate(zip(R, ("ℓ₁", "ℓ₂", "deadzone, a = 0.5", "log barrier, a = 1"), (abs, lambda u: u * u, dz(.5), lb), (12, 6, 14, 6))):
        a = plot(F, (320 * k + 34, 26, 270, 166), (-2.1, 2.1), (0, top), "", "", [-2, -1, 0, 1, 2], [20, 40], origin=(-2.1, 0)); F.title(320 * k + 169, 16, t); hist(a, q, np.linspace(-2, 2, 41) if k == 3 else e); m = .998 if k == 3 else 2
        P = [(u, sc * f(u)) for u in np.linspace(-m, m, 81)]; a.line([p for p in P if p[1] <= top], "b", 1.6, True); a.math((2.1, 0), "r", "ne", "mute", dx=-4, dy=2)
    n0 = [(abs(q) < 1e-5).sum() for q in R]; at = (abs(abs(R[2]) - .5) < 1e-5).sum(); assert n0[0] >= 30 and max(n0[1:]) <= 1 and at >= 15 and abs(R[3]).max() < 1 and abs(R[0]).max() > abs(R[1]).max(); print("1-hist zeros", n0, "at ±.5:", at, "max", [abs(q).max().round(2) for q in R]); F.save(S)

    F = Fig("cvx-modeling-1-flat", 420, 200, "Quadratic penalty that becomes constant outside the interval from minus one to one", "The penalty (6.3) with M = 1: quadratic, then flat. It is not convex.")
    a = plot(F, (34, 14, 370, 156), (-2.2, 2.2), (0, 2), "u", "φ(u)", [-2, -1, 0, 1, 2], [1], origin=(-2.2, 0)); P = Z(np.linspace(-1, 1, 41), np.linspace(-1, 1, 41) ** 2); a.line([(-2, 1)] + P + [(2, 1)], "c", 2.2); F.save(S)
    F = Fig("cvx-modeling-1-huber", 420, 270, "Huber penalty compared with the flat penalty", "The Huber penalty with M = 1 (solid): the parabola is continued by lines of slope ±2. Dashed: the penalty (6.3).")
    a = plot(F, (34, 14, 370, 226), (-2.2, 2.2), (0, 3.3), "u", "φ_{hub}(u)", [-2, -1, 0, 1, 2], [1, 2, 3], origin=(-2.2, 0)); a.line([(1, 1), (2, 1)], "c", 1.8, True); a.line([(-1, 1), (-2, 1)], "c", 1.8, True); a.line([(-2, 3)] + P + [(2, 3)], "a", 2.2); a.dot((1, 1), "a", 3); a.dot((-1, 1), "a", 3); F.save(S)

    rng = np.random.default_rng(5); t = np.sort(rng.uniform(-9, 9, 40)); y = .4 * t + 1 + rng.normal(size=40) * 1.3; t = np.r_[t, -9, 9.2]; y = np.r_[y, 17.5, -17]; A = np.c_[np.ones(42), t]; ls = np.linalg.lstsq(A, y, rcond=None)[0]; x = cp.Variable(2); solve(cp.Minimize(cp.sum(cp.huber(A @ x - y, 1)))); hb = x.value; cl = np.linalg.lstsq(A[:40], y[:40], rcond=None)[0]
    assert abs(hb[1] - cl[1]) < .1 < .25 < cl[1] - ls[1]; F = Fig("cvx-modeling-1-robust", 460, 300, "Least-squares and Huber lines fitted to 42 points with two outliers", "Our own 42 points. The two outliers (open circles) tilt the least-squares line (dashed); the Huber fit (solid) follows the cloud.")
    a = plot(F, (36, 14, 410, 256), (-11, 11), (-20, 20), "t", "y", [-10, -5, 0, 5, 10], [-20, -10, 0, 10], origin=(-11, -20)); [a.dot(p, "ink", 2.8) for p in Z(t[:40], y[:40])]; [a.dot(p, "c", 4, True) for p in Z(t[40:], y[40:])]
    f = lambda c: [(u, float(c[0] + c[1] * u)) for u in (-10.4, 10.6)]; a.line(f(ls), "b", 2.2, True); a.line(f(hb), "a", 2.2); a.text((9.6, 7.9), "Huber", "c", "a", dx=-6); a.text((-8.9, 6.2), "least squares", "e", "b", dx=-18); F.save(S)


def smooth_to(xc, dist):
    """quadratic smoothing with delta chosen so that |xh - xc| = dist"""
    n = len(xc); lo, hi = 1e-6, 1e12
    for _ in range(90):
        d = (lo * hi) ** .5; xh = qs(xc, d)
        if np.linalg.norm(xh - xc) < dist: lo = d
        else: hi = d
    return xh


def qs(xc, d):
    n = len(xc); B = np.zeros((2, n)); B[1] = 1 + 2 * d; B[1, 0] = B[1, -1] = 1 + d; B[0, 1:] = -d; return solveh_banded(B, xc)


def signals(F, rows, step, ylim, w=460, h=120, true=None):
    n = len(rows[0][1])
    for k, (t, v) in enumerate(rows):
        x0 = k * w; F.title(x0 + w / 2, 15, t); a = plot(F, (x0 + 34, 22, w - 50, h - 44), (0, n * 1.02), ylim, "", "", [0, n // 2, n], [-.5, .5], origin=(0, ylim[0])); idx = np.arange(0, n, step)
        if true is not None: a.line(Z(np.arange(0, n, 10), true[::10]), "b", 1.6, True)
        a.line(Z(idx, v[idx]), "a", 1.1)


@lesson
def _2():
    N = 200; T = np.arange(N + 1); h = .9 ** T * (1 - .4 * np.cos(2 * T)) / 9; Hm = np.array([[h[i - j] if i >= j else 0 for j in T] for i in T]); D = np.diff(np.eye(N + 1), axis=0); yd = np.select([T < 30, T < 70, T < 110, T < 150], [0, 1, -1, .5], 0) * 1.0
    F = Fig("cvx-modeling-2-input", 1920, 170, "Optimal inputs and outputs for three choices of the weights", "Our own run with a step target (dashed) and h(t), N as in the text. For each (δ, η): first the input u, then the output y. Note the different scales for u. The ranges in the text are the source's.", (0, 320, 640, 960, 1280, 1600)); J = []
    for k, (de, et, yl) in enumerate(((0, .005, 10), (0, .05, 5), (.3, .05, 5))):
        u = np.linalg.solve(Hm.T @ Hm / (N + 1) + de * D.T @ D / N + et * np.eye(N + 1) / (N + 1), Hm.T @ yd / (N + 1)); y = Hm @ u; J.append([np.mean((y - yd) ** 2), np.mean(u * u), np.mean(np.diff(u) ** 2), u.min(), u.max()])
        assert abs(u).max() < yl; F.title(640 * k + 170, 16, f"input u,  δ = {de}, η = {et}"); a = plot(F, (640 * k + 38, 24, 270, 118), (0, 208), (-yl, yl), "", "", [0, 100, 200], [-yl // 2, 0, yl // 2] if yl > 5 else [-4, 0, 4], origin=(0, -yl)); a.line(Z(T, u), "a", 1.4)
        F.title(640 * k + 490, 16, "output y"); a = plot(F, (640 * k + 358, 24, 270, 118), (0, 208), (-1.3, 1.3), "", "", [0, 100, 200], [-1, 0, 1], origin=(0, -1.3)); a.line([(0, 0), (30, 0), (30, 1), (70, 1), (70, -1), (110, -1), (110, .5), (150, .5), (150, 0), (200, 0)], "b", 1.6, True); a.line(Z(T, y), "a", 1.6)
    J = np.array(J); print("2-input\n", J.round(4)); assert J[0, 0] < J[1, 0] <= J[2, 0] and J[0, 1] > J[1, 1] and J[2, 2] < J[1, 2] / 3; F.save(S)

    rng = np.random.default_rng(1); A = rng.normal(size=(10, 20)); b = A @ (rng.normal(size=20) * (rng.random(20) < .5)); b *= 3.6 / np.linalg.norm(b); G, c = A.T @ A, A.T @ b; best = [np.linalg.norm(b)]
    for k in range(1, 10):
        C = np.array(list(itertools.combinations(range(20), k))); m = 0
        for q in np.array_split(C, max(1, len(C) // 40000)): xs = np.linalg.solve(G[q[:, :, None], q[:, None, :]], c[q][:, :, None])[:, :, 0]; m = max(m, (xs * c[q]).sum(1).max())
        best.append(np.sqrt(max(0, b @ b - m)))
    best.append(0.0); heur = {0: best[0]}; x = np.zeros(20)     # lasso path: the same Pareto points as (6.11)
    for lam in np.geomspace(abs(c).max() * 1.001, 1e-4, 1500):
        for _ in range(4000):
            x0 = x.copy()
            for j in range(20): z = c[j] - G[j] @ x + G[j, j] * x[j]; x[j] = np.sign(z) * max(abs(z) - lam, 0) / G[j, j]
            if abs(x - x0).max() < 1e-7: break
        sp = np.flatnonzero(x); k = len(sp)
        if 0 < k <= 10: heur[k] = float(np.linalg.norm(A[:, sp] @ np.linalg.lstsq(A[:, sp], b, rcond=None)[0] - b))    # the smallest gamma with card k wins
    assert all(v >= best[k] - 1e-9 for k, v in heur.items()); print("2-card exact", np.round(best, 2), "heur", {k: round(v, 2) for k, v in sorted(heur.items())})
    F = Fig("cvx-modeling-2-card", 460, 300, "Cardinality against residual, exact and with the l1 heuristic", "Our own 10×20 instance: the best residual for each number of regressors (solid, by enumeration) and what the ℓ₁ heuristic with refitting finds (dashed).")
    a = plot(F, (34, 14, 400, 256), (0, 4.1), (0, 11), "‖Ax − b‖_2", "card(x)", [0, 1, 2, 3, 4], [0, 2, 4, 6, 8, 10]); P = [(best[k], k) for k in range(11)]; Q = [(v, k) for k, v in sorted(heur.items())]; a.line(Q, "b", 1.8, True); a.line(P, "a", 1.8); [a.dot(p, "b", 4, True) for p in Q]; [a.dot(p, "a", 2.8) for p in P]
    a.text((.6, 2.4), "exact", "c", "a"); a.math((1.9, 6.4), "ℓ_1 heuristic", "e", "b"); F.save(S)

    rng = np.random.default_rng(0); n = 4000; t = np.arange(n) / n; x = np.sin(2 * np.pi * 3 * t) + .6 * np.sin(2 * np.pi * 7 * t + 1) * (1 - t) + .4 * np.sin(2 * np.pi * 11 * t); x -= x.mean(); x *= 15.9 / np.linalg.norm(x); v = rng.normal(size=n); xc = x + v * 4.4 / np.linalg.norm(np.diff(v)); nD = lambda z: np.linalg.norm(np.diff(z)); P = [(0, nD(xc))]
    for d in np.geomspace(1e-2, 1e9, 140): z = qs(xc, d); P.append((np.linalg.norm(z - xc), nD(z)))
    P.append((np.linalg.norm(xc - xc.mean()), 0)); print("2-quad ends", nD(xc), np.linalg.norm(xc), P[-1][0], "noise norm", np.linalg.norm(xc - x))
    F = Fig("cvx-modeling-2-quadcurve", 460, 270, "Trade-off curve between roughness and distance to the data", "Our own signal, scaled to the end points in the text. Dots: the reconstructions at distances 1, 3 and 8. The knee is near 3.")
    a = plot(F, (34, 14, 400, 226), (0, 18), (0, 5), "‖x̂ − x_{cor}‖_2", "‖Dx̂‖_2", [0, 4, 8, 12, 16], [0, 2, 4]); assert P[-1][0] > .995 * np.linalg.norm(xc); a.line(P, "a", 2.2); R = {d: smooth_to(xc, d) for d in (8, 3, 1)}; [a.dot((d, nD(z)), "c", 4) for d, z in R.items()]
    for d, z in R.items(): a.math((d, nD(z)), str(d), "ne", "c")
    err = {d: np.linalg.norm(z - x) for d, z in R.items()}; assert err[3] < min(err[1], err[8]) and abs(P[0][1] - 4.4) < .1 and abs(P[-1][0] - 16.2) < .2; F.save(S)
    F = Fig("cvx-modeling-2-quadrec", 1840, 130, "Corrupted signal and three smoothed reconstructions", "Our own run: the corrupted signal, then x̂ at distance 8 (over-smoothed), 3 (the knee) and 1 (noise remains). Dashed: the true signal.", (0, 460, 920, 1380)); m = .75; signals(F, [("corrupted signal", xc)], 8, (-m, m), 460, 130)
    for k, d in enumerate((8, 3, 1)): a = plot(F, (460 * (k + 1) + 34, 22, 410, 86), (0, n * 1.02), (-m, m), "", "", [0, 2000, 4000], [-.5, .5], origin=(0, -m)); F.title(460 * (k + 1) + 230, 15, f"distance {d}"); a.line(Z(np.arange(0, n, 8), R[d][::8]), "a", 1.3); a.line(Z(np.arange(0, n, 40), x[::40]), "b", 1.6, True)
    F.save(S)

    rng = np.random.default_rng(2); n = 2000; i = np.arange(n); x = .45 * np.sin(2 * np.pi * i / n * 1.6) + np.select([i < 400, i < 900, i < 1400], [1.0, -1.0, 1.0], -.8); xc = x + rng.normal(size=n) * .1; tv = lambda z: abs(np.diff(z)).sum(); R = {d: smooth_to(xc, d) for d in (10, 7, 4)}; yl = (-1.9, 1.9); print("2-tv true TV", tv(x), "noise", np.linalg.norm(xc - x), "of data", tv(xc), {d: np.linalg.norm(z - x).round(2) for d, z in R.items()})
    def sheet(name, alt, cap, rows):
        F = Fig(name, 460 * len(rows), 130, alt, cap, tuple(460 * k for k in range(len(rows))))
        for k, (tt, z, st) in enumerate(rows):
            a = plot(F, (460 * k + 34, 22, 410, 86), (0, n * 1.02), yl, "", "", [0, 1000, 2000], [-1, 0, 1], origin=(0, yl[0])); F.title(460 * k + 230, 15, tt); a.line(Z(i[::st], z[::st]), "a", 1.3)
            if z is not xc:
                cuts = [0, 400, 900, 1400, 2000]
                for p, q in zip(cuts, cuts[1:]): a.line(Z(i[p:q:33], x[p:q:33]), "b", 1.5, True)
        F.save(S)
    sheet("cvx-modeling-2-tvquad", "Signal with jumps and three quadratic smoothings", "Our own signal with jumps: the corrupted signal, then quadratic smoothing at distance 10, 7 and 4 from it. Dashed: the true signal. The jumps are rounded in all three.", [("corrupted signal", xc, 4)] + [(f"quadratic, distance {d}", R[d], 4) for d in (10, 7, 4)])
    z = cp.Variable(n); lev = cp.Parameter(nonneg=True); pr = cp.Problem(cp.Minimize(cp.sum_squares(z - xc)), [cp.norm1(cp.diff(z)) <= lev]); W = {}
    t0 = tv(x); P = [(np.linalg.norm(xc - xc.mean()), 0)]
    for l in (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 25, 45, 80, 130): lev.value = l; pr.solve(solver="CLARABEL"); W[l] = z.value.copy(); P.append((np.linalg.norm(z.value - xc), l))
    P.append((0, tv(xc))); print("2-tv err", {l: np.linalg.norm(W[l] - x).round(2) for l in W}); jump = lambda q: abs(q[400] - q[399]); print("jumps", {l: jump(W[l]).round(2) for l in (5, 8, 10)}, {d: jump(q).round(2) for d, q in R.items()})
    F = Fig("cvx-modeling-2-tvcurve", 460, 270, "Trade-off curve between total variation and distance to the data", "The total variation trade-off curve for the same data. Dots: the three reconstructions shown next.")
    top = 60; a = plot(F, (38, 14, 400, 226), (0, 46), (0, top), "‖x̂ − x_{cor}‖_2", "‖Dx̂‖_1", [0, 10, 20, 30, 40], [0, 20, 40], ydx=34); a.clip(); a.line(P, "a", 2.2); a.clip(False)
    for l in (5, 8, 10): a.dot((np.linalg.norm(W[l] - xc), l), "c", 3.6)
    a.math((np.linalg.norm(W[8] - xc), 8), "5, 8, 10", "e", "c", dx=8, dy=-12); F.save(S)
    sheet("cvx-modeling-2-tvrec", "Three total variation reconstructions", "Total variation reconstruction with ‖Dx̂‖₁ = 5, 8 and 10. Dashed: the true signal. The jumps stay sharp.", [(f"total variation {l}", W[l], 4) for l in (5, 8, 10)])

    F = Fig("cvx-modeling-2-gabor", 460, 330, "Three Gaussian-windowed cosines centred at one half", "Dictionary elements centred at τ = 0.5 with σ = 0.05: ω = 0, 75 and 150. Dashed: the common Gaussian envelope.")
    for k, om in enumerate((0, 75, 150)):
        a = plot(F, (36, 10 + 104 * k, 400, 84), (0, 1.03), (-1.15, 1.15), "t" if k == 2 else "", "", [0, .5, 1] if k == 2 else [], [-1, 0, 1], origin=(0, -1.15)); e = lambda t: np.exp(-(t - .5) ** 2 / .0025); a.math((.02, .72), f"ω = {om}", "e")
        if om: a.curve(e, .3, .7, "mute", 1.1, True, 50); a.curve(lambda t: -e(t), .3, .7, "mute", 1.1, True, 50)
        a.line([(0, 0), (.3, 0)], "a", 1.8); a.curve(lambda t: e(t) * np.cos(om * t - om * .5), .3, .7, "a", 1.8, n=220 if om else 60); a.line([(.7, 0), (1, 0)], "a", 1.8)
    F.save(S)

    t = np.arange(501) * .002; sig = (1 + .5 * np.sin(11 * t)) * np.sin(30 * np.sin(5 * t)); lab, cols = [], []
    for tau in np.arange(501) * .002:
        e = np.exp(-(t - tau) ** 2 / .0025); lab.append((tau, 0)); cols.append(e)
        for om in range(5, 151, 5): lab += [(tau, om)] * 2; cols += [e * np.cos(om * t), e * np.sin(om * t)]
    A = np.array(cols).T; lab = np.array(lab); assert A.shape == (501, 30561); wk = np.array([], int); r = sig
    for it in range(40):                       # lasso (6.18), gamma = 1, with a growing working set
        g = 2 * abs(A.T @ r); g[wk] = 0; new = np.argsort(-g)[:150]; new = new[g[new] > 1.0005]
        if not len(new): break
        wk = np.r_[wk, new]; x = cp.Variable(len(wk)); solve(cp.Minimize(cp.sum_squares(A[:, wk] @ x - sig) + cp.norm1(x)), solver="CLARABEL"); keep = abs(x.value) > 1e-6; r = sig - A[:, wk] @ x.value; wk, xv = wk[keep], x.value[keep]
    assert (2 * abs(A.T @ r)).max() < 1.002; sel = wk[abs(xv) > 1e-4]; xh = np.linalg.lstsq(A[:, sel], sig, rcond=None)[0]; fit = A[:, sel] @ xh; er = sig - fit; rel = (er @ er) / (sig @ sig); print("2-bp rounds", it, "nonzeros", len(sel), "rel err", rel, "max err", abs(er).max()); big = lab[sel]; assert np.mean(abs(big[:, 1] - 150 * abs(np.cos(5 * big[:, 0])))) < 12
    F = Fig("cvx-modeling-2-pursuit", 920, 270, "Signal, fit and error of basis pursuit", f"Our own solution of (6.18) with samples at spacing 0.002 on [0, 1]: {len(sel)} of 30561 elements, relative error {rel:.1e}".replace("e-0", "·10⁻").replace("⁻4", "⁻⁴").replace("⁻5", "⁻⁵").replace("⁻3", "⁻³") + ". First: y (solid) and ŷ (dashed) coincide. Second: y − ŷ. The numbers in the text are the source's.", (0, 460))
    a = plot(F, (40, 14, 400, 226), (0, 1.03), (-1.7, 1.7), "t", "y, ŷ", [0, .5, 1], [-1.5, 0, 1.5], origin=(0, -1.7)); a.line(Z(t[::2], sig[::2]), "a", 1.6); a.line(Z(t[::2], fit[::2]), "b", 1.6, True)
    m = .06; assert abs(er).max() < .05; a = plot(F, (510, 14, 390, 226), (0, 1.03), (-m, m), "t", "y − ŷ", [0, .5, 1], [-.05, 0, .05], origin=(0, -m)); a.line(Z(t[::2], er[::2]), "c", 1.3); F.save(S)
    off = sorted({(p, q) for p, q in big if abs(q - 150 * abs(np.cos(5 * p))) > 20}); print("2-bp off curve", off); wd = {1: "one, near the end of the interval,", 2: "two, near the ends of the interval,", 3: "three, near the ends of the interval,"}[len(off)]; assert all(min(p, 1 - p) < .06 for p, q in off)
    F = Fig("cvx-modeling-2-timefreq", 460, 280, "Selected elements in the time-frequency plane over the instantaneous frequency", f"The {len(sel)} selected elements at their (τ, ω), over the instantaneous frequency 150|cos 5t| (dashed). All but {wd} lie close to the curve. The count 42 in the text is the source's.")
    a = plot(F, (40, 14, 400, 236), (-.02, 1.03), (-4, 165), "t", "ω(t)", [0, .5, 1], [0, 50, 100, 150], origin=(-.02, -4)); a.curve(lambda s: 150 * abs(np.cos(5 * s)), 0, 1, "b", 1.8, True); [a.dot(p, "a", 3.6, True) for p in sorted({(float(p), float(q)) for p, q in big})]; F.save(S)

@lesson
def _3():
    rng = np.random.default_rng(4); q = lambda m, n: np.linalg.qr(rng.normal(size=(m, n)))[0]
    U = q(20, 10); A0 = U @ np.diag(np.geomspace(10, .15, 10)) @ q(10, 10).T; A1 = rng.normal(size=(20, 10)); A1 /= np.linalg.norm(A1, 2); b = U @ rng.normal(size=10) * 1.3 + rng.normal(size=20) * .3; x = cp.Variable(10); X = [np.linalg.lstsq(A0, b, rcond=None)[0], np.linalg.solve(A0.T @ A0 + A1.T @ A1 / 3, A0.T @ b)]
    solve(cp.Minimize(cp.maximum(cp.norm((A0 - A1) @ x - b), cp.norm((A0 + A1) @ x - b)))); X.append(x.value); r = lambda x, u: float(np.linalg.norm((A0 + u * A1) @ x - b)); w = [max(r(x, -1), r(x, 1)) for x in X]
    print("3-robust r(0)", [round(r(x, 0), 2) for x in X], "wc", np.round(w, 2), "r(±2)", [(round(r(x, -2), 1), round(r(x, 2), 1)) for x in X]); assert r(X[0], 0) < r(X[1], 0) < r(X[2], 0) and w[0] > w[1] > w[2]
    top = 12; F = Fig("cvx-modeling-3-robust", 460, 290, "Residual as a function of u for three solutions", "Our own instance with A(u) of size 20×10, ‖A₀‖ = 10, ‖A₁‖ = 1: residual r(u) of the nominal (dashed), stochastic and worst-case solutions. The design range is −1 ≤ u ≤ 1 (shaded).")
    a = plot(F, (36, 14, 400, 246), (-2.1, 2.1), (0, top), "u", "r(u)", [-2, -1, 0, 1, 2], [0, 4, 8], origin=(-2.1, 0)); a.poly([(-1, 0), (1, 0), (1, top), (-1, top)], "mute", edge=False); a.clip()
    for x, c, d in zip(X, "cba", (True, False, False)): a.curve(lambda u: r(x, u), -2, 2, c, 2.2, d, 60)
    a.clip(False); a.text((-1.62, r(X[0], -1.62)), "nominal", "e", "c", dx=4); a.text((1.9, r(X[1], 1.9)), "stochastic", "nw", "b"); a.text((1.95, r(X[2], 1.95)), "worst-case", "s", "a", dx=-26, dy=2); F.save(S)

    rng = np.random.default_rng(7); m, n = 50, 20; U = q(m, n); Ab = U @ np.diag(np.geomspace(10, .15, n)) @ q(n, n).T; As = [rng.normal(size=(m, n)) for _ in "12"]; As = [M / np.linalg.norm(M, 2) for M in As]; b = U @ rng.normal(size=n) * .6 + rng.normal(size=m) * .08
    x, t, la = cp.Variable(n), cp.Variable(), cp.Variable(); Px = cp.hstack([cp.reshape(M @ x, (m, 1), order="F") for M in As]); qx = cp.reshape(Ab @ x - b, (m, 1), order="F"); val = solve(cp.Minimize(t + la), [cp.bmat([[np.eye(m), Px, qx], [Px.T, la * np.eye(2), np.zeros((2, 1))], [qx.T, np.zeros((1, 2)), cp.reshape(t, (1, 1), order="F")]]) >> 0], solver="CLARABEL")
    X = [np.linalg.lstsq(Ab, b, rcond=None)[0], np.linalg.solve(Ab.T @ Ab + np.eye(n), Ab.T @ b), x.value]; U = rng.normal(size=(100000, 2)); U *= (rng.random(100000) ** .5 / np.linalg.norm(U, axis=1))[:, None]
    R = [np.sqrt((((Ab @ x - b)[:, None] + np.c_[As[0] @ x, As[1] @ x] @ U.T) ** 2).sum(0)) for x in X]; print("3-rls ranges", [(q.min().round(2), q.max().round(2)) for q in R], "sqrt SDP", val ** .5); assert abs(R[2].max() - val ** .5) < .02 and R[2].max() < R[1].max() < R[0].max()
    hi = np.ceil(R[0].max() * 2) / 2; e = np.arange(0, hi + .05, .1); F = Fig("cvx-modeling-3-hist", 1380, 200, "Histograms of the residual for nominal, Tikhonov and robust least squares", "Our own instance of (6.16): relative frequency of the residual over 10⁵ draws of u, for the nominal, Tikhonov (δ = 1) and robust solutions. The numbers in the text are the source's.", (0, 460, 920)); top = max(np.histogram(q, e)[0].max() for q in R) / 1e5 * 1.1
    for k, (q_, tt) in enumerate(zip(R, ("nominal, u = 0", "Tikhonov", "robust"))): F.title(460 * k + 230, 16, tt); a = plot(F, (460 * k + 40, 24, 400, 148), (0, hi), (0, top), "", "", range(0, int(hi) + 1), [.1, .2, .3] if top < .4 else [.2, .4], origin=(0, 0)); hist(a, q_, e, "cba"[k], 1e-5)
    F.save(S)

    g = np.linspace(0, 1, 8); f = lambda x, y: .32 * np.exp(-((x - .35) ** 2 + (y - .6) ** 2) / .05) + .16 * x * y + .1 * np.sin(5 * x) * (1 - y); z = lambda i, j: (g[i], g[j], float(f(g[i], g[j]))); pr = lambda p: ((p[0] - p[1]) * 1.0, (p[0] + p[1]) * .42 + 1.15 * p[2]); T = []
    for i in range(7):
        for j in range(7): T += [(z(i, j), z(i + 1, j), z(i, j + 1)), (z(i + 1, j + 1), z(i, j + 1), z(i + 1, j))]
    assert len(T) == 98; T.sort(key=lambda t: -sum(p[0] + p[1] for p in t)); F = Fig("cvx-modeling-3-pwl", 460, 290, "A piecewise-linear surface made of triangles over the unit square", "A piecewise-linear function on the unit square: 64 grid points, 98 triangles, affine on each. The function is our own.")
    a = F.ax((10, 14, 440, 256), (-1.12, 1.12), (-.1, 1.15)); li = np.array([-.5, .25, 1.0]); li /= np.linalg.norm(li)
    for t in T:
        p, q_, r_ = map(np.array, t); N = np.cross(q_ - p, r_ - p); N = N / np.linalg.norm(N) * np.sign(N[2]); d = a._d([pr(p), pr(q_), pr(r_)], True); a._add(f'<path class="o-mute" style="stroke:none" d="{d}"/><path class="f-a s-a" style="fill-opacity:{.75 - .62 * max(0, float(N @ li)) ** 1.5:.2f}" stroke-width=".8" d="{d}"/>')
    a.math(pr((.5, -.02, f(.5, 0))), "u_1", "se", dy=6); a.math(pr((-.02, .5, f(0, .5))), "u_2", "sw", dy=6); F.save(S)

    kn = [0, 1.2, 2.3, 3.6]; from scipy.interpolate import CubicSpline; cs = CubicSpline(kn, [.6, 1.75, .8, 1.6], bc_type=((1, 2.4), (1, .2))); pc = lambda i: (lambda u: float(sum(cs.c[3 - k, i] * (u - kn[i]) ** k for k in range(4)))); assert all(abs(cs(u - 1e-9, d) - cs(u + 1e-9, d)) < 1e-6 for u in kn[1:3] for d in (0, 1, 2))
    F = Fig("cvx-modeling-3-spline", 460, 220, "Three cubic pieces joined smoothly at two knots", "A cubic spline: the pieces agree in value, slope and second derivative at u₁ and u₂. Dashed: each cubic continued past its knot.")
    a = plot(F, (20, 10, 420, 180), (-.2, 3.9), (0, 2.3), "u", "", [(k, f"u_{i}") for i, k in enumerate(kn)], [], origin=(-.2, 0)); [a.line([(k, 0), (k, float(cs(k)))], "mute", 1, True) for k in kn]
    a.clip(); a.curve(pc(0), kn[1], kn[1] + .55, "a", 1.4, True, 20); a.curve(pc(1), kn[2], kn[2] + .45, "g", 1.4, True, 20); a.curve(pc(2), kn[2] - .5, kn[2], "b", 1.4, True, 20); a.clip(False)
    for i, c in enumerate("agb"): a.curve(pc(i), kn[i], kn[i + 1], c, 2.4, n=40); a.dot((kn[i], float(cs(kn[i]))), "ink", 3.4)
    a.dot((kn[3], float(cs(kn[3])))); a.math((.42, 1.75), "p_1", "c", "a"); a.math((1.85, 1.75), "p_2", "c", "g"); a.math((3.05, 1.45), "p_3", "c", "b"); F.save(S)

    rng = np.random.default_rng(11); u = np.linspace(-1, 1, 40); v = .12 * np.sin(5 * u) + .1 * np.exp(1.2 * u) - .25 * np.exp(-30 * (u - .15) ** 2) + rng.normal(size=40) * .035; pp = lambda u: np.array([u ** k for k in range(6)]).T; tp = lambda u: np.array([u ** 0, u, u ** 2, u ** 3, np.maximum(u + 1 / 3, 0) ** 3, np.maximum(u - 1 / 3, 0) ** 3]).T; uu = np.linspace(-1, 1, 101)
    for nm, B, tt in (("poly", pp, "polynomials of degree at most 5"), ("splinefit", tp, "cubic splines with knots at ±1/3 (vertical lines)")):
        A = B(u); assert np.linalg.matrix_rank(A) == 6; x = cp.Variable(6); solve(cp.Minimize(cp.norm_inf(A @ x - v))); l2 = np.linalg.lstsq(A, v, rcond=None)[0]; li_ = x.value; e2, ei = A @ l2 - v, A @ li_ - v; assert abs(ei).max() < abs(e2).max() and e2 @ e2 < ei @ ei; print("3-" + nm, "max", abs(e2).max().round(3), abs(ei).max().round(3), "l2", (e2 @ e2).round(4), (ei @ ei).round(4))
        F = Fig("cvx-modeling-3-" + nm, 460, 270, "Forty data points with least-squares and minimax fits", f"Our own 40 data points, fitted with {tt}: ℓ₂-optimal (solid) and ℓ∞-optimal (dashed)."); a = plot(F, (42, 14, 400, 226), (-1.05, 1.1), (-.25, .47), "u", "", [-1, 0, 1], [-.2, 0, .2, .4], origin=(-1.05, -.25))
        if nm != "poly": [a.line([(k, -.25), (k, .43)], "mute", 1) for k in (-1 / 3, 1 / 3)]
        [a.dot(p, "ink", 2.8, True) for p in Z(u, v)]; a.line(Z(uu, B(uu) @ l2), "a", 2.2); a.line(Z(uu, B(uu) @ li_), "c", 2, True); F.save(S)

    rng = np.random.default_rng(2); m = 30; u = np.sort(rng.uniform(-1.9, 1.95, m)); y = .55 * u ** 2 - .35 * u + .3 + .25 * np.maximum(u - .8, 0) + rng.normal(size=m) * .22; yh, g = cp.Variable(m), cp.Variable(m); solve(cp.Minimize(cp.sum_squares(y - yh)), [yh[j] >= yh[i] + g[i] * (u[j] - u[i]) for i in range(m) for j in range(m) if i != j], solver="CLARABEL"); zz = np.linspace(u[0], u[-1], 161); fz = (yh.value + g.value * (zz[:, None] - u)).max(1); assert np.all(np.diff(fz, 2) > -1e-6)
    F = Fig("cvx-modeling-3-convexfit", 460, 270, "Data points and the least-squares convex piecewise-linear fit", "Our own 30 data points and the least-squares convex fit f(z) = maxᵢ (ŷᵢ + gᵢ(z − uᵢ)) from the QP."); a = plot(F, (34, 14, 410, 226), (-2.1, 2.2), (-.3, 3.6), "u", "y", [-2, -1, 0, 1, 2], [0, 1, 2, 3], origin=(-2.1, -.3)); a.line(Z(zz, fz), "a", 2.2); [a.dot(p, "ink", 3, True) for p in Z(u, y)]; F.save(S)

    rng = np.random.default_rng(6); B = np.vstack([rng.random((40, 2)), [.5, .5]]); ut = (1.1 * B[:, 0] ** .5 + .8 * B[:, 1] ** .5) / 1.9; m = 41; o = np.argsort(ut[:40]); rows = []
    for i in range(m):
        for j in range(m):
            if i != j: c = np.zeros(3 * m); c[j] += 1; c[i] -= 1; c[m + 2 * i:m + 2 * i + 2] = B[i] - B[j]; rows.append((c, 0))
    for p, q_ in zip(o, o[1:]): c = np.zeros(3 * m); c[p], c[q_] = 1, -1; rows.append((c, -1))      # consecutive strict preferences imply all of them
    from scipy.sparse import csr_matrix; Au = np.array([r[0] for r in rows]); bu = np.array([r[1] for r in rows], float); bd = [(None, None)] * m + [(0, None)] * (2 * m)
    def possible(k, l): c = np.zeros(3 * m); c[k], c[l] = 1, -1; return linprog(np.zeros(3 * m), csr_matrix(np.vstack([Au, c])), np.r_[bu, 0], bounds=bd, method="highs").status != 2     # can u_k <= u_l hold?
    cls = ["rej" if not possible(40, i) else "pref" if not possible(i, 40) else "und" for i in range(40)]; cnt = {c: cls.count(c) for c in ("rej", "pref", "und")}; quad = [(p[0] - .5) * (p[1] - .5) > 0 for p in B[:40]]; print("3-pref", cnt, "decided by monotonicity", sum(quad)); assert all(not (q_ and c == "und") for q_, c in zip(quad, cls)) and all((c == "und") or (c == "pref") == (t > ut[40]) for c, t in zip(cls, ut))
    F = Fig("cvx-modeling-3-pref", 800, 400, "Forty baskets with utility level curves, and their classification against the basket (0.5, 0.5)", f"Our own 40 random baskets. First: level curves 0.1 to 0.9 of the true utility. Second: baskets known to be worse than (0.5, 0.5) (open, {cnt['rej']}), known to be better (filled, {cnt['pref']}) and undecided (crosses, {cnt['und']}); dashed: the true level curve. The counts in the text are the source's.", (0, 400))
    lev = lambda c: [(float(x), float(((1.9 * c - 1.1 * x ** .5) / .8) ** 2)) for x in np.linspace(0, 1, 200) ** 2 if 0 <= 1.9 * c - 1.1 * x ** .5 <= .8]
    for x0 in (0, 400):
        a = F.ax((x0 + 34, 14, 354, 354), (-.02, 1.07), (-.02, 1.09)); names(a, "x_1", "x_2", [0, .5, 1], [0, .5, 1], origin=(-.02, -.02)); a.line([(-.02, 1), (1, 1), (1, -.02)], "mute", 1)
        if not x0: [a.line(lev(k / 10), "mute", 1.1) for k in range(1, 10)]; [a.dot(p, "ink", 3) for p in Z(*B[:40].T)]; [a.math((((1.9 * c - .8) / 1.1) ** 2, 1), str(c), "n", "mute", 11.5, dy=3) for c in (.6, .7, .8, .9)]
        else:
            a.line([(.5, -.02), (.5, 1)], "mute", 1); a.line([(-.02, .5), (1, .5)], "mute", 1); a.line(lev(float(ut[40])), "ink", 1.6, True); a.dot((.5, .5), "ink", 4.2); a.math((.5, .5), "a_0", "ne")
            for (p, q_), c in zip(Z(*B[:40].T), cls):
                if c == "und": h = .014; a.line([(p - h, q_ - h), (p + h, q_ + h)], "c", 2.2); a.line([(p - h, q_ + h), (p + h, q_ - h)], "c", 2.2)
                else: a.dot((p, q_), "b" if c == "rej" else "a", 4, c == "rej")
    F.save(S)


@lesson
def _4():
    rng = np.random.default_rng(26); u = np.sort(rng.uniform(0, 10, 50)); y = (rng.random(50) < 1 / (1 + np.exp(-1.0 * (u - 5)))) * 1.0; nl = lambda c: np.sum(np.logaddexp(0, c[0] * u + c[1])) - np.sum(y * (c[0] * u + c[1])); c = minimize(nl, [0, 0]).x; print("4-logistic", c, "midpoint", -c[1] / c[0], "overlap", u[y == 1].min(), u[y == 0].max()); assert c[0] > 0 and 4 < -c[1] / c[0] < 6 and u[y == 1].min() < u[y == 0].max()
    F = Fig("cvx-modeling-4-logistic", 460, 240, "Fifty binary outcomes and the fitted logistic curve", "Our own 50 simulated points (uᵢ, yᵢ) and the maximum likelihood logistic curve.")
    a = plot(F, (34, 14, 410, 196), (-.2, 10.6), (-.12, 1.2), "u", "prob(y = 1)", [0, 5, 10], [0, 1], origin=(-.2, -.12)); a.curve(lambda t: 1 / (1 + np.exp(-c[0] * t - c[1])), 0, 10, "a", 2.2, n=80); [a.dot(p, "ink", 3, True) for p in Z(u, y)]; F.save(S)

    n = 100; al = np.linspace(-1, 1, n); f = np.array([al, al ** 2, 3 * al ** 3 - 2 * al, al < 0]) * 1.0; lo, hi = np.array([-.1, .5, -.3, .3]), np.array([.1, .6, -.2, .4]); p = cp.Variable(n); solve(cp.Maximize(cp.sum(cp.entr(p))), [cp.sum(p) == 1, f @ p >= lo, f @ p <= hi], solver="CLARABEL"); p = np.maximum(p.value, 0); print("4-maxent moments", (f @ p).round(4), "max p", p.max()); assert np.allclose(f @ p, [.056, .5, -.2, .4], atol=.002) and p.max() < .043
    F = Fig("cvx-modeling-4-maxent", 460, 250, "Maximum entropy probabilities on a grid of one hundred points", "The maximum entropy distribution under (7.8). The jump at 0 comes from the constraint on prob(X < 0)."); a = plot(F, (46, 14, 400, 206), (-1.05, 1.12), (0, .048), "α_i", "p_i", [-1, -.5, 0, .5, 1], [.01, .02, .03, .04], origin=(-1.05, 0)); P = [(-1.01, 0.0)]
    for x, q in Z(al, p): P += [(x - .0101, q), (x + .0101, q)]
    a.poly(P + [(1.01, 0)], "a", w=1.3); F.save(S)
    C = np.cumsum(p); G = np.vstack([f, -f]); h = np.r_[hi, -lo]; B = []; idx = list(range(0, n, 1))
    for i in idx: c = (np.arange(n) <= i) * 1.0; B.append([s * linprog(s * c, G, h, np.ones((1, n)), [1], method="highs").fun for s in (1, -1)])
    B = np.array(B); assert np.all(B[:, 0] <= C[idx] + 1e-6) and np.all(C[idx] <= B[:, 1] + 1e-6) and np.all(np.diff(B, axis=0) > -1e-7); st = lambda v: [(-1.0, 0.0)] + [q for k in range(n) for q in ((float(al[k]), float(v[k - 1]) if k else 0.0), (float(al[k]), float(v[k])))]
    F = Fig("cvx-modeling-4-cdf", 460, 280, "Upper and lower bounds on the cumulative distribution with the maximum entropy one between them", "Bounds on prob(X ≤ αᵢ) over all distributions satisfying (7.8) (200 LPs), and the maximum entropy CDF (dashed)."); a = plot(F, (38, 14, 400, 236), (-1.05, 1.12), (0, 1.12), "α_i", "prob(X ≤ α_i)", [-1, -.5, 0, .5, 1], [.5, 1], origin=(-1.05, 0)); U, D = st(B[:, 1]), st(B[:, 0]); a.poly(U + D[::-1], "a", edge=False); a.line(U, "a", 1.8); a.line(D, "a", 1.8); a.line(st(C), "b", 1.8, True); F.save(S)


SY = [(0, 0), (2.3, 2.1), (-1.0, 3.2), (-3.3, .7), (-2.0, -2.7), (1.3, -3.1), (3.5, -.9)]


def cheb(k, sg, dual=False):
    """bound (7.19) for the Voronoi cell of symbol k and noise covariance sg^2 I; with dual=True also the extremal atoms"""
    s = np.array(SY, float); H = [(2 * (s[j] - s[k]), s[j] @ s[j] - s[k] @ s[k]) for j in range(7) if j != k]; Sg = sg ** 2 * np.eye(2) + np.outer(s[k], s[k])
    if not dual:
        M = cp.Variable((3, 3), symmetric=True); t = cp.Variable(6, nonneg=True); E = np.diag([0, 0, 1.0]); cons = [M >> 0]
        for i, (a, b) in enumerate(H): n = np.linalg.norm(a); a, b = a / n, b / n; cons.append(M - E - t[i] * np.block([[np.zeros((2, 2)), a[:, None] / 2], [a[None] / 2, np.array([[-b]])]]) >> 0)
        solve(cp.Minimize(cp.trace(M @ np.block([[Sg, s[k][:, None]], [s[k][None], np.eye(1)]]))), cons, solver="CLARABEL"); return M.value
    Y = [cp.Variable((3, 3), PSD=True) for _ in H]; v = solve(cp.Maximize(sum(y[2, 2] for y in Y)), [a @ y[:2, 2] >= b * y[2, 2] for (a, b), y in zip(H, Y)] + [np.block([[Sg, s[k][:, None]], [s[k][None], np.eye(1)]]) - sum(Y) >> 0], solver="CLARABEL"); return v, [(y.value[:2, 2] / y.value[2, 2], y.value[2, 2]) for y in Y if y.value[2, 2] > 1e-4]


def cell(k, box):
    x0, x1, y0, y1 = box; Q = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; p = SY[k]
    for j, q in enumerate(SY):
        if j != k: Q = cut(Q, (2 * (q[0] - p[0]), 2 * (q[1] - p[1])), q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2)
    return Q


def voronoi(a, box, ks=range(7), w=1.6):
    x0, x1, y0, y1 = box; seen = set()
    for k in ks:
        Q = cell(k, box)
        for p, q in zip(Q, Q[1:] + Q[:1]):
            if any(abs(p[c] - v) < 1e-9 and abs(q[c] - v) < 1e-9 for c, v in ((0, x0), (0, x1), (1, y0), (1, y1))) or hypot_(p, q) < 1e-9: continue
            key = tuple(sorted((tuple(np.round(p, 5)), tuple(np.round(q, 5)))))
            if key not in seen: seen.add(key); a.line([p, q], "ink", w)


hypot_ = lambda p, q: math.hypot(p[0] - q[0], p[1] - q[1])


@lesson
def _5():
    F = Fig("cvx-modeling-5-roc", 400, 370, "ROC of the four-outcome example with vertices 1, 2, 3 and the minimax point 4", "The ROC of Example 7.4. Dots 1 to 3 are deterministic detectors; 4 is the randomized minimax detector on the diagonal (dashed)."); P, q = [.7, .2, .05, .05], [.1, .1, .7, .1]; o = sorted(range(4), key=lambda k: -P[k] / q[k]); V = [(sum(P[k] for k in o[i:]), sum(q[k] for k in o[:i])) for i in range(4, -1, -1)]; assert np.allclose(V, [(0, 1), (.05, .3), (.1, .2), (.3, .1), (1, 0)])
    a = F.ax((40, 14, 340, 326), (0, 1.08), (0, 1.08)); names(a, "P_{fp}", "P_{fn}", [0, .5, 1], [.5, 1]); a.line([(0, 0), (1, 1)], "mute", 1.3, True); a.line(V, "a", 2.4); [a.dot(p, "a", 4) for p in V]; m = (1 / 6, 1 / 6); a.dot(m, "c", 4.6); [a.math(p, str(i), "ne", dx=2) for i, p in enumerate(V[1:4], 1)]; a.math(m, "4", "ne", "c", dx=8, dy=1); F.save(S)

    box = (-5, 5, -4.6, 4.8); F = Fig("cvx-modeling-5-voronoi", 440, 410, "Seven symbols with their Voronoi regions and unit circles", "Our own constellation of m = 7 symbols, the borders of the Voronoi regions, and circles of radius one."); a = F.ax((10, 10, 420, 390), box[:2], box[2:]); voronoi(a, box)
    for i, p in enumerate(SY): a.ellipse(p, ((1, 0), (0, 1)), "mute", False, 1.2, True, 60); a.dot(p, "a"); a.math(p, f"s_{i + 1}", "ne", "a", dx=-2, dy=2)
    F.save(S)
    sg = np.r_[.02, np.linspace(.15, 2.5, 20)]; T = lambda k, s: np.trace(cheb(k, s) @ np.block([[s ** 2 * np.eye(2) + np.outer(SY[k], SY[k]), np.array(SY[k], float)[:, None]], [np.array(SY[k], float)[None], np.eye(1)]])); C = [[1 - float(T(k, s)) for s in sg] for k in range(3)]; assert all(np.all(np.diff(c) < 1e-4) and c[0] > .99 for c in C); print("5-cheb at 1:", [np.interp(1, sg, c).round(3) for c in C])
    F = Fig("cvx-modeling-5-cheb", 460, 280, "Chebyshev lower bounds on correct detection for three symbols against the noise level", "Chebyshev lower bounds on the probability of correct detection of s₁, s₂, s₃ in our constellation."); a = plot(F, (38, 14, 400, 236), (0, 2.65), (0, 1.12), "σ", "1 − α", [0, .5, 1, 1.5, 2, 2.5], [.5, 1])
    for k, c in enumerate("abg"): a.line([(0, 1)] + Z(sg, C[k]), c, 2.2, k == 1)
    [a.math((x, float(np.interp(x, sg, C[k]))), f"s_{k + 1}", at, c) for k, (c, x, at) in enumerate((("a", .85, "sw"), ("b", 1.45, "sw"), ("g", 1.4, "ne")))]; F.save(S)

    M = cheb(0, 1.0); v, at = cheb(0, 1.0, True); assert abs(v - np.trace(M @ np.diag([1, 1, 1]))) < 1e-4; mu = 1 - v; w0 = -sum(l * x for x, l in at) / mu; W = (np.eye(2) - sum(l * np.outer(x, x) for x, l in at)) / mu - np.outer(w0, w0); cen = -np.linalg.solve(M[:2, :2], M[:2, 2]); print("5-extremal inside", mu, "atoms", [(x.round(2), round(l, 3)) for x, l in at], "cov rest", W.round(4), "centre", cen, w0); assert abs(W).max() < .02 and hypot_(cen, w0) < .03
    F = Fig("cvx-modeling-5-extremal", 420, 400, "Worst-case distribution for the first symbol", f"Worst distribution of the received signal for s₁ and σ = 1 in our constellation: mass {mu:.2f} at the centre of the ellipse, inside V₁, and the rest on {len(at)} boundary points. The numbers in the text are the source's."); bx = (-3.2, 3.2, -3.0, 3.1); a = F.ax((10, 10, 400, 380), bx[:2], bx[2:]); a.poly(cell(0, bx), "mute", edge=False); voronoi(a, bx)
    r = 1 - M[2, 2] + M[:2, 2] @ np.linalg.solve(M[:2, :2], M[:2, 2]); ew, ev = np.linalg.eigh(M[:2, :2]); A = ev * np.sqrt(r / ew); a.ellipse(tuple(cen), tuple(map(tuple, A)), "a", True, 1.6); a.dot((0, 0), "ink", 3.4); a.math((0, 0), "s_1", "se"); a.dot(tuple(w0), "c", 5); a.text(tuple(w0), f"{mu:.2f}", "nw", "c")
    for x, l in at: a.dot(tuple(x), "b", 4.4); a.text(tuple(x * (1 + .42 / np.linalg.norm(x))), f"{l:.2f}", "c", "b")
    F.save(S)
    s = np.array(SY, float); d = []
    for i in range(1, 7): x = cp.Variable(2); d.append(solve(cp.Minimize(cp.norm(x)), [2 * (s[j] - s[i]) @ x <= s[j] @ s[j] - s[i] @ s[i] for j in range(7) if j != i]))
    sg = np.linspace(.2, .5, 31); lb = [1 - sum(np.exp(-q * q / 2 / t ** 2) for q in d) for t in sg]; V = np.random.default_rng(0).normal(size=(400000, 2)); mc = [np.mean(np.all(V * t @ (2 * s[1:].T) < (s[1:] ** 2).sum(1), axis=1)) for t in sg]; print("5-chernoff", d, lb[-1], mc[-1]); assert all(x <= y for x, y in zip(lb, mc)) and lb[-1] > .9
    F = Fig("cvx-modeling-5-chernoff", 460, 270, "Chernoff lower bound and Monte Carlo estimate of correct detection", "First symbol of our constellation, Gaussian noise: Chernoff lower bound (solid) and Monte Carlo estimate (dashed, 400 000 draws)."); a = plot(F, (46, 14, 390, 226), (.19, .52), (.9, 1.012), "σ", "", [.2, .3, .4, .5], [.9, .95, 1], origin=(.19, .9)); a.line(Z(sg, lb), "a", 2.2); a.line(Z(sg, mc), "b", 2.2, True); a.text((.4, .965), "Chernoff bound", "w", "a"); a.text((.46, 1.0045), "Monte Carlo", "c", "b"); F.save(S)

@lesson
def _6():
    rng = np.random.default_rng(14); V = rng.normal(size=(20, 2)) @ np.diag([1.6, .9]); c, s = np.cos(.5), np.sin(.5); V = V @ np.array([[c, s], [-s, c]]); inv = np.linalg.inv; R = {}
    for k in "DEA":
        l = cp.Variable(20, nonneg=True); M = V.T @ cp.diag(l) @ V; solve(cp.Minimize({"D": lambda M: -cp.log_det(M), "E": lambda M: -cp.lambda_min(M), "A": cp.tr_inv}[k](M)), [cp.sum(l) == 1], solver="CLARABEL"); w = l.value * (l.value > 1e-3); M = V.T @ np.diag(w) @ V
        if k == "E": Wv = cp.Variable((2, 2), PSD=True); solve(cp.Maximize(cp.trace(Wv)), [v @ Wv @ v <= 1 for v in V], solver="CLARABEL"); W = Wv.value
        else: W = inv(M) / 2 if k == "D" else inv(M) @ inv(M) / np.trace(inv(M))
        val = np.einsum("ij,jk,ik->i", V, W, V); assert val.max() < 1.002 and np.all(val[w > 0] > .995); R[k] = (w, M, W)
    print("6", {k: R[k][0][R[k][0] > 0].round(2) for k in R}); EL = lambda W: tuple(map(tuple, np.linalg.inv(np.linalg.cholesky(W)).T))
    F = Fig("cvx-modeling-6-designs", 1200, 330, "Twenty candidate vectors with the points used by the D-, E- and A-optimal designs and the dual ellipses", "Our own 20 candidate vectors. First D-, then E-, then A-optimal design: the points used (filled, with their weights) lie on the boundary of the dual ellipse. For E it degenerates into a strip (W* has rank one). The weights in the text are the source's.", (0, 400, 800))
    for i, k in enumerate("DEA"):
        w, M, W = R[k]; F.title(400 * i + 200, 16, k + "-optimal"); a = F.ax((400 * i + 10, 26, 380, 296), (-5.3, 5.3), (-4.4, 4.4)); a.line([(-5.3, 0), (5.3, 0)], "mute", .9); a.line([(0, -4.1), (0, 4.1)], "mute", .9); 
        if k == "E": lw, lv_ = np.linalg.eigh(W); assert lw[0] < 1e-4 * lw[1]; n = tuple(map(float, lv_[:, 1] * lw[1] ** .5)); Q = cut(halfplane(n, 1, (-5.3, 5.3, -4.4, 4.4)), (-n[0], -n[1]), 1); a.poly(Q, "a", edge=False); a.clip(); [a.line([(z * n[0] / lw[1] - 30 * n[1], z * n[1] / lw[1] + 30 * n[0]), (z * n[0] / lw[1] + 30 * n[1], z * n[1] / lw[1] - 30 * n[0])], "a", 1.8) for z in (1, -1)]; a.clip(False)
        else: a.ellipse((0, 0), EL(W), "a", True, 1.8)
        for v, q in zip(V, w):
            v = tuple(map(float, v))
            if q > 0: a.dot(v, "c", 5); a.text(v, f"{q:.2f}", ("n" if v[1] > 0 else "s") if abs(v[0]) < 1.2 else "e" if v[0] > 0 else "w", "c", dx=-14 if abs(v[0]) < 1.2 and v[1] > 0 else 0, dy=-3 if abs(v[0]) < 1.2 and v[1] > 0 else 0)
            else: a.dot(v, "ink", 2.8, True)
    F.save(S)
    Ms = {**{k: R[k][1] for k in R}, "uniform": V.T @ V / 20}; ar = {k: np.linalg.det(M) ** -.5 for k, M in Ms.items()}; ax_ = {k: 1 / np.linalg.eigvalsh(M)[0] for k, M in Ms.items()}; tr = {k: np.trace(inv(M)) for k, M in Ms.items()}; assert min(ar, key=ar.get) == "D" and min(ax_, key=ax_.get) == "E" and min(tr, key=tr.get) == "A"; print("6 area", ar, "axis", ax_, "trace", tr)
    F = Fig("cvx-modeling-6-ellipses", 460, 440, "Confidence ellipses of three optimal designs and of the uniform design", "Shapes of the confidence ellipses for our 20 candidates (common scale): D-optimal has the smallest area, E-optimal the shortest longest axis, A-optimal the smallest sum of squared semi-axes (dashed, inside). Outer dashed ellipse: uniform design."); b = max(np.sqrt(np.diag(inv(M))).max() for M in Ms.values()) * 1.12; a = F.ax((10, 10, 440, 420), (-b * 1.05, b * 1.05), (-b, b)); a.line([(-b, 0), (b, 0)], "mute", .9); a.line([(0, -b), (0, b)], "mute", .9)
    for k, col in (("uniform", "mute"), ("D", "a"), ("E", "c"), ("A", "g")): a.ellipse((0, 0), EL(Ms[k]), col, False, 2, k in ("uniform", "A"))
    LAB6(a, Ms, EL); F.save(S)


def LAB6(a, Ms, EL):
    rad = lambda k, d: 1 / math.sqrt(u(d) @ Ms[k] @ u(d)); u = lambda d: np.array([math.cos(math.radians(d)), math.sin(math.radians(d))]); at = lambda d, r: tuple(map(float, r * u(d)))
    a.text(at(60, rad("uniform", 60)), "uniform", "ne", "mute"); a.text(at(40, rad("D", 40) * .81), "D", "c", "a"); a.text(at(40, (rad("A", 40) + rad("E", 40)) / 2), "A", "c", "g"); a.text(at(20, rad("E", 20)), "E", "e", "c")


def qdist(P, Q):
    """closest points of the convex hulls of P and Q"""
    P, Q = np.array(P, float), np.array(Q, float); u, v = cp.Variable(len(P), nonneg=True), cp.Variable(len(Q), nonneg=True); d = solve(cp.Minimize(cp.norm(P.T @ u - Q.T @ v)), [cp.sum(u) == 1, cp.sum(v) == 1], solver="CLARABEL"); return tuple(P.T @ u.value), tuple(Q.T @ v.value), d


@lesson
def _7():
    F = Fig("cvx-modeling-7-bisector", 420, 330, "The perpendicular bisector of the segment from x0 to its projection separates x0 from C", "The halfspace example: the line x₁ + x₂ = 2 cuts the segment from x₀ to its projection at the midpoint, at a right angle."); bx = (-1.2, 3.2, -1.3, 2.2); a = F.ax((10, 10, 400, 310), bx[:2], bx[2:]); a.axes("x_1", "x_2", [2, 3], [1, 2], origin=(0, 0)); a.poly(halfplane((1, 1), 1, bx), "a", edge=False); a.clip(); a.line([(-2, 3), (4, -3)], "a", 1.8); a.line([(-2, 4), (5, -3)], "b", 2.2); a.clip(False)
    a.line([(2, 1), (1, 0)], "ink", 1.8, True); a.right((1.5, .5), (1, 1), (1, -1), 8); a.right((1, 0), (1, 1), (1, -1), 8); a.dot((2, 1)); a.dot((1, 0)); a.dot((1.5, .5), "b", 3); a.math((2, 1), "x_0", "ne"); a.math((1, 0), "P_C(x_0)", "sw", dx=2, dy=4); a.math((-.45, -.65), "C", "c", "a", 17); a.math((.45, 1.55), "x_1 + x_2 = 2", "e", "b", dx=4, dy=-6); F.save(S)
    P = [(.4, .8), (1.7, .3), (2.7, 1.2), (2.4, 2.6), (1.1, 3.0), (.2, 2.0)]; Q = [(3.9, 2.0), (4.6, .7), (6.1, .9), (6.5, 2.4), (5.4, 3.4)]; x, y, d = qdist(P, Q); print("7", x, y, d)
    F = Fig("cvx-modeling-7-polyhedra", 460, 250, "Two polygons with a dashed segment between their closest points", "The closest pair x ∈ C, y ∈ D, the solution of (8.4)."); a = F.ax((10, 10, 440, 230), (0, 6.8), (0, 3.6)); a.poly(P); a.poly(Q, "g"); a.line([x, y], "c", 2, True); a.dot(x); a.dot(y); a.math(x, "x", "w"); a.math(y, "y", "e", dx=2); a.math((1.3, 1.6), "C", "c", size=17); a.math((5.5, 1.9), "D", "c", size=17); F.save(S)


PG = [(.5, 1.3), (1.9, .3), (4.2, .5), (5.4, 1.9), (4.5, 3.5), (1.6, 3.4)]


def Hrep(P):
    out = []
    for p, q in zip(P, P[1:] + P[:1]): a = np.array([q[1] - p[1], p[0] - q[0]], float); a /= np.linalg.norm(a); out.append((a, float(a @ p)))
    c = np.mean(P, axis=0); assert all(a @ c < b for a, b in out); return np.array([a for a, _ in out]), np.array([b for _, b in out])


@lesson
def _8():
    P = [(.7, 1.0), (2.2, .2), (4.6, .9), (5.3, 2.5), (3.6, 3.6), (1.1, 2.8)]; assert len(hull(P)) == 6; A, b = cp.Variable((2, 2), PSD=True), cp.Variable(2); solve(cp.Minimize(-cp.log_det(A)), [cp.norm(A @ np.array(p) + b) <= 1 for p in P], solver="CLARABEL"); B = np.linalg.inv(A.value); c = -B @ b.value; T = lambda k: tuple(map(tuple, B * k)); H, h = Hrep(P); on = sum(np.linalg.norm(A.value @ p + b.value) > .9995 for p in P); print("8-lj on boundary", on); assert np.all(H @ c + np.linalg.norm(H @ B / 2, axis=1) <= h + 1e-4)
    F = Fig("cvx-modeling-8-lj", 440, 330, "Six points, their smallest enclosing ellipse and the same ellipse shrunk by two", "The Löwner–John ellipse of six points and the same ellipse shrunk by n = 2 about its centre: it lies inside the hexagon."); a = F.ax((10, 10, 420, 310), (-.4, 6.2), (-.6, 4.4)); a.ellipse(tuple(c), T(1), "a", True, 2); a.poly(P, "g"); a.ellipse(tuple(c), T(.5), "b", True, 2, True); [a.dot(p) for p in P]; a.dot(tuple(c), "ink", 3); a.math(tuple(c), "x_0", "e"); a.math((4.95, .85), "ℰ_{lj}", "se", "a"); F.save(S)
    H, h = Hrep(PG); B, d = cp.Variable((2, 2), PSD=True), cp.Variable(2); solve(cp.Minimize(-cp.log_det(B)), [cp.norm(B @ H[i]) + H[i] @ d <= h[i] for i in range(6)], solver="CLARABEL"); B, d = B.value, d.value; Bi = np.linalg.inv(B); assert all(np.linalg.norm(Bi @ (np.array(p) - d)) <= 2 + 1e-6 for p in PG)
    F = Fig("cvx-modeling-8-inscribed", 460, 330, "A polygon, its largest inscribed ellipse and that ellipse doubled", "The largest ellipse inside a polygon, and the same ellipse doubled (dashed): it covers the polygon."); a = F.ax((10, 10, 440, 310), (-1.7, 7.4), (-1.3, 5.0)); a.poly(PG, "mute"); a.ellipse(tuple(d), tuple(map(tuple, B)), "a", True, 2); a.ellipse(tuple(d), tuple(map(tuple, 2 * B)), "b", False, 2, True); a.dot(tuple(d), "ink", 3); a.math(tuple(d), "d", "e"); F.save(S)
    x, r = cp.Variable(2), cp.Variable(); solve(cp.Maximize(r), [H @ x + r <= h], solver="CLARABEL"); x, r = x.value, r.value; t = [i for i in range(6) if abs(H[i] @ x + r - h[i]) < 1e-6]; assert len(t) == 3
    F = Fig("cvx-modeling-8-cheb", 440, 300, "A polygon with the largest disc inside it", "The largest disc inside the polygon touches three sides; its centre is the Chebyshev center."); a = F.ax((10, 10, 420, 280), (.2, 5.7), (0, 3.8)); a.poly(PG, "mute"); a.ellipse(tuple(x), ((r, 0), (0, r)), "a", True, 2, n=70); a.line([tuple(x), tuple(x + r * H[t[0]])], "b", 1.8); a.math(tuple(x + r * H[t[0]] / 2), "R", "e", "b"); [a.dot(tuple(x + r * H[i]), "a", 3.4) for i in t]; a.dot(tuple(x)); a.math(tuple(x), "x_{cheb}", "n", dy=-3); F.save(S)
    ph = lambda z: -np.sum(np.log(h - H @ z)); y = cp.Variable(2); solve(cp.Minimize(-cp.sum(cp.log(h - H @ y))), solver="CLARABEL"); y = y.value; dd = 1 / (h - H @ y); assert abs(dd @ H).max() < 1e-3; He = (H * dd[:, None] ** 2).T @ H; J = np.linalg.inv(np.linalg.cholesky(He)).T; assert all(np.all(H @ (y + J @ [np.cos(s), np.sin(s)]) < h) for s in np.linspace(0, 6.3, 100))
    F = Fig("cvx-modeling-8-analytic", 460, 330, "Level curves of the logarithmic barrier around the analytic center with the inner ellipse", "Level curves of the barrier (8.19) around the analytic center; shaded: ℰᵢₙₙₑᵣ."); a = F.ax((10, 10, 440, 310), (.2, 5.7), (0, 3.8)); a.poly(PG, "mute", w=2)
    for c in (.12, .6, 1.5, 3, 6):
        L_ = []
        for s in np.linspace(0, 2 * np.pi, 91):
            u = np.array([np.cos(s), np.sin(s)]); q = H @ u; lo, hi = 0, min((h[i] - H[i] @ y) / q[i] for i in range(6) if q[i] > 1e-9)
            for _ in range(50): m = (lo + hi) / 2; lo, hi = (m, hi) if ph(y + m * u) < ph(y) + c else (lo, m)
            L_.append(tuple(y + lo * u))
        a.line(L_, "a", 1.4)
    a.ellipse(tuple(y), tuple(map(tuple, J)), "b", True, 1.8, True); a.dot(tuple(y)); a.math(tuple(y), "x_{ac}", "e"); F.save(S)


def contour(f, lev, bx, n=81):
    from contourpy import contour_generator as cg; X, Y = np.linspace(*bx[:2], n), np.linspace(*bx[2:], n); return [[tuple(map(float, p)) for p in l] for l in cg(X, Y, f(*np.meshgrid(X, Y))).lines(lev)]


def clouds(a, X, Y): [a.dot(p, "ink", 3.2, True) for p in Z(*X.T)]; [a.dot(p, "ink", 3.2) for p in Z(*Y.T)]


@lesson
def _9():
    def lin(a, w, b, col="a", slab=True, bx=None):
        a.clip(); w = np.asarray(w, float); k = w @ w; u = np.array([-w[1], w[0]]) * 30 / np.sqrt(k)
        for s in ((0, 1, -1) if slab else (0,)): p = w * (b + s) / k; a.line([tuple(p - u), tuple(p + u)], col, 1.5 if s else 2.2, bool(s))
        a.clip(False)
    rng = np.random.default_rng(3); X = rng.normal(size=(18, 2)) * [.75, .85] + [1.4, 1.1]; Y = rng.normal(size=(18, 2)) * [.8, .7] + [-1.4, -1.0]; w, b, t = cp.Variable(2), cp.Variable(), cp.Variable(); solve(cp.Maximize(t), [X @ w - b >= t, Y @ w - b <= -t, cp.norm(w) <= 1], solver="CLARABEL"); assert t.value > .1; print("9-linear t", t.value)
    F = Fig("cvx-modeling-9-linear", 420, 330, "Open and filled circles separated by a line", "Linear discrimination: aᵀz = b with the xᵢ (open) on one side and the yᵢ (filled) on the other."); bx = (-3.9, 3.9, -3.0, 3.1); a = F.ax((10, 10, 400, 310), bx[:2], bx[2:]); clouds(a, X, Y); lin(a, w.value, b.value, slab=False); F.save(S)

    rng = np.random.default_rng(28); X = rng.normal(size=(50, 2)) @ [[1.0, .3], [0, 1.0]] + [1.75, .9]; Y = rng.normal(size=(50, 2)) @ [[1.0, .3], [0, 1.0]] + [-1.75, -.9]; res = {}
    for k in ("lp", "svm", "log"):
        w, b = cp.Variable(2), cp.Variable(); hg = cp.sum(cp.pos(1 - X @ w + b)) + cp.sum(cp.pos(1 + Y @ w - b)); solve(cp.Minimize({"lp": hg, "svm": cp.norm(w) + .1 * hg, "log": cp.sum(cp.logistic(b - X @ w)) + cp.sum(cp.logistic(Y @ w - b))}[k]), solver="CLARABEL"); f = np.r_[X @ w.value - b.value, b.value - Y @ w.value]; res[k] = (w.value, float(b.value), int((f < 0).sum()), int(((f > 0) & (f < 1 - 1e-6)).sum()))
    print("9-svc", {k: (v[2], v[3], round(2 / np.linalg.norm(v[0]), 2)) for k, v in res.items()}); assert np.linalg.norm(res["svm"][0]) < np.linalg.norm(res["lp"][0])
    wd = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] + [str(i) for i in range(11, 60)]; pt = lambda n: f"{wd[n]} point" + ("s" if n != 1 else "")
    for k, nm, cap in (("lp", "hinge", "Our own data, 50 points of each kind. The LP classifier (8.25) misclassifies {}; {} correctly classified inside the slab (dashed)."), ("svm", "svc", "The support vector classifier with γ = 0.1 on the same data: a wider slab, {} misclassified, {} correctly classified inside."), ("log", "logit", "The logistic classifier on the same data: {} misclassified, {} correctly classified between the dashed lines.")):
        F = Fig("cvx-modeling-9-" + nm, 440, 340, "Two overlapping clouds with a classifier line and its slab", cap.format(pt(res[k][2]), pt(res[k][3])) + " The counts in the text are the source's."); bx = (-5.4, 5.4, -4.1, 4.1); a = F.ax((10, 10, 420, 320), bx[:2], bx[2:]); assert np.all(abs(np.r_[X, Y]) < [5.4, 4.1]); clouds(a, X, Y); lin(a, *res[k][:2]); F.save(S)

    rng = np.random.default_rng(8); q = rng.normal(size=(200, 2)) * [1.6, 1.3]; r = np.hypot((q[:, 0] - .2 * q[:, 1]) / 1.45, q[:, 1] / .95); X, Y = q[r < .88][:22], q[(r > 1.15) & (np.abs(q) < [3.3, 2.5]).all(1)][:30]; Pm, qv, rr = cp.Variable((2, 2), symmetric=True), cp.Variable(2), cp.Variable(); f = lambda U: cp.sum(cp.multiply(U @ Pm, U), axis=1) + U @ qv + rr; solve(cp.Minimize(cp.norm(Pm, "fro") + cp.norm(qv)), [f(X) >= 1, f(Y) <= -1, Pm << -np.eye(2) * 1e-3], solver="CLARABEL")
    Pn, qn, r0 = Pm.value, qv.value, rr.value; cen = -np.linalg.solve(Pn, qn) / 2; k = r0 - cen @ Pn @ cen; ew, ev = np.linalg.eigh(-Pn); assert ew[0] > 0; F = Fig("cvx-modeling-9-ellipsoid", 420, 330, "An ellipse around a cluster of open circles with filled circles outside", "Quadratic discrimination with P ≺ 0: an ellipse that contains all the xᵢ (open) and none of the yᵢ (filled)."); a = F.ax((10, 10, 400, 310), (-3.5, 3.5), (-2.7, 2.7)); a.ellipse(tuple(cen), tuple(map(tuple, ev * np.sqrt(k / ew))), "a", True, 2); clouds(a, X, Y); F.save(S)

    rng = np.random.default_rng(5); g = lambda x, y: 1.0 - ((y + 1.1 - .5 * x * x) ** 2 * 2.2 + .22 * x * x + .1 * y * y); q = rng.uniform([-3, -2.2], [3, 2.2], (900, 2)); v = g(*q.T); X = q[v > .3][:36]; Y = q[(v < -.45) & (v > -7)][:44]; mono = lambda d: [(i, j) for i in range(d + 1) for j in range(d + 1 - i)]; B = lambda U, d: np.array([U[:, 0] ** i * U[:, 1] ** j for i, j in mono(d)]).T
    ok = [linprog(np.zeros(len(mono(d))), np.vstack([-B(X, d), B(Y, d)]), -np.ones(len(X) + len(Y)), bounds=(None, None), method="highs").status for d in (1, 2, 3, 4)]; print("9-poly status by degree (0 feasible, 2 infeasible)", ok); assert ok == [2, 2, 2, 0]
    co = cp.Variable(15); solve(cp.Minimize(cp.norm(co)), [B(X, 4) @ co >= 1, B(Y, 4) @ co <= -1], solver="CLARABEL"); bx = (-3.2, 3.2, -2.4, 2.4); F = Fig("cvx-modeling-9-quartic", 440, 340, "Two interleaved point sets separated by the zero set of a quartic", "No cubic separates these two sets (checked by LP); the zero set of a quartic (solid) does."); a = F.ax((10, 10, 420, 320), bx[:2], bx[2:]); a.clip()
    for l in contour(lambda x, y: sum(c * x ** i * y ** j for c, (i, j) in zip(co.value, mono(4))), 0, bx): a.line(l[::1], "a", 2.2)
    a.clip(False); clouds(a, X, Y); F.save(S)

    fx = np.array([(-1, .75), (-1, -.35), (-.55, -1), (.35, -1), (1, -.7), (1, .3), (.6, 1), (-.3, 1)]); rng = np.random.default_rng(24); ff = [(i, j) for i in range(6) for j in range(i + 1, 6)]; ff = [ff[i] for i in sorted(rng.permutation(15)[:7])]; fi = [(i, j) for i in range(6) for j in range(8)]; perm = [fi[i] for i in rng.permutation(48)]; fr = [next(p for p in perm if p[1] == j) for j in range(8)]; fr += [p for p in perm if p not in fr][:12]; assert len(ff) + len(fr) == 27 and set(i for i, _ in fr) == set(range(6))
    F = Fig("cvx-modeling-9-placement", 1920, 300, "Optimal placements and link length histograms for three penalties", "Our own problem with 8 fixed points (squares) and 6 free points (dots). For h(z) = z, z² and z⁴: the placement, then the histogram of the 27 link lengths. For h(z) = z some free points coincide. The numbers in the text are the source's.", (0, 320, 640, 960, 1280, 1600)); st = []
    for k, e in enumerate((1, 2, 4)):
        x = cp.Variable((6, 2)); ln = [cp.norm(x[i] - x[j]) for i, j in ff] + [cp.norm(x[i] - fx[j]) for i, j in fr]; solve(cp.Minimize(cp.sum(cp.hstack(ln)) if e == 1 else cp.sum(cp.power(cp.hstack(ln), e))), solver="CLARABEL"); v = x.value; d = np.array([l.value for l in ln]); st.append(d); F.title(640 * k + 160, 16, "h(z) = z" + ("", "²", "⁴")[k])
        a = F.ax((640 * k + 14, 24, 292, 266), (-1.12, 1.12), (-1.1, 1.1))
        for i, j in ff: a.line([tuple(v[i]), tuple(v[j])], "a", 1)
        for i, j in fr: a.line([tuple(v[i]), tuple(fx[j])], "mute", 1)
        for p in fx: z = .035; a._add(f'<path class="d-ink" d="{a._d([(p[0] - z, p[1] - z), (p[0] + z, p[1] - z), (p[0] + z, p[1] + z), (p[0] - z, p[1] + z)], True)}"/>')
        [a.dot(tuple(p), "a", 4.2) for p in v]; F.title(640 * k + 480, 16, "link lengths"); a = plot(F, (640 * k + 350, 24, 280, 244), (0, 2.05), (0, 6.4), "", "", [0, .5, 1, 1.5, 2], [2, 4, 6]); n = hist(a, d, np.arange(0, 2.01, .1)); assert n.max() < 6.4
    print("9-place max", [d.max().round(2) for d in st], "short <.2", [(d < .2).sum() for d in st], "near max", [(d > d.max() - .15).sum() for d in st]); assert st[0].max() > st[1].max() > st[2].max() and (st[0] < .2).sum() > (st[1] < .2).sum() >= (st[2] < .2).sum(); F.save(S)



if __name__ == "__main__":
    for k in sys.argv[1:] or sorted(L): L[k]()
