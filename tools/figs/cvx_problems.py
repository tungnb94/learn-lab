"""Figures for the module cvx-problems.   python tools/figs/cvx_problems.py"""
from figlib import *
from math import exp, log, sqrt, pi, cos, sin, hypot
import numpy as np, cvxpy as cp
from scipy.interpolate import PchipInterpolator
S = "convex-opt"
lin = lambda a, b, n=120: [a + (b - a) * i / n for i in range(n + 1)]
d2 = lambda a, b: a[0] * b[0] + a[1] * b[1]
def ell(c, M, r, n=120):
    """points of {x : (x - c)' M (x - c) = r^2}"""
    L = np.linalg.inv(np.linalg.cholesky(np.array(M))).T; return [(c[0] + r * (L[0, 0] * cos(t) + L[0, 1] * sin(t)), c[1] + r * (L[1, 0] * cos(t) + L[1, 1] * sin(t))) for t in (2 * pi * i / n for i in range(n))]
def normline(a, x, n, L0, L1, col="ink", w=1.5, dash=False): k = hypot(*n); u = (-n[1] / k, n[0] / k); a.line([(x[0] - L0 * u[0], x[1] - L0 * u[1]), (x[0] + L1 * u[0], x[1] + L1 * u[1])], col, w, dash)


# ---------- lesson 1
f = lambda x: .2 * (x - 3.2) ** 2 + .07 * (x - 3.2) + .8 + .35 * (exp(-.9 * x)); xs = min(lin(0, 6, 6000), key=f); L = [(x, f(x)) for x in lin(.15, 6.1)]; top = 2.5; L = [p for p in L if p[1] <= top]
F = Fig("cvx-problems-1-epigraph", 440, 260, "The epigraph of a convex function with its lowest point marked", "The epigraph form looks for the lowest point of the shaded set.")
a = F.ax((20, 10, 400, 230), (0, 6.6), (0, 2.9), False); a.axes("x", "t"); a.poly([(L[0][0], top)] + L + [(L[-1][0], top)], "a", edge=False); a.line(L, "a", 2.6); a.dot((xs, f(xs))); a.line([(.4, f(xs)), (5.6, f(xs))], "mute", 1, True); a.math((xs, f(xs)), "(x^⋆, t^⋆)", "s"); a.math((xs, 1.75), "epi f_0", "c", size=17); assert abs(L[0][1] - top) < .1; F.save(S)

X = [(3.0, .9), (4.9, .55), (6.3, 1.4), (6.2, 3.2), (4.7, 4.1), (3.1, 3.2)]; c = (.6, .7); M = [[.55, .12], [.12, 1.0]]; f0 = lambda p: (np.subtract(p, c) @ M @ np.subtract(p, c))
def qpmin(P, c, M):
    """minimum of (x-c)'M(x-c) over the convex polygon P (edge by edge; c is outside P)"""
    best = []
    for p, q in zip(P, P[1:] + P[:1]): p, d = np.array(p), np.subtract(q, p); t = min(1, max(0, float(-(d @ M @ (p - c)) / (d @ M @ d)))); best.append(tuple(float(v) for v in p + t * d))
    return min(best, key=lambda p: (np.subtract(p, c) @ M @ np.subtract(p, c)))
def grad(p, c, M): g = 2 * np.array(M) @ np.subtract(p, c); return (float(g[0]), float(g[1]))
XX = smooth(X, n=14); x = min(XX, key=f0); g = grad(x, c, M); i = XX.index(x); t = np.subtract(XX[i + 1 - len(XX)], XX[i - 1]); assert abs(t @ g) / hypot(*t) / hypot(*g) < .06 and min(d2(g, (p[0] - x[0], p[1] - x[1])) for p in XX) > -.02
F = Fig("cvx-problems-1-optimality", 440, 320, "A convex set X with an optimal boundary point, level curves and the negative gradient", "At the optimal x, −∇f₀(x) points away from X and the solid line normal to it supports X.")
a = F.ax((10, 10, 420, 300), (-.2, 6.9), (-.5, 4.6)); a.clip(); r = sqrt(f0(x))
for k in (.36, 1, 1.32, 1.68): P = ell(c, M, r * k); a.line(P + P[:1], "mute", 1.1, True)
a.poly(XX, "a", w=2); a.clip(False); normline(a, x, g, 1.7, 2.3, "ink", 1.8); k = 1.15 / hypot(*g); a.arrow(x, (x[0] - k * g[0], x[1] - k * g[1]), "b", 2.2); a.right(x, (-g[0], -g[1]), (-g[1], g[0])); a.dot(x); a.math(x, "x", "e"); a.math((x[0] - k * g[0], x[1] - k * g[1]), "−∇f_0(x)", "s", "b", dx=6, dy=4); a.math((4.9, 2.4), "X", "c", size=18); F.save(S)

P = [(0, 2.9), (.7, 1.6), (1.6, .75), (2.4, 1.3), (3.0, 1.62), (3.6, 1.7), (4.8, 1.7), (5.4, 2.1), (6.1, 3.3)]; f = PchipInterpolator(*zip(*P)); f = (lambda g: lambda x: float(g(x)))(f); x = 4.2; v = [f(t) for t in lin(0, 6.1, 600)]; k = v.index(min(v)); assert all(p >= q for p, q in zip(v[:k], v[1:k + 1])) and all(p <= q + 1e-12 for p, q in zip(v[k:], v[k + 1:])) and f(x + .3) == f(x - .3) > min(v)
F = Fig("cvx-problems-1-flat", 440, 260, "A quasiconvex function with a flat stretch above its minimum", "f′(x) = 0 on the flat stretch, but the minimum is further to the left and lower.")
a = F.ax((20, 10, 400, 220), (0, 6.7), (0, 3.4), False); a.axes(); a.curve(f, 0.05, 6.1); a.line([(3.3, f(x)), (5.1, f(x))], "b", 1.4, True); a.line([(x, 0), (x, f(x))], "mute", 1, True); a.dot((x, f(x))); a.math((x, 0), "x", "s"); a.math((x, f(x)), "(x, f(x))", "n"); a.dot((1.6, f(1.6)), "a"); a.text((1.6, f(1.6)), "global minimum", "s", dx=8); a.math((5.95, f(5.95)), "f", "w", "a"); F.save(S)

# ---------- lesson 2
P = [(1.6, 1.3), (3.6, .5), (5.6, 1.1), (6.3, 2.8), (4.6, 4.1), (2.1, 3.4)]; c = (-.55, -1.0); xs = min(P, key=lambda p: d2(c, p)); assert len({round(d2(c, p), 6) for p in P}) == 6
F = Fig("cvx-problems-2-lp", 440, 330, "A polygon with dashed parallel level lines of a linear function", "Moving in the direction −c lowers cᵀx; the last dashed line that still meets 𝒫 meets it at the vertex x⋆.")
a = F.ax((10, 10, 420, 310), (.2, 7.8), (0, 5.6)); a.clip(); a.poly(P, "a", w=2); lo, hi = d2(c, xs), max(d2(c, p) for p in P)
for j in range(-1, 6): v = lo + j * (hi - lo) / 4.3; q = (c[0] * v / d2(c, c), c[1] * v / d2(c, c)); normline(a, q, c, 12, 12, "ink" if j == 0 else "mute", 1.5 if j == 0 else 1.1, True)
a.clip(False); q = (2.55, 1.75); a.arrow(q, (q[0] - 1.25 * c[0], q[1] - 1.25 * c[1]), "b", 2.2); a.math((q[0] - 1.25 * c[0], q[1] - 1.25 * c[1]), "−c", "e", "b"); a.dot(xs); a.math(xs, "x^⋆", "n", dx=6, dy=-3); a.math((4.85, 1.75), "𝒫", "c", size=18); F.save(S)

# ---------- lesson 3
P = [(1.0, .9), (3.0, .5), (4.3, 1.5), (3.9, 3.0), (2.0, 3.6), (.7, 2.4)]; c = (6.06, 2.9); M = np.array([[1.0, -.25], [-.25, 1.5]]); xs = qpmin(P, c, M); g = grad(xs, c, M); r = sqrt(np.subtract(xs, c) @ M @ np.subtract(xs, c)); assert all(hypot(xs[0] - p[0], xs[1] - p[1]) > .3 for p in P) and min(d2(g, (p[0] - xs[0], p[1] - xs[1])) for p in P) > -1e-9
F = Fig("cvx-problems-3-qp", 440, 330, "A polygon and elliptical contours centred outside it, touching at a point of an edge", "The smallest contour that meets 𝒫 touches it at x⋆, inside an edge. The cross is the unconstrained minimizer.")
a = F.ax((10, 10, 420, 310), (.2, 7.6), (.1, 5.6)); a.clip(); a.poly(P, "a", w=2)
for k in (.3, 1, 1.4, 1.85): Q = ell(c, M, r * k); a.line(Q + Q[:1], "ink" if k == 1 else "mute", 1.5 if k == 1 else 1.1, True)
a.clip(False); k = 1.25 / hypot(*g); a.arrow(xs, (xs[0] - k * g[0], xs[1] - k * g[1]), "b", 2.2); a.dot(xs); a.math(xs, "x^⋆", "w"); a.math((xs[0] - k * g[0], xs[1] - k * g[1]), "−∇f_0(x^⋆)", "s", "b", dx=-2, dy=10); s = .09; a.line([(c[0] - s, c[1] - s), (c[0] + s, c[1] + s)], "mute", 2); a.line([(c[0] - s, c[1] + s), (c[0] + s, c[1] - s)], "mute", 2); a.math((1.75, 2.1), "𝒫", "c", size=18); F.save(S)

# ---------- lesson 4: the beam of (4.46), solved as a GP with N = 4
N = 4; w, h = cp.Variable(N, pos=True), cp.Variable(N, pos=True); Fo, Em, sm, ym = 1.0, 1.0, 24.0, 40.0; v = y = 0
for i in range(N, 0, -1): m = Fo / (Em * w[i - 1] * h[i - 1] ** 3); v, y = 12 * (i - .5) * m + v, 6 * (i - 1 / 3) * m + v + y
pr = cp.Problem(cp.Minimize(w @ h), [w >= .3, w <= 3, h >= .3, h <= 3, h / w >= .5, h / w <= 2] + [6 * i * Fo / (w[i - 1] * h[i - 1] ** 2) <= sm for i in range(1, N + 1)] + [y <= ym]); pr.solve(gp=True); W, H = w.value, h.value
assert pr.status == "optimal" and all(W[i] < W[i + 1] and H[i] < H[i + 1] for i in range(N - 1))
F = Fig("cvx-problems-4-cantilever", 460, 250, "A beam of four boxes fixed to a wall at its left end with a force down at its right end", "Our own solution of (4.46) with N = 4 (F = E = 1, σmax = 24, ymax = 40, 1/2 ≤ hᵢ/wᵢ ≤ 2). Each box has unit length; its height is hᵢ, its depth wᵢ.")
a = F.ax((10, 10, 440, 230), (-.75, 5.2), (-1.6, 1.8)); ox = lambda s: (.42 * s, .3 * s); a.poly([(-.6, -1.55), (.6, -.7), (.6, 1.75), (-.6, .9)], "mute")
for i in range(N, 0, -1):
    x0 = N - i; hh, ww = H[i - 1], W[i - 1]; sh = lambda x, y, s: (x + .42 * s, y + .3 * s)     # s runs from -w/2 (front) to w/2 (back)
    fr = [sh(x0, -hh / 2, -ww / 2), sh(x0 + 1, -hh / 2, -ww / 2), sh(x0 + 1, hh / 2, -ww / 2), sh(x0, hh / 2, -ww / 2)]; tp = [fr[3], fr[2], sh(x0 + 1, hh / 2, ww / 2), sh(x0, hh / 2, ww / 2)]; sd = [fr[1], sh(x0 + 1, -hh / 2, ww / 2), tp[2], fr[2]]
    for Q in (tp, sd, fr): a._add(f'<path style="fill:var(--bg)" d="{a._d(Q, True)}"/>'); a.poly(Q, "a", w=1.4)
    a.math(((fr[0][0] + fr[1][0]) / 2, 0 - .3 * ww / 2), f"{i}", "c"); e = sh(x0 + 1, 0, 0)
a.arrow((e[0], e[1]), (e[0], -1.05), "b", 2.4); a.math((e[0], -1.05), "F", "e", "b"); F.save(S)

# ---------- lesson 6
O = [(1.2, 1.1), (2.6, 1.25), (4.0, 1.9), (4.7, 3.0), (4.0, 3.9), (2.6, 3.7), (1.65, 2.7), (1.3, 1.8), (1.2, 1.1)]; OO = smooth(O[:], closed=False, n=12); assert all(p[0] >= 1.2 - 1e-9 and p[1] >= 1.1 - 1e-9 for p in OO)
F = Fig("cvx-problems-6-optimal", 420, 300, "A set with a lower-left corner point and the quadrant above and to the right of it", "All of 𝒪 lies in the light quadrant f₀(x⋆) + K, so f₀(x⋆) is the minimum element.")
a = F.ax((10, 10, 400, 280), (.2, 6), (.3, 4.5)); a.poly([(1.2, 1.1), (6, 1.1), (6, 4.5), (1.2, 4.5)], "b", edge=False); a.line([(1.2, 4.5), (1.2, 1.1), (6, 1.1)], "b", 1.5); a.poly(OO, "a", w=2); a.dot(O[0]); a.math(O[0], "f_0(x^⋆)", "s", dx=4); a.math((3.1, 2.5), "𝒪", "c", size=18); a.math((5.1, 4.1), "f_0(x^⋆) + K", "c", "b"); F.save(S)

O = smooth([(1.0, 3.4), (1.25, 2.2), (2.2, 1.25), (3.6, .95), (5.0, 1.5), (5.3, 3.0), (4.3, 4.0), (2.3, 4.2)], n=16); mini = [p for p in O if not any(q != p and q[0] <= p[0] and q[1] <= p[1] for q in O)]; mini.sort(); po = min(mini, key=lambda p: p[0] + p[1]); assert not [q for q in O if q != po and q[0] <= po[0] and q[1] <= po[1]] and len(mini) > 20
F = Fig("cvx-problems-6-pareto", 420, 310, "A set with its lower-left boundary drawn heavy and a quadrant touching it at one point", "Heavy: the Pareto optimal values. The light quadrant f₀(xₚₒ) − K meets 𝒪 only at its corner.")
a = F.ax((10, 10, 400, 290), (0, 5.8), (0, 4.4)); a.poly([(0, 0), (po[0], 0), po, (0, po[1])], "b", edge=False); a.line([(0, po[1]), po, (po[0], 0)], "b", 1.5); a.poly(O, "a", w=1.4); a.line(mini, "a", 4); a.dot(po, r=4.2); a.math(po, "f_0(x_{po})", "e", dx=4, dy=-8); a.math((3.6, 3.1), "𝒪", "c", size=18); a.math((.75, .55), "f_0(x_{po}) − K", "c", "b", 13); F.save(S)

O = smooth([(.9, 3.6), (1.0, 2.7), (1.45, 2.05), (2.35, 1.95), (2.95, 1.45), (3.25, .85), (4.2, .65), (5.2, 1.3), (5.5, 2.8), (4.4, 4.0), (2.2, 4.3)], n=16); l1, l2 = (1.0, .75), (.55, 1.0); u1, u2 = (min(O, key=lambda p: d2(l, p)) for l in (l1, l2)); mini = [p for p in O if not any(q != p and q[0] <= p[0] and q[1] <= p[1] for q in O)]; u3 = min(mini, key=lambda p: abs(p[0] - 2.3))
for t in lin(.01, pi / 2 - .01, 300): assert min(cos(t) * (p[0] - u3[0]) + sin(t) * (p[1] - u3[1]) for p in O) < -.05
assert u1[0] < 2 and u2[0] > 3
F = Fig("cvx-problems-6-scalarize", 440, 340, "A nonconvex set with two supporting lines and a Pareto point in a dent", "Lines with normals λ₁ and λ₂ support 𝒪 at f₀(x₁) and f₀(x₂). No such line exists at f₀(x₃), in the dent.")
a = F.ax((10, 10, 420, 320), (-.35, 6), (-.45, 4.4)); a.poly(O, "a", w=2)
for u, l, n, L0, L1, at in ((u1, l1, "1", 1.5, .95, "ne"), (u2, l2, "2", 1.35, 1.7, "ne")):
    a.clip(); normline(a, u, l, L0, L1, "b", 1.6); a.clip(False); k = .7 / hypot(*l); a.arrow(u, (u[0] + k * l[0], u[1] + k * l[1]), "b", 2); a.math((u[0] + k * l[0], u[1] + k * l[1]), f"λ_{n}", "e", "b", dy=-4); a.dot(u); a.math(u, f"f_0(x_{n})", "w", dx=-2, dy=8)
a.dot(u3, "c"); a.math(u3, "f_0(x_3)", "n", "c", dx=6); a.math((3.9, 3.0), "𝒪", "c", size=18); F.save(S)

A = [np.array(m) for m in ([[2.6, .5], [.5, .35]], [[.5, -.35], [-.35, 1.7]], [[1.1, .75], [.75, 1.0]])]; Xs = []
for Wt in ([[1.0, .0], [.0, .25]], [[.22, -.1], [-.1, 1.0]]): X = cp.Variable((2, 2), symmetric=True); cp.Problem(cp.Minimize(cp.trace(np.array(Wt) @ X)), [X >> m for m in A]).solve(solver="CLARABEL"); Xs.append((X.value + X.value.T) / 2)
for X in Xs: assert all(np.linalg.eigvalsh(X - m)[0] > -1e-6 for m in A)
e = np.linalg.eigvalsh(Xs[0] - Xs[1]); assert e[0] < -.05 and e[1] > .05
F = Fig("cvx-problems-6-ellipses", 440, 330, "Three shaded ellipses with two different minimal ellipses around them", "Our own data: X₁ (solid) and X₂ (dashed) solve (4.64) for two weight matrices. Each encloses the three shaded ellipses; neither encloses the other.")
a = F.ax((10, 10, 420, 310), (-2.3, 2.3), (-1.75, 1.75)); [a.poly(ell((0, 0), np.linalg.inv(m), 1), "a", w=1.2) for m in A]; E1, E2 = (ell((0, 0), np.linalg.inv(X), 1) for X in Xs); a.line(E1 + E1[:1], "b", 2.2); a.line(E2 + E2[:1], "ink", 2, True); print("ellipses", E1[0], E2[0], Xs)
p = max(E1, key=lambda p: p[0] + p[1]); q = max(E2, key=lambda p: -p[0] + p[1]); a.math(p, "X_1", "ne", "b"); a.math(q, "X_2", "nw"); F.save(S)

rng = np.random.default_rng(3); A = rng.normal(size=(100, 10)); x0 = rng.normal(size=10); x0 *= 2.6 / np.linalg.norm(x0); b = A @ x0 + 1.4 * rng.normal(size=100) * 1.0; k = sqrt(13.2 / (b @ b)); b = b * k; A = A * .115
B, G = A.T @ A, A.T @ b; ev, V = np.linalg.eigh(B); z = V.T @ G; pt = lambda mu: ((lambda x: (float(((A @ (V @ x) - b) ** 2).sum()), float(x @ x)))(z / (ev + mu)))
xl = np.linalg.solve(B, G); end = (float(((A @ xl - b) ** 2).sum()), float(xl @ xl)); C = [end] + [pt(exp(t)) for t in lin(-6, 9, 110)] + [(float(b @ b), 0.0)]; up = [pt(-ev[-1] - exp(t)) for t in lin(9, -9, 130)]     # largest F1 for given norm
sl = [(q[1] - p[1]) / (q[0] - p[0]) for p, q in zip(C, C[1:]) if q[0] - p[0] > 1e-9]; assert all(s < 0 for s in sl) and all(s <= t + 1e-6 for s, t in zip(sl, sl[1:])); print("tradeoff ends", end, C[-1], up[-1])
# above ||xl||^2 the smallest F1 at a given norm comes from mu in (-smallest eigenvalue, 0)
lf = [pt(-ev[0] * (1 - exp(-t))) for t in lin(0, 9, 400)]; assert lf[-1][1] > 15 and all(p[1] <= q[1] + 1e-12 and p[0] <= q[0] + 1e-9 for p, q in zip(lf, lf[1:]))
F = Fig("cvx-problems-6-tradeoff", 440, 350, "The shaded set of achievable value pairs with the trade-off curve as its lower-left boundary", "Our own run with a random A of size 100 × 10. Shaded: achievable pairs, cut at 15. Heavy: the optimal trade-off curve.")
a = F.ax((45, 10, 380, 300), (0, 15.6), (0, 15.6), False); Q = cut(cut(lf[::-1] + C + up, (1, 0), 15), (0, 1), 15); a.poly(Q, "a", edge=False); a.line([p for p in lf if p[1] <= 15 and p[0] <= 15], "a", 1.2); a.line([p for p in up if max(p) <= 15], "a", 1.2); a.line(C, "a", 3.4)
a.axes("", "", [0, 5, 10, 15], [5, 10, 15]); a.dot(end); a.dot(C[-1]); a.math(end, "x = A^†b", "e", dx=2); a.math(C[-1], "x = 0", "ne", dx=-4, dy=-4); a.math((7.8, 0), "F_1(x) = ‖Ax − b‖_2^2", "s", "mute", dy=17); a.math((0, 15), "F_2(x) = ‖x‖_2^2", "ne", "mute", dx=6, dy=0); F.save(S)

# risk-return
pb = np.array([.12, .10, .07, .03]); sd = np.array([.2, .1, .05, 0]); R = np.eye(4); R[0, 1] = R[1, 0] = .3; R[0, 2] = R[2, 0] = -.4; Sg = R * np.outer(sd, sd); L = np.linalg.cholesky(Sg[:3, :3]).T
xv, sp = cp.Variable(4), cp.Parameter(nonneg=True); pr = cp.Problem(cp.Maximize(pb @ xv), [cp.sum(xv) == 1, xv >= 0, cp.norm(L @ xv[:3]) <= sp]); T = []
for s in lin(0, .2, 50): sp.value = max(s, 1e-7); pr.solve(solver="CLARABEL"); T.append((s * 100, float(pb @ xv.value) * 100, np.clip(xv.value, 0, 1)))
assert abs(T[0][1] - 3) < .01 and abs(T[-1][1] - 12) < .01 and all(T[i][1] * 2 >= T[i - 1][1] + T[i + 1][1] - 1e-3 for i in range(1, 50))
assert all((t[2] > 1e-3).all() for t in T if .5 < t[0] < 3.9) and all(t[2][3] < 1e-3 for t in T if t[0] > 4.3) and all(t[2][2] < 1e-3 for t in T if t[0] > 10.6)
F = Fig("cvx-problems-6-frontier", 800, 290, "Risk-return trade-off curve of the four assets, and the optimal allocations along it", "Computed from the data above. First: mean return against standard deviation, with the four assets as open dots. Second: the allocations along the curve.", (0, 400))
a = F.ax((45, 30, 335, 215), (0, 21), (0, 15), False); a.axes("", "", [(v, f"{v}%") for v in (0, 5, 10, 15, 20)], [(v, f"{v}%") for v in (5, 10, 15)]); a.line([(t[0], t[1]) for t in T], "a", 2.6); [a.dot((100 * s, 100 * p), "b", open=True) for s, p in zip(sd, pb)]
for i, at in ((0, "s"), (1, "s"), (2, "e"), (3, "e")): a.math((100 * sd[i], 100 * pb[i]), f"{i + 1}", at, "b")
F.title(212, 18, "mean return"); F.title(612, 18, "allocation"); a.text((10.5, 0), "standard deviation of return", "s", dy=17)
a = F.ax((445, 30, 335, 215), (0, 21), (0, 1.05), False); a.axes("", "", [(v, f"{v}%") for v in (0, 5, 10, 15, 20)], [.5, 1]); a.text((10.5, 0), "standard deviation of return", "s", dy=17)
for i, col, da in ((0, "a", False), (1, "b", True), (2, "g", False), (3, "ink", True)): a.line([(t[0], float(t[2][i])) for t in T], col, 2.2, da)
at = lambda s, i: float(min(T, key=lambda t: abs(t[0] - s))[2][i])
a.math((17.2, at(17.2, 0)), "x_1", "w", "a", dx=-4); a.math((10.4, at(10.4, 1)), "x_2", "n", "b"); a.math((4, at(4, 2)), "x_3", "n", "g"); a.math((1.0, at(1.0, 3)), "x_4", "e", dx=3); F.save(S)
