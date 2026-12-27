"""Figures for the lesson cvx-first-order-2 (subgradient methods).   python tools/figs/cvx_first_order_2.py"""
from cvx_first_order_lib import *
from scipy.optimize import linprog
from math import hypot
import cvxpy as cp
N = "cvx-first-order-2-"
A, b, fs, xs = pwl(); K = 3000; ks = np.arange(1, K + 1); nm = np.linalg.norm
run = lambda st: lg(best(submax(A, b, K, st)) - fs); INST = f"n = 20, m = 100, f* = {fs:.2f}"
def tag(a, k, v, t, at, col, dx=0, dy=0): a.math((k, v[k - 1]), t, at, col, 12.5, dx, dy)


C = {g: run(lambda k, f, fb, d: g / nm(d)) for g in (.05, .01, .005)}; assert C[.05][99] < C[.01][99] < C[.005][99] and C[.05][-1] > C[.01][-1] > C[.005][-1]
F = Fig(N + "const", 460, 290, "Suboptimality on a log scale for three constant step lengths", f"Our own run ({INST}). Large γ is fastest at first and has the highest floor." + SRC)
a = semilog(F, (52, 24, 390, 220), (0, 3000), (-2.4, .3), "k", FB, KT)
for g, col, d in ((.05, "a", 0), (.01, "b", 0), (.005, "c", 1)): series(a, ks, C[g], col, 2, d)
tag(a, 2300, C[.05], "γ = 0.05", "n", "a"); tag(a, 1500, C[.01], "γ = 0.01", "sw", "b", 6, 2); tag(a, 800, C[.005], "γ = 0.005", "ne", "c", 4); F.save(S)

D = {l: run(st) for l, st in (("0.1/√k", lambda k, *_: .1 / k ** .5), ("1/√k", lambda k, *_: 1 / k ** .5), ("1/k", lambda k, *_: 1 / k), ("10/k", lambda k, *_: 10 / k))}; assert max(D, key=lambda l: D[l][-1]) == "1/√k"
F = Fig(N + "dimin", 460, 290, "Suboptimality on a log scale for four diminishing step size rules", f"Our own run, same instance ({INST}). The rule 1/√k is still near 10⁻¹ at the end." + SRC)
a = semilog(F, (52, 24, 390, 220), (0, 3000), (-2.4, .3), "k", FB, KT)
for (l, v), col, d in zip(D.items(), "abcg", (0, 0, 1, 1)): series(a, ks, v, col, 2, d)
tag(a, 2100, D["1/√k"], "1/√k", "n", "b"); tag(a, 1400, D["10/k"], "10/k", "n", "g", 12); tag(a, 900, D["0.1/√k"], "0.1/√k", "ne", "a", -2, 2); tag(a, 1500, D["1/k"], "1/k", "sw", "c", 0, 2); F.save(S)

pol = run(lambda k, f, fb, d: (f - fs) / (d @ d)); est = run(lambda k, f, fb, d: (f - fb + 10 / (10 + k)) / (d @ d)); assert pol[-1] < min(D["0.1/√k"][-1], D["1/k"][-1])
F = Fig(N + "polyak", 460, 290, "Polyak's step against two diminishing rules", f"Our own run ({INST}). Polyak's step uses the true f*." + SRC)
a = semilog(F, (52, 24, 390, 220), (0, 3000), (-2.6, .3), "k", FB, KT); series(a, ks, D["0.1/√k"], "a", 1.8, True); series(a, ks, D["1/k"], "c", 1.8); series(a, ks, pol, "ink", 2.4)
tag(a, 1000, D["0.1/√k"], "0.1/√k", "ne", "a", 0, 2); tag(a, 1500, D["1/k"], "1/k", "s", "c", 0, -2); tag(a, 700, pol, "Polyak", "sw", "ink", 0, 2); F.save(S)

F = Fig(N + "polyest", 460, 290, "Polyak's step with the true and with the estimated optimal value", f"Our own run ({INST}). Dashed: f* is replaced by the best value so far minus γₖ, γₖ = 10/(10 + k).")
a = semilog(F, (52, 24, 390, 220), (0, 3000), (-2.6, .3), "k", FB, KT); series(a, ks, pol, "ink", 2.2); series(a, ks, est, "b", 2, True); tag(a, 380, pol, "true f*", "ne", "ink", 6, 0); tag(a, 1000, est, "estimated f*", "ne", "b", 0, 0); F.save(S)

# alternating projections between two convex polygons whose long edges cross at x*
star, tn = (0., 1.0), np.tan(.36); C1 = [(-1.55 * tn, 2.55), (1.75 * tn, -.75), (-1.2, -1.0), (-2.6, .2), (-2.3, 2.0)]; D1 = [(-p[0], p[1]) for p in C1]
def onto(p, sg): u = np.array([-sg * tn, 1.]) / hypot(tn, 1); s = u @ (np.array(p) - star); return tuple(np.array(star) + s * u)     # sg = 1: the long edge of C, -1: of D
Z = [(-1.3 * tn, 2.3)]
for i in range(60): Z.append(onto(Z[-1], -1 if i % 2 == 0 else 1))
ds = [hypot(p[0], p[1] - 1.0) for p in Z]; assert ds[-1] < 1e-3 and all(np.diff(ds) < 0) and all((p[0] <= 1e-9) == (i % 2 == 0) for i, p in enumerate(Z[:12]))
F = Fig(N + "altproj", 440, 330, "Two overlapping convex sets and a zigzag path of projections into their intersection", "Each step is the perpendicular projection onto the other set. The iterates tend to x*, a point of C ∩ D.")
a = F.ax((10, 10, 420, 310), (-2.75, 2.75), (-1.15, 2.9)); a.poly(C1, "a"); a.poly(D1, "b"); a.line(Z[:26], "ink", 1.6); [a.dot(p, "ink", 3) for p in Z[:7]]; a.dot(star, "c", 4.4)
for p, t, w in zip(Z, ("x_1", "y_1", "x_2", "y_2"), "wewe"): a.math(p, t, w)
a.math(star, "x*", "s", "c", dy=6); a.math((-1.6, .4), "C", "c", "a", 17); a.math((1.6, .4), "D", "c", "b", 17); F.save(S)

# linear inequalities
rg = np.random.default_rng(1); G = rg.normal(size=(1000, 100)); h = G @ rg.normal(size=100) + np.abs(rg.normal(size=1000)); V = {}
for e in (0, .01, .1):
    x = np.zeros(100); o = []
    for k in range(1500):
        v = G @ x - h; j = v.argmax(); o.append(v[j])
        if v[j] <= 0: break
        x = x - (v[j] + e) / (G[j] @ G[j]) * G[j]
    V[e] = o
assert len(V[0]) == 1500 and V[0][-1] > 0 and max(len(V[.01]), len(V[.1])) < 700 and V[.01][-1] <= 0 and V[.1][-1] <= 0
F = Fig(N + "ineq", 460, 300, "Maximum constraint violation against iteration for three margins", f"Our own run (n = 100, m = 1000). Open circles: a feasible point is found, after {len(V[.1])} steps for ε = 0.1 and {len(V[.01])} for ε = 0.01." + SRC)
a = semilog(F, (52, 24, 390, 230), (0, 1500), (-5, 2.3), "k", "max_i(a_i^Tx^{(k)} − b_i)", [0, 500, (1000, "1000"), (1500, "1500")])
for (e, o), col, w in zip(V.items(), ("ink", "a", "c"), (0, 0, 0)):
    q = lg([t for t in o if t > 0]); a.clip(); series(a, range(1, len(q) + 1), q, col, 1.6)
    if e: a.line([(len(q), q[-1]), (len(q) + 1, -5)], col, 1, True)
    a.clip(False); a.dot((len(o), -5), col, 4, open=True) if e else None
a.math((1050, lg(V[0])[1050]), "ε = 0", "ne", "ink"); a.math((len(V[.01]), -4.4), "ε = 0.01", "e", "a"); a.math((len(V[.1]), -4.4), "ε = 0.1", "w", "c"); F.save(S)

# PSD completion
T, M = completion(50); X = np.where(M, T, 0.); o = []
for k in range(100): Y = psd(X) if k % 2 == 0 else np.where(M, T, X); o.append(nm(Y - X)); X = Y
assert np.all(np.diff(o) < 0); sl = np.polyfit(range(50, 100), lg(o)[50:], 1); assert np.abs(np.polyval(sl, range(50, 100)) - lg(o)[50:]).max() < .15
F = Fig(N + "psd", 700, 300, "Pattern of the fixed entries of a 50 by 50 matrix and the change per projection on a log scale", f"Our own run. First: the fixed entries (dark; {100 * M.mean():.0f}% of the 50 × 50 positions). Second: the change per projection, close to a straight line, so convergence is linear.", (0, 280))
a = F.ax((20, 24, 240, 240), (0, 50), (0, 50)); a.line([(0, 0), (50, 0), (50, 50), (0, 50), (0, 0)], "mute", 1); q = 240 / 50; pth = ""
for i in range(50):
    j = 0
    while j < 50:
        if M[i, j]:
            e = j
            while e < 50 and M[i, e]: e += 1
            pth += f"M{r1(20 + q * j)} {r1(24 + q * i)}h{r1(q * (e - j))}v{r1(q - .4)}h{r1(-q * (e - j))}z"; j = e
        else: j += 1
a._add(f'<path class="d-a" style="fill:var(--accent)" d="{pth}"/>')
a = semilog(F, (340, 24, 340, 230), (0, 100), (-5, 2.3), "k", "‖X^{(k+1)} − X^{(k)}‖_F", [0, 50, 100]); series(a, range(1, 101), lg(o), "a", 2.2); F.save(S)

# least l1 norm
rg = np.random.default_rng(1); G = rg.normal(size=(50, 1000)); h = rg.normal(size=50); q = linprog(np.ones(2000), A_eq=np.c_[G, -G], b_eq=h, method="highs"); f1 = q.fun; W = np.linalg.solve(G @ G.T, G); x = W.T @ h; o = []; fb = np.inf
for k in ks: f = np.abs(x).sum(); fb = min(fb, f); o.append(fb - f1); g = np.sign(x); x = x - (f - fb + 100 / k) / (g @ g) * (g - G.T @ (W @ g))
assert nm(G @ x - h) < 1e-8
F = Fig(N + "l1", 460, 290, "Suboptimality of the projected subgradient method for the least l1 norm problem", f"Our own run (n = 1000, m = 50, f* = {f1:.2f}; Polyak step with estimated f*, γₖ = 100/k)." + SRC)
a = semilog(F, (52, 24, 390, 220), (0, 3000), (-1.6, .7), "k", FB, KT); series(a, ks, lg(o), "a", 2.2); F.save(S)

# dual of the box QP
rg = np.random.default_rng(1); n = 50; B = rg.normal(size=(n, n)); P = B @ B.T / n + .1 * np.eye(n); c0 = .3 * rg.normal(size=n); y = cp.Variable(n); pb = cp.Problem(cp.Minimize(.5 * cp.quad_form(y, cp.psd_wrap(P)) - c0 @ y), [cp.abs(y) <= 1]); pb.solve(); l = np.ones(n); lo, up = [], []
for k in range(40): x = np.linalg.solve(P + 2 * np.diag(l), c0); lo.append(-.5 * c0 @ x - l.sum()); z = np.clip(x, -1, 1); up.append(.5 * z @ P @ z - c0 @ z); l = np.maximum(l + .1 * (x * x - 1), 0)
assert all(u >= pb.value - 1e-5 >= v - 2e-5 for u, v in zip(up, lo)); print("box QP", pb.value, lo[0], up[0], up[-1] - lo[-1])
F = Fig(N + "dual", 460, 290, "Upper and lower bounds on the optimal value over 40 iterations", f"Our own run (n = 50, α = 0.1, f* = {mi(pb.value)}). The upper bound is f₀ at the clipped point. The two bounds close in on f* from both sides." + SRC)
a = plot(F, (52, 24, 390, 220), (0, 40), (-55, 3), "k", "bounds", [0, 10, 20, 30, 40], [0, -10, -20, -30, -40, -50]); a.line([(0, pb.value), (40, pb.value)], "mute", 1, True); K1 = range(1, 41); series(a, K1, up, "c", 2.2); series(a, K1, lo, "a", 2.2); a.math((4, up[3]), "upper bound", "n", "c", 12.5, dx=30); a.math((6, lo[5]), "lower bound g(λ^{(k)})", "e", "a", 12.5, dy=6); a.math((36, pb.value), "f*", "s", "mute"); F.save(S)

# inequality form LP: objective / constraint steps, and the primal-dual method
rg = np.random.default_rng(6); G = rg.normal(size=(200, 20)); h = np.ones(200); c1 = rg.normal(size=20); q = linprog(c1, A_ub=G, b_ub=h, bounds=[(None, None)] * 20, method="highs"); fl = q.fun; x = np.zeros(20); fb = np.inf; o = []; feas = 0
for k in range(1, 2501):
    v = G @ x - h; j = v.argmax()
    if v[j] <= 0: fb = min(fb, c1 @ x); x = x - c1 / k; feas += 1
    else: x = x - (v[j] + 1e-3) / (G[j] @ G[j]) * G[j]
    o.append(fb - fl)
print("LP", fl, feas, o[-1]); K2 = range(1, 2501); KT2 = [0, 500, (1000, "1000"), (1500, "1500"), (2000, "2000"), (2500, "2500")]
F = Fig(N + "lp", 460, 290, "Best feasible suboptimality for an LP, falling in steps", f"Our own run (n = 20, m = 200, f* = {mi(fl)}). Only {feas} of the 2500 iterates are feasible; the curve can drop only at those." + SRC)
a = semilog(F, (52, 24, 390, 220), (0, 2500), (-2, .8), "k", FB, KT2)
st = [(1, float(lg(o[0])))]
for k in range(1, 2500):
    if lg(o[k]) < st[-1][1] - .008: st += [(k + 1, st[-1][1]), (k + 1, float(lg(o[k])))]
a.line(st + [(2500, st[-1][1])], "a", 2); F.save(S)

x = np.zeros(20); l = np.zeros(200); gap, vio = [], []; rho = 1.
for k in K2:
    v = G @ x - h; gap.append(abs(c1 @ x - fl)); vio.append(max(v.max(), 1e-9)); t = c1 + G.T @ ((v > 0) * (l + rho * np.maximum(v, 0))); u = np.maximum(v, 0); s = 1 / k / (t @ t + u @ u) ** .5; x = x - s * t; l = l + s * u
print("PD", gap[0], gap[-1], np.median(vio[-300:]), max(vio))
F = Fig(N + "pd", 460, 300, "Suboptimality and maximum violation of the primal-dual subgradient method", "Our own run on the same LP (ρ = 1, start at 0). Both errors are near 10⁻² after 2500 steps. In a longer run the suboptimality falls only very slowly from there, and the violation is still above 10⁻² after 40000 steps." + SRC)
a = semilog(F, (52, 24, 390, 230), (0, 2500), (-4, 1.2), "k", "error", KT2); a.clip(); series(a, K2[1:], lg(vio[1:]), "c", 1.4, True, cap=110); series(a, K2, lg(gap), "a", 2.2); a.clip(False); a.math((1500, -1.25), "|f(x^{(k)}) − p*|", "c", "a"); a.math((1500, -2.6), "max violation", "c", "c"); F.save(S)

def acc(mode, A, b, fs):
    x = np.zeros(20); s = None; o = []
    for k in range(2000):
        v = A @ x + b; j = v.argmax(); o.append(v[j]); g = A[j]; s = g if s is None or mode == "p" else .75 * g + .25 * s if mode == "f" else g + max(0, -1.5 * (s @ g) / (s @ s)) * s; x = x - (v[j] - fs) / (s @ s) * s
    return lg(best(o) - fs)
RUN = {}      # ten other instances, seeds 0..9; drawn: among those with the final order Polyak > filtered > CFM, the seed whose ratio CFM / Polyak is closest to the median of the ten
for sd in range(10): Ai, bi, fi, _ = pwl(sd); RUN[sd] = [acc(m_, Ai, bi, fi) for m_ in "pfc"]
FIN = {sd: [10 ** v[-1] for v in r] for sd, r in RUN.items()}; nf, nc = sum(r[1] < r[0] for r in FIN.values()), sum(r[2] < r[0] for r in FIN.values()); med = np.median([r[2] / r[0] for r in FIN.values()]); sd = min([s for s, r in FIN.items() if r[0] > r[1] > r[2]], key=lambda s: abs(FIN[s][2] / FIN[s][0] - med)); f5 = pwl(sd)[2]; p, f, c = RUN[sd]; print("seed", sd, f5, nf, nc, FIN); assert p[-1] > f[-1] > c[-1]
print("acc", 10 ** p[[99, 199, 299, 499, 999, 1999]], 10 ** f[[99, 199, 299, 499, 999, 1999]], 10 ** c[[99, 199, 299, 499, 999, 1999]])
F = Fig(N + "accel", 460, 290, "Polyak's step, the filtered method and CFM", f"Our own run on another random instance than in the figures above (n = 20, m = 100, f* = {f5:.2f}), a typical one of ten that we tried. After 2000 iterations CFM was ahead of plain Polyak in {nc} of the ten and the filtered method in {nf}." + SRC)
a = semilog(F, (52, 24, 390, 220), (0, 2000), (-2.6, .3), "k", FB, [0, 500, (1000, "1000"), (1500, "1500"), (2000, "2000")]); tag(a, 1750, f, "filtered, β = 0.25", "s", "a", 0, 8); tag(a, 380, c, "CFM", "sw", "c", 0, 4); tag(a, 1200, p, "Polyak", "ne", "ink"); series(a, range(1, 2001), p, "ink", 1.8); series(a, range(1, 2001), f, "a", 2, True); series(a, range(1, 2001), c, "c", 2.2); F.save(S)
