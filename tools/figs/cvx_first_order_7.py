"""Figures for the lesson cvx-first-order-7 (ADMM).   python tools/figs/cvx_first_order_7.py"""
from cvx_first_order_lib import *
import cvxpy as cp
N = "cvx-first-order-7-"; nm = np.linalg.norm

# ---------- general consensus as a bipartite graph
GM = {1: (1, 2, 3, 4), 2: (1, 3), 3: (2, 3, 4)}; F = Fig(N + "bipartite", 440, 360, "Three objective terms with their local components, joined by lines to four global components", "Each line is one scalar constraint: a local component on one side equals the global component on the other.")
a = F.ax((10, 10, 420, 340), (0, 10), (0, 8.1)); top = {1: 7.6, 2: 4.4, 3: 2.6}; zy = {g: 7.4 - 1.95 * (g - 1) - .3 for g in GM[1]}
for i, gs in GM.items():
    hgt = .62 * len(gs); a.poly([(1.1, top[i] - hgt), (2.7, top[i] - hgt), (2.7, top[i]), (1.1, top[i])], "a"); a.math((1.8, top[i] - hgt / 2), f"f_{i}", "c", "ink", 17); a.math((1.1, top[i] - hgt / 2), f"x_{i}", "w", "a")
    for j, g in enumerate(gs): p = (2.7, top[i] - .62 * (j + .5)); a.line([p, (8.0, zy[g])], ("a", "b", "g")[i - 1], 1.6, i == 2); a.dot(p, "ink", 3.4)
for g, y in zy.items(): a.dot((8.0, y), "c", 5); a.math((8.0, y), f"z_{g}", "e", "c", 16, dx=4)
assert sum(map(len, GM.values())) == 9; F.save(S)

# ---------- consensus SVM with one-sided groups
rg = np.random.default_rng(3); P1 = rg.normal(size=(200, 2)) @ np.diag([1.0, 1.4]) + [-2.6, 0]; P2 = rg.normal(size=(200, 2)) @ np.diag([1.0, 1.4]) + [2.6, 0]; lam, rho = 1., .1
B = [np.c_[P, np.ones(200)][i::10] * s for P, s in ((P1, 1), (P2, -1)) for i in range(10)]          # rows b_i (a_i, 1); the first class has b = +1
X = np.zeros((20, 3)); z = np.zeros(3); U = np.zeros((20, 3)); w, v = cp.Variable(3), cp.Parameter(3); PR = [cp.Problem(cp.Minimize(cp.sum(cp.pos(1 - b @ w)) + rho / 2 * cp.sum_squares(w - v))) for b in B]; snap = {}
y = cp.Variable(3); ref = cp.Problem(cp.Minimize(sum(cp.sum(cp.pos(1 - b @ y)) for b in B) + lam / 2 * cp.sum_squares(y[:2]))); ref.solve(solver="CLARABEL")
for k in range(1, 41):
    for i, q in enumerate(PR): v.value = z - U[i]; q.solve(solver="CLARABEL"); X[i] = w.value
    m = (X + U).mean(0); z = m * np.array([20 * rho / (20 * rho + lam)] * 2 + [1]); U = U + X - z
    if k in (1, 5, 40): snap[k] = (X.copy(), z.copy())
cosw = lambda p, q: p[:2] @ q[:2] / nm(p[:2]) / nm(q[:2]); print("svm", [(k, z / nm(z[:2]), min(cosw(x, z) for x in xs)) for k, (xs, z) in snap.items()], "opt", y.value / nm(y.value[:2])); assert cosw(snap[40][1], y.value) > .999
F = Fig(N + "svm", 960, 330, "Two classes of points with 20 local separating lines and the consensus line at iterations 1, 5 and 40", "Our own run (n = 2, N = 400, 20 one-sided groups; every second point is drawn). Dashed: the local classifiers. Heavy line: the consensus classifier.", (0, 320, 640))
for c, (k, (xs, zz)) in enumerate(snap.items()):
    F.title(160 + 320 * c, 18, f"iteration {k}"); a = F.ax((10 + 320 * c, 28, 300, 290), (-5.6, 5.6), (-5.2, 5.2)); d = "".join("M%s %sh5m-2.5 -2.5v5" % (r1(p[0] - 2.5), r1(p[1])) for p in map(a.px, P2[::2])); [a.dot(p, "a", 2, True) for p in P1[::2]]; a._add(f'<path class="s-g" stroke-width="1.2" d="{d}"/>')
    def ln(q, *st):
        n2 = nm(q[:2])
        if n2 > 1e-9: p0 = -q[2] / n2 ** 2 * q[:2]; e = np.array([-q[1], q[0]]) / n2; a.line([tuple(p0 - 20 * e), tuple(p0 + 20 * e)], *st)
    a.clip(); [ln(x, "c", 1, True) for x in xs]; ln(zz, "ink", 3); a.clip(False); a.line([(-5.6, -5.2), (5.6, -5.2), (5.6, 5.2), (-5.6, 5.2), (-5.6, -5.2)], "mute", .8)
F.save(S)

# ---------- energy exchange between ten devices
T = 24; h = np.arange(1, T + 1); x = cp.Variable(T); pp = cp.Parameter(T); r = .5; bump = lambda c, w: np.exp(-((h - c) / w) ** 2); DV = []      # x > 0: takes power from the exchange
for al, be, mx, rp in ((.02, 1., 12, 1.5), (.05, .6, 6, 6), (.4, .2, 3, 3)): DV.append((al * cp.sum_squares(x) - be * cp.sum(x), [x <= 0, x >= -mx, cp.abs(cp.diff(x)) <= rp]))
L1, L2 = 4 + 2 * bump(8, 2.5) + 5 * bump(19, 3), 2.5 + 2.5 * bump(13, 4)
DV += [(0, [x == L1]), (0, [x == L2]), (0, [cp.sum(x[8:20]) >= 12, x >= 0, x <= 2.5, x[:8] == 0, x[20:] == 0])]
DV.append((3 * cp.sum(cp.pos(np.linspace(0, 10, 9)[1:] - cp.cumsum(x[16:]))), [x >= 0, x <= 2.5, x[:16] == 0])); DV.append((0, [cp.abs(x) <= 2, 3 + cp.cumsum(x) >= 0, 3 + cp.cumsum(x) <= 8]))
Ta = 26 + 6 * np.sin((h - 9) / 24 * 2 * np.pi); th = cp.Variable(T + 1); DV.append((0, [x >= 0, x <= 3, th[0] == 23, th[1:] == th[:-1] + .15 * (Ta - th[:-1]) - .6 * x, th <= 24.5, th >= 20])); pe = 1.1 + .7 * bump(18, 3); DV.append((-cp.sum(cp.multiply(pe, x)) + .25 * cp.norm1(x), [cp.abs(x) <= 3]))      # the tie: buys at price pe + .25, sells at pe - .25
QP = [cp.Problem(cp.Minimize(f + r / 2 * cp.sum_squares(x - pp)), c) for f, c in DV]
def exchange(K):
    """exchange ADMM; {k: (all profiles, average imbalance)}"""
    X = np.zeros((10, T)); u = np.zeros(T); out = {}
    for k in range(1, K + 1):
        xb = X.mean(0)
        for i, q in enumerate(QP): pp.value = X[i] - xb - u; q.solve(solver="CLARABEL"); assert q.status == "optimal", (i, q.status); X[i] = x.value
        u = u + X.mean(0); out[k] = (X.copy(), X.mean(0))
    return out
out = exchange(150); Xo = out[150][0]; print("DEM", {k: (nm(out[k][1]), abs(out[k][0][:3] - Xo[:3]).max()) for k in (1, 5, 10, 20, 50, 100, 150)}); assert nm(out[50][1]) < .01 < .1 < nm(out[10][1])
assert abs(out[1][0][:3]).max() < 1e-4
F = Fig(N + "energy", 960, 440, "Generator profiles against the optimum and the energy imbalance at iterations 1, 10 and 50", "Our own instance with the ten devices listed above. In each panel, first: the power of the three generators at iteration k (dashed) and at the optimum (solid; ADMM after 150 iterations). At k = 1 the three dashed curves coincide at 0. Second: the average imbalance x̄ᵏ in each of the 24 periods.", (0, 320, 640))
for c, k in enumerate((1, 10, 50)):
    X, xb = out[k]; x0 = 320 * c; F.title(x0 + 165, 18, f"k = {k}"); a = plot(F, (x0 + 40, 40, 265, 180), (1, 24.5), (0, 13), "period", "generator power", [1, 6, 12, 18, 24], [0, 4, 8, 12])
    for i, col in enumerate("abg"): series(a, h, -Xo[i], col, 1.4); series(a, h, -X[i], col, 2.2, True)
    a = plot(F, (x0 + 40, 285, 265, 110), (1, 24.5), (-2.2, 2.2), "period", "imbalance", [1, 6, 12, 18, 24], [-2, 0, 2]); a.line([(1, 0), (24, 0)], "mute", .8); assert abs(xb).max() < 2.2; a.line(list(zip(h, xb)), "c", 2.2)
F.save(S)

# ---------- PSD completion: alternating projections against Douglas-Rachford
TT, M = completion(35); Z = np.zeros((50, 50)); W = np.zeros((50, 50)); dr, ap = [], []
for k in range(100):
    p = psd(Z); q = np.where(M, TT, 2 * p - Z); Z = Z + q - p; dr.append(nm(q - p)); p = psd(W); q = np.where(M, TT, p); W = q; ap.append(nm(q - p))
kd = next(i + 1 for i, v in enumerate(dr) if v < 1e-9); print("completion DR exact at", kd, "AP at 100", ap[-1]); assert kd < 25 and 1e-5 < ap[-1] < 1e-3
F = Fig(N + "psd", 460, 310, "Gap between the two sets for alternating projections and for Douglas-Rachford", f"Our own run (50 × 50, half of the entries missing, start 0). At iteration {kd} the Douglas–Rachford gap falls to rounding error (below 10⁻¹²).")
a = semilog(F, (52, 24, 390, 240), (0, 100), (-5, 3.3), "k", "‖X^{k+1} − X^{k+1/2}‖_F", [0, 20, 40, 60, 80, 100]); a.clip(); series(a, range(1, 101), lg(ap), "a", 2.2); a.line([(i + 1, float(lg(v))) for i, v in enumerate(dr[:kd])], "c", 2.2); a.clip(False); a.math((50, float(lg(ap[49]))), "alternating projections", "ne", "a"); a.math((kd, -3.6), "Douglas–Rachford", "e", "c"); F.save(S)

# ---------- distributed QP by Douglas-Rachford consensus
rg = np.random.default_rng(1); n, NB = 100, 10; As = rg.normal(size=(NB, 20, n)); xt = rg.normal(size=n); bs = As @ xt + 3 * rg.normal(size=(NB, 20)); Fs = rg.normal(size=(NB, 10, n)); gs = np.zeros((NB, 10)) + 1.; lamd = .01
v, zp = cp.Variable(n), cp.Parameter(n); fq = lambda x: .5 * ((As @ x - bs) ** 2).sum(); full = cp.Problem(cp.Minimize(sum(.5 * cp.sum_squares(As[i] @ v - bs[i]) for i in range(NB))), [Fs[i] @ v <= gs[i] for i in range(NB)]); full.solve(solver="CLARABEL"); fo = full.value
SUB = [cp.Problem(cp.Minimize(.5 * cp.sum_squares(As[i] @ v - bs[i]) + cp.sum_squares(v - zp) / 2 / lamd), [Fs[i] @ v <= gs[i]]) for i in range(NB)]; Z = np.zeros((NB, n)); xo = np.zeros(n); rs, fv = [], []
for k in range(50):
    X = []
    for i, q in enumerate(SUB): zp.value = Z[i]; q.solve(solver="CLARABEL"); X.append(v.value)
    X = np.array(X); xn = X.mean(0); Z = Z + (xn - X) + (xn - xo); xo = xn; rs.append(np.maximum(Fs @ xn - gs, 0).sum()); fv.append(fq(xn))
print("dqp", fo, fq(np.zeros(n)), np.round(rs, 3)[[0, 4, 9, 19, 34, 49]], np.round(fv, 1)[[0, 4, 9, 14, 19, 34, 49]])
assert (Fs @ np.zeros(n) <= gs).all() and min(fv) < fo and all(r_ > 0 for r_, v_ in zip(rs, fv) if v_ < fo - 1e-3) and rs[0] < max(rs)
F = Fig(N + "dqp", 860, 300, "Constraint residual and objective of the averaged point over 50 iterations", f"Our own run (n = 100, N = 10 blocks of 20 rows and 10 inequalities, λ = 0.01, optimal value {fo:.0f}). First: the residual 𝟏ᵀ(Fx̄ᵏ − g)₊. Second: f(x̄ᵏ), dashed at the optimum. The start x = 0 is feasible, so the residual first rises; f(x̄ᵏ) dips below the optimum while x̄ᵏ is infeasible." + SRC, (0, 430))
a = semilog(F, (52, 24, 340, 230), (0, 50), (-1.3, 2.4), "k", "constraint residual", [0, 10, 20, 30, 40, 50]); a.clip(); series(a, range(1, 51), lg(rs), "a", 2.2); a.clip(False)
a = plot(F, (490, 24, 340, 230), (0, 50), (0, 1.08 * max(fv)), "k", "objective", [0, 10, 20, 30, 40, 50], [(t_, str(t_)) for t_ in range(0, int(max(fv)) + 1, 1000 if max(fv) > 2500 else 500)]); a.line([(0, fo), (50, fo)], "mute", 1.2, True); series(a, range(1, 51), fv, "a", 2.2); F.save(S)
