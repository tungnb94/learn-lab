"""Figures for the lesson cvx-first-order-5 (decomposition).   python tools/figs/cvx_first_order_5.py"""
from cvx_first_order_lib import *
from scipy.optimize import linprog, minimize_scalar
import cvxpy as cp
N = "cvx-first-order-5-"; nm = np.linalg.norm; free = lambda k: [(None, None)] * k

# ---------- two piecewise-linear functions with one shared scalar (seed 7 of 0..149: closest to p* = 1.71, y* = 0.14)
rg = np.random.default_rng(7); A, b = rg.normal(size=(2, 100, 21))[::-1], rg.normal(size=(2, 100))[::-1]; one = np.ones((100, 1))
def phi(i, y): q = linprog(np.r_[np.zeros(20), 1], A_ub=np.c_[A[i, :, :20], -one], b_ub=-b[i] - A[i, :, 20] * y, bounds=free(21), method="highs"); return q.fun, -q.ineqlin.marginals @ A[i, :, 20]
def gd(i, nu):
    """min over (x, y) of f_i(x, y) + nu*y; None if unbounded"""
    q = linprog(np.r_[np.zeros(20), nu, 1], A_ub=np.c_[A[i], -one], b_ub=-b[i], bounds=free(22), method="highs"); return (q.fun, q.x[:20], q.x[20]) if q.status == 0 else None
f = lambda i, x, y: (A[i, :, :20] @ x + A[i, :, 20] * y + b[i]).max()
M = np.block([[A[0, :, :20], np.zeros((100, 20)), A[0, :, 20:], -one, 0 * one], [np.zeros((100, 20)), A[1, :, :20], A[1, :, 20:], 0 * one, -one]]); q = linprog(np.r_[np.zeros(41), 1, 1], A_ub=M, b_ub=-b.ravel(), bounds=free(43), method="highs"); ps, ys = q.fun, q.x[40]
Y = np.linspace(-1, 1, 81); p1, p2 = (np.array([phi(i, y)[0] for y in Y]) for i in (0, 1)); print("p*", ps, "y*", ys, "min of phi_i at", Y[p1.argmin()], Y[p2.argmin()]); assert np.all(np.diff(p1 + p2, 2) > -1e-7) and (p1 + p2).min() >= ps - 1e-9
F = Fig(N + "phi", 460, 300, "The two subproblem values and their sum as functions of the shared variable y", f"Our own instance (p* = {ps:.2f}, y* = {ys:.2f}). φ₁ and φ₂ have their minima at different places, and the sum somewhere between them." + SRC)
a = plot(F, (46, 24, 400, 230), (-1, 1), (.5, 1.04 * (p1 + p2).max()), "y", "optimal value", [-1, -.5, 0, .5, 1], [1, 2, 3]); a.line([(ys, .5), (ys, ps)], "mute", 1, True); a.line(list(zip(Y, p1)), "a", 2); a.line(list(zip(Y, p2)), "b", 2, True); a.line(list(zip(Y, p1 + p2)), "ink", 2.4); a.dot((ys, ps), "c", 4.2)
a.math((.8, p1[72]), "φ_1", "n", "a"); a.math((.8, p2[72]), "φ_2", "s", "b", dy=4); a.math((-.5, (p1 + p2)[20]), "φ_1 + φ_2", "ne"); a.math((ys, ps), "y*", "n", "c"); F.save(S)
lo, hi, o = -1., 1., []
for k in range(8): y = (lo + hi) / 2; (u, s), (v, t) = phi(0, y), phi(1, y); o.append(u + v - ps); lo, hi = (lo, y) if s + t > 0 else (y, hi)
print("bisection", np.round(o, 6)); assert lo <= ys <= hi and min(o) >= 0
F = Fig(N + "bisect", 420, 270, "Suboptimality at the eight bisection steps", "Our own run on the same instance: φ₁(y) + φ₂(y) − p* at the midpoint of each step." + SRC)
a = semilog(F, (52, 24, 350, 200), (0, 8.4), (-5.2, .3), "bisection step k", "f(x^{(k)}) − p*", range(1, 9)); P = [(k + 1, float(lg(v))) for k, v in enumerate(o)]; a.line(P, "a", 2); [a.dot(p, "a") for p in P]; F.save(S)

NU = np.linspace(-1.8, 1.8, 241); g1, g2 = ([(v, r[0]) for v in NU for r in [gd(0, v)] if r], [(v, r[0]) for v in NU for r in [gd(1, -v)] if r]); d1, d2 = dict(g1), dict(g2); gs = [(v, d1[v] + d2[v]) for v in NU if v in d1 and v in d2]; nus = minimize_scalar(lambda v: -(gd(0, v)[0] + gd(1, -v)[0]), bounds=(gs[0][0], gs[-1][0]), method="bounded", options={"xatol": 1e-9}); print("nu*", nus.x, "g*", -nus.fun, "domains", g1[0][0], g1[-1][0], g2[0][0], g2[-1][0]); assert abs(-nus.fun - ps) < 1e-5
F = Fig(N + "dualfun", 460, 300, "The two dual subproblem values and their sum as functions of the price", f"Same instance (ν* = {mi(nus.x, '.2f')}). Each curve stops where its subproblem becomes unbounded. The maximum of the sum is p* = {ps:.2f}: no duality gap." + SRC)
lo0 = min(min(v for _, v in g1), min(v for _, v in g2)); a = plot(F, (46, 24, 400, 230), (-1.8, 1.8), (-.5, 2.2), "ν", "dual value", [-1, 0, 1], [0, 1, 2]); a.clip(); a.line(thin(g1, a), "a", 2); a.line(thin(g2, a), "b", 2, True); a.line(thin(gs, a), "ink", 2.4); a.clip(False); a.line([(nus.x, -.5), (nus.x, ps)], "mute", 1, True); a.dot((nus.x, ps), "c", 4.2)
at = lambda d, v: d[min(d, key=lambda t: abs(t - v))]; a.math((nus.x, ps), "ν*", "n", "c"); DF = (F, a, d1, d2, dict(gs))
lo, hi, LB, W, B = -1., 1., [], [], []
for k in range(15):
    v = (lo + hi) / 2; r, t = gd(0, v), gd(1, -v)
    if not (r and t): lo, hi = (v, hi) if v < nus.x else (lo, v); LB.append(None); continue
    yb = (r[2] + t[2]) / 2; LB.append(r[0] + t[0]); W.append(f(0, r[1], yb) + f(1, t[1], yb)); B.append(phi(0, yb)[0] + phi(1, yb)[0]); lo, hi = (v, hi) if r[2] - t[2] > 0 else (lo, v)
print("dual bisection", np.round(LB, 3), np.round(W, 3), np.round(B, 3)); assert None not in LB and all(l <= ps + 1e-7 <= u + 2e-7 <= w + 3e-7 for l, u, w in zip(LB, B, W))
F = Fig(N + "dualbis", 460, 300, "Lower bound, cheap upper bound and better upper bound over 15 bisection steps", "Our own run. Averaging y alone gives a poor upper bound; solving the subproblems again at the average gives a very good one." + SRC)
a = plot(F, (46, 24, 400, 230), (0, 15.4), (1.6, max(W) * 1.03), "bisection step k", "bounds", [5, 10, 15], [t for t in (1.6, 1.8, 2, 2.2, 2.4, 2.6, 2.8, 3) if t < max(W)])
for v, c, d in ((W, "c", True), (B, "b", False), (LB, "a", False)): a.line(list(zip(range(1, 16), v)), c, 2, d); [a.dot((i + 1, t), c, 2.6) for i, t in enumerate(v)]
DB = (F, a, W, B, LB)

# ---------- a QP with two coupling constraints
rg = np.random.default_rng(1); n = 20; D = []
for i in range(2): B0 = rg.normal(size=(n, n)); D.append((B0 @ B0.T / n + .1 * np.eye(n), .4 * rg.normal(size=n), rg.normal(size=(100, n)), .5 * rg.normal(size=(2, n))))
x = [cp.Variable(n), cp.Variable(n)]; fo = [.5 * cp.quad_form(x[i], cp.psd_wrap(D[i][0])) + D[i][1] @ x[i] for i in (0, 1)]; loc = [D[i][2] @ x[i] <= 1 for i in (0, 1)]; cp.Problem(cp.Minimize(fo[0] + fo[1]), loc).solve(solver="CLARABEL"); c = sum(D[i][3] @ x[i].value for i in (0, 1)) - .5
h = [D[i][3] @ x[i] - c / 2 for i in (0, 1)]; pb = cp.Problem(cp.Minimize(fo[0] + fo[1]), loc + [h[0] + h[1] <= 0]); pb.solve(solver="CLARABEL"); pq = pb.value; lam = pb.constraints[-1].dual_value; t, l = cp.Parameter(2), cp.Parameter(2, nonneg=True); rc = [h[0] <= t, h[1] <= -t]
prim = [cp.Problem(cp.Minimize(fo[i]), [loc[i], rc[i]]) for i in (0, 1)]; dual = [cp.Problem(cp.Minimize(fo[i] + l @ h[i]), [loc[i]]) for i in (0, 1)]; val = lambda P: sum(q.solve(solver="CLARABEL") for q in P)
t.value = np.zeros(2); o, TT = [], []
for k in range(100): TT.append(t.value); o.append(val(prim) - pq); t.value = t.value - .1 * (rc[1].dual_value - rc[0].dual_value)
o = np.maximum(o, 1e-9); TT = np.array(TT); print("QP", pq, "lam", lam, "primal", o[[0, 9, 19, 49, 99]], TT[-1])
F = Fig(N + "resprimal", 720, 290, "Suboptimality and allocation for primal decomposition with step 0.1", f"Our own run (20 + 20 variables, p* = {mi(pq, '.2f')}, step 0.1). First: the suboptimality. Second: the two components of the allocation t." + SRC, (0, 360))
a = semilog(F, (48, 24, 295, 220), (0, 100), (-5.3, .3), "k", "f^{(k)} − p*", [0, 50, 100]); a.clip(); series(a, range(1, 101), lg(o), "a", 2.2); a.clip(False)
a = plot(F, (408, 24, 295, 220), (0, 100), (-.1, .5), "k", "t^{(k)}", [0, 50, 100], [0, .2, .4]); a.line([(0, 0), (100, 0)], "mute", .7); series(a, range(1, 101), TT[:, 0], "a", 2.2); series(a, range(1, 101), TT[:, 1], "b", 2.2, True); a.math((60, TT[59, 0]), "t_1", "s", "a"); a.math((60, TT[59, 1]), "t_2", "s", "b"); F.save(S)
l.value = np.array([.5, .5]); LL, G, U = [], [], []
for k in range(1, 31):
    LL.append(l.value); G.append(val(dual)); u = [h[0].value, h[1].value]; l.value = np.maximum(l.value + .5 / k * (u[0] + u[1]), 0); t.value = (u[0] - u[1]) / 2; U.append(val(prim))
LL = np.array(LL); print("dual", LL[[0, 1, 2, 5, 14, 29]], G[:6], U[:6], (np.array(U) - G)[[4, 9, 19, 29]]); assert all(g <= pq + 1e-6 <= u + 2e-6 for g, u in zip(G, U)); kk = range(1, 31)
F = Fig(N + "resdual", 1050, 290, "Prices, bounds and gaps for dual decomposition with step 0.5/k", "Our own run on the same problem, step 0.5/k from λ = (0.5, 0.5). First: the two prices. Second: lower bound g(λ) and upper bound f̂. Third: the distance of g(λ) to p* and the certified gap f̂ − g(λ)." + SRC, (0, 350, 700))
a = plot(F, (48, 24, 285, 220), (0, 30), (0, .6), "k", "λ^{(k)}", [0, 10, 20, 30], [0, .2, .4, .6]); series(a, kk, LL[:, 0], "a", 2.2); series(a, kk, LL[:, 1], "b", 2.2, True); a.math((20, LL[19, 0]), "λ_1", "n", "a"); a.math((20, LL[19, 1]), "λ_2", "n", "b")
a = plot(F, (398, 24, 285, 220), (0, 30), (min(G) - .1, max(U) + .1), "k", "bounds", [0, 10, 20, 30], [v for v in (-2.4, -2.2, -2, -1.8, -1.6) if min(G) - .1 < v < max(U) + .1]); a.line([(0, pq), (30, pq)], "mute", 1, True); series(a, kk, U, "c", 2.2); series(a, kk, G, "a", 2.2); a.math((6, U[1]), "upper bound", "n", "c", 12.5, dx=22); a.math((4, G[1]), "g(λ)", "se", "a")
gp = lambda v: lg(np.maximum(v, 1e-8)); a = semilog(F, (748, 24, 285, 220), (0, 30), (-5.4, .3), "k", "gap", [0, 10, 20, 30]); a.clip(); series(a, kk, gp(np.array(U) - G), "c", 2, True); series(a, kk, gp(pq - np.array(G)), "a", 2.2); a.clip(False); a.math((18, gp(U[17] - G[17])), "certified gap", "ne", "c", 12.5); a.math((14, gp(pq - G[13])), "p* − g(λ)", "sw", "a"); F.save(S)

# ---------- structures
def box(a, p, t, w=.34): x0, y0 = p; a.poly([(x0 - w, y0 - w), (x0 + w, y0 - w), (x0 + w, y0 + w), (x0 - w, y0 + w)], "a"); a.math(p, t, "c", "ink", 16)
F = Fig(N + "two", 320, 90, "Two boxes joined by one link", "Two subsystems and one link."); a = F.ax((10, 10, 300, 70), (-1, 3.6), (-.5, .5)); a.line([(.34, 0), (2.26, 0)], "ink", 1.8); box(a, (0, 0), "1"); box(a, (2.6, 0), "2"); F.save(S)
F = Fig(N + "chain", 440, 110, "Three boxes in a row joined by two links", "A chain. Each link is one consistency constraint.")
a = F.ax((10, 10, 420, 90), (-.9, 6.1), (-.6, .8)); a.line([(.34, 0), (2.26, 0)], "ink", 1.8); a.line([(2.94, 0), (4.86, 0)], "ink", 1.8); [box(a, (2.6 * i, 0), str(i + 1)) for i in range(3)]; a.math((1.3, 0), "y_1 = y_2", "n", "mute"); a.math((3.9, 0), "y_3 = y_4", "n", "mute"); F.save(S)
NETS = [(1, 2, 4), (2, 5), (3, 4), (4, 5)]; POS = {1: (0, 3), 2: (3.2, 3), 4: (1.6, .9), 5: (4.8, .9), 3: (-1.6, .9)}; ND = [(1.6, 2.25), (4.0, 1.95), (0, .9), (3.2, .9)]
F = Fig(N + "hyper", 440, 260, "Five boxes and four nets, one of which touches three boxes", "Boxes are subsystems, dots are nets. Net c₁ touches three subsystems, the other three nets touch two.")
a = F.ax((10, 10, 420, 240), (-2.2, 5.4), (.2, 3.6)); [a.line([d, POS[j]], "ink", 1.6) for d, T in zip(ND, NETS) for j in T]
for j, p in POS.items(): a.poly([(p[0] + u, p[1] + v) for u, v in ((-.34, -.34), (.34, -.34), (.34, .34), (-.34, .34))], "ink", False)
for j, p in POS.items(): x0, y0 = a.px(p); w = .36 * a.sx; a._add(f'<rect style="fill:var(--surface)" x="{r1(x0 - w)}" y="{r1(y0 - w)}" width="{r1(2 * w)}" height="{r1(2 * w)}"/>'); box(a, p, str(j), .36)
for i, d in enumerate(ND): a.dot(d, "c", 5); a.math(d, f"c_{i + 1}", *(("n", "c") if i != 1 else ("e", "c")), dy=-3 if i != 1 else 0)
F.save(S)

# five subsystems, four nets
rg = np.random.default_rng(4); CP = {1: [0], 2: [0, 1], 3: [2], 4: [0, 2, 3], 5: [1, 3]}; assert sum(map(len, CP.values())) == 9 and all((i + 1 in T) == (k in CP[i + 1]) for k, T in enumerate(NETS) for i in range(5)); SY = []
for i, nt in CP.items():
    d = 10 + len(nt); B0 = rg.normal(size=(d, d)); Q, Lq, Ap, bp = B0 @ B0.T / d + .3 * np.eye(d), rg.normal(size=d), rg.normal(size=(20, d)), rg.normal(size=20); z = cp.Variable(d); nu, yf = cp.Parameter(len(nt)), cp.Parameter(len(nt)); fi = .5 * cp.quad_form(z, cp.psd_wrap(Q)) + Lq @ z + cp.max(Ap @ z + bp)
    SY.append((z, nu, yf, cp.Problem(cp.Minimize(fi + nu @ z[10:])), cp.Problem(cp.Minimize(fi), [z[10:] == yf]), fi, lambda v, Q=Q, Lq=Lq, Ap=Ap, bp=bp: .5 * v @ Q @ v + Lq @ v + (Ap @ v + bp).max()))
zz = cp.Variable(4); p5 = cp.Problem(cp.Minimize(sum(s[5] for s in SY)), [s[0][10:] == zz[nt] for s, nt in zip(SY, CP.values())]).solve(solver="CLARABEL"); idx = sum(CP.values(), []); nu = np.zeros(9); G, C1, C2, RS = [], [], [], []
for k in range(10):
    q = 0; g = 0; ys_, xs_ = [], []
    for s, nt in zip(SY, CP.values()): s[1].value = nu[q:q + len(nt)]; q += len(nt); g += s[3].solve(solver="CLARABEL"); ys_.append(s[0].value[10:]); xs_.append(s[0].value[:10])
    y = np.concatenate(ys_); zh = np.array([y[[j for j in range(9) if idx[j] == e]].mean() for e in range(4)]); G.append(g); C1.append(sum(s[6](np.r_[xx, zh[nt]]) for s, xx, nt in zip(SY, xs_, CP.values()))); u = 0
    for s, nt in zip(SY, CP.values()): s[2].value = zh[nt]; u += s[4].solve(solver="CLARABEL")
    C2.append(u); r = y - zh[idx]; RS.append(nm(r)); nu = nu + .5 * r
print("five", p5, np.round(G, 3), np.round(C1, 3), np.round(C2, 3), RS); assert all(g <= p5 + 1e-6 and p5 <= u + 1e-6 and u <= w + 1e-6 for g, u, w in zip(G, C2, C1)); kk = range(1, 11)
F = Fig(N + "five", 720, 290, "Bounds and consistency residual over ten iterations of dual decomposition", f"Our own instance with the structure above (p* = {mi(p5, '.2f')}, α = 0.5). First: the three bounds, on the correct sides of p*. Second: the residual ‖y − Eẑ‖. The numbers in the text are the source’s.", (0, 360))
a = plot(F, (48, 24, 295, 220), (0, 10.3), (min(G) - .25, max(C1) + .3), "k", "bounds", [2, 4, 6, 8, 10], [v for v in range(-20, 30) if min(G) - .25 < v < max(C1) + .3]); a.line([(0, p5), (10, p5)], "mute", 1, True)
for v, c, d in ((C1, "c", True), (C2, "b", False), (G, "a", False)): a.line(list(zip(kk, v)), c, 2, d); [a.dot((i + 1, t_), c, 2.4) for i, t_ in enumerate(v)]
FA = (F, a, C1, C2, G)
a = semilog(F, (412, 24, 292, 220), (0, 10.3), (-3.5, .5), "k", "‖y − Eẑ‖", [2, 4, 6, 8, 10]); a.line(list(zip(kk, lg(RS))), "a", 2.2); [a.dot((i + 1, t_), "a", 2.6) for i, t_ in enumerate(lg(RS))]

# ---------- rate control
rg = np.random.default_rng(3); Rm = np.zeros((12, 10))
while Rm.sum(1).min() < 2:       # every link carries at least two flows
    Rm[:] = 0
    for j in range(10): Rm[rg.permutation(12)[:rg.integers(3, 5)], j] = 1
c = rg.uniform(.1, 1, 12); l = np.ones(12); UB, UF, VI = [], [], []; y = cp.Variable(10); us = cp.Problem(cp.Maximize(cp.sum(cp.log(y))), [Rm @ y <= c]).solve(solver="CLARABEL")
for k in range(100): La = Rm.T @ l; fl = 1 / La; T = Rm @ fl; UB.append(l @ c - (1 + np.log(La)).sum()); eta = T / c; ff = fl / np.array([eta[Rm[:, j] > 0].max() for j in range(10)]); assert np.all(Rm @ ff <= c + 1e-9); UF.append(np.log(ff).sum()); VI.append((T - c).max()); l = np.maximum(l - 3 * (c - T), 0)
print("rate", us, Rm.sum(1), UB[0], max(UB), UB[-1], UF[0], UF[-1], VI[0], VI[-1]); assert all(u >= us - 1e-5 >= v - 2e-5 for u, v in zip(UB, UF))
F = Fig(N + "rate", 720, 290, "Bounds on the optimal utility and maximum capacity violation over 100 iterations", f"Our own instance (10 flows, 12 links, α = 3, U* = {mi(us, '.1f')}). First: −g(λ) from above and U of the feasible flows from below. Second: the worst overload of the raw iterates." + SRC, (0, 360))
a = plot(F, (48, 24, 295, 220), (0, 100), (np.floor(min(UF)) - .3, np.ceil(max(UB)) + .3), "k", "utility", [0, 50, 100], [v for v in range(-40, 0, 2) if np.floor(min(UF)) - .3 < v < max(UB) + .5]); a.line([(0, us), (100, us)], "mute", 1, True); series(a, range(1, 101), UB, "c", 2.2); series(a, range(1, 101), UF, "a", 2.2); a.math((12, UB[11]), "−g(λ)", "ne", "c"); a.math((14, UF[13]), "U(f^{feas})", "se", "a", dy=11)
a = semilog(F, (412, 24, 292, 220), (0, 100), (np.floor(min(lg(np.maximum(VI, 1e-4)))), 0.3), "k", "max_i(Rf − c)_i", [0, 50, 100]); series(a, range(1, 101), lg(VI), "a", 2.2); F.save(S)

# ---------- queueing delay on the five-node network
conj = lambda y: (y ** .5 - 1) ** 2 if y > 1 else 0.; flow = lambda d: 1 - d ** -.5 if d > 1 else 0.
for y in (.5, 1.5, 4.): z = np.linspace(0, .9999, 200001); assert abs((y * z - z / (1 - z)).max() - conj(y)) < 1e-6
F = Fig(N + "queue", 700, 280, "The delay function and its conjugate for capacity one", "The delay cost with its asymptote at x = 1 (first) and its conjugate, which leaves 0 at y = 1 (second).", (0, 350))
a = plot(F, (40, 24, 290, 210), (0, 1.15), (0, 8), "x", "φ(x)", [0, .5, 1], [0, 2, 4, 6, 8]); a.line([(1, 0), (1, 8)], "mute", 1, True); a.curve(lambda x: x / (1 - x), 0, 8 / 9, "a", 2.4)
a = plot(F, (390, 24, 290, 210), (0, 6.3), (0, 2.4), "y", "φ^*(y)", [0, 1, 2, 4, 6], [0, 1, 2]); a.line([(0, 0), (1, 0)], "a", 3); a.curve(conj, 1, 6.2, "a", 2.4); a.dot((1, 0), "ink", 3); F.save(S)
F = Fig(N + "diode", 440, 270, "Flow as a function of the potential drop for capacity one", "No flow until the drop reaches 1; then the flow rises toward the capacity.")
a = plot(F, (46, 24, 375, 200), (0, 10.3), (0, 1.12), "potential drop −Δν_j", "x_j", [0, 1, 2, 4, 6, 8, 10], [0, .5, 1]); a.line([(0, 1), (10.3, 1)], "mute", 1, True); a.line([(0, 0), (1, 0)], "a", 3); a.curve(flow, 1, 10.2, "a", 2.4); a.dot((1, 0), "ink", 3); a.math((3, 1), "capacity c_j = 1", "n", "mute", 12, dy=2); F.save(S)

ARC = [(1, 2), (1, 3), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5)]; In = np.zeros((5, 7)); s = np.array([.2, .6, 0, 0, -.8])
for j, (u, v) in enumerate(ARC): In[u - 1, j], In[v - 1, j] = -1, 1
def netrun(al, K):
    nu = np.zeros(5); g, r, H = [], [], []
    for k in range(K): d = -(In.T @ nu); xx = np.array([flow(t) for t in d]); g.append(nu @ s - sum(map(conj, d))); r.append(nm(In @ xx + s)); H.append(nu.copy()); nu = nu + al * (In @ xx + s); nu[4] = 0
    return np.array(g), np.array(r), np.array(H), xx
g, r, H, xo = netrun(1, 4000); nst = H[-1]; ds = -(In.T @ nst); pn = (xo / (1 - xo)).sum(); print("net", nst, ds, xo, pn, g[-1]); assert abs(pn - g[-1]) < 1e-6 and np.allclose(np.round(nst, 2), [4.74, 4.90, 3.18, 2.45, 0], atol=.011)
F = Fig(N + "net", 460, 340, "The five-node network with optimal potentials, potential drops and flows", f"Computed optimum (p* = {pn:.2f}). At the nodes: the potential ν*. Next to each arc: the potential drop. Line width shows the flow; dashed arcs carry none.")
PN = {1: (0, 2.6), 2: (0, 0), 3: (2.6, 2.6), 4: (2.6, 0), 5: (4.7, 1.3)}; a = F.ax((10, 10, 440, 320), (-1.15, 5.5), (-1.0, 3.75)); rad = .3
for j, (u, v) in enumerate(ARC):
    p, q = np.array(PN[u], float), np.array(PN[v], float); e = (q - p) / nm(q - p); a.arrow(tuple(p + rad * e), tuple(q - (rad + .03) * e), "mute" if xo[j] == 0 else "a", 1.4 if xo[j] == 0 else 1 + 9 * xo[j], xo[j] == 0); m = p + (.5 if j != 2 else .56) * (q - p); a.math(tuple(m), mi(ds[j], ".2f"), {0: "w", 1: "n", 2: "nw", 3: "s", 4: "e", 5: "ne", 6: "se"}[j], "ink" if xo[j] else "mute", 13)
for i, p in PN.items(): a.dot(p, "ink", rad * a.sx, open=True); a.math(p, str(i), "c", "ink", 15); a.math((p[0], p[1] + (.42 if p[1] > 1 else -.42)), f"ν_{i}* = {nst[i - 1]:.2f}".replace("0.00", "0"), "n" if p[1] > 1 else "s", "c", 13, dy=3 if p[1] > 1 else -3)
for i, v in ((1, "0.2"), (2, "0.6")): a.arrow((PN[i][0] - 1.05, PN[i][1]), (PN[i][0] - rad - .03, PN[i][1]), "g", 2); a.math((PN[i][0] - .75, PN[i][1]), v, "n", "g", 13)
a.arrow((5.02, 1.3), (5.5, 1.3), "g", 2); a.math((5.25, 1.3), "0.8", "s", "g", 13); F.save(S)

RN = {al: netrun(al, 101) for al in (.3, 1, 3)}; print("steps", {k: (v[0][40], v[0][100], v[1][20], v[1][100]) for k, v in RN.items()}); SC = ((.3, "b", 0), (1, "a", 0), (3, "c", 0)); KN = range(101)
F = Fig(N + "netconv", 1050, 290, "Dual value, residual and potentials for the dual decomposition network flow algorithm", "The run of the text, recomputed. First: the dual value for three step sizes (dashed: p*). Second: the norm of the flow surplus. Third: the potentials for α = 1.", (0, 350, 700))
a = plot(F, (48, 24, 285, 220), (0, 100), (0, 2.9), "k", "g(ν^{(k)})", [0, 50, 100], [0, 1, 2]); a.line([(0, pn), (100, pn)], "mute", 1, True); [series(a, KN, RN[al][0], c, 2 if al < 3 else 1.3) for al, c, _ in SC]; a.math((38, 2.46), "α = 1", "n", "a", 12); a.math((30, float(RN[.3][0][30])), "α = 0.3", "se", "b", 12); a.math((74, 1.97), "α = 3", "s", "c", 12, dy=2)
a = semilog(F, (398, 24, 285, 220), (0, 100), (-2.6, .2), "k", "‖Ax^{(k)} + s‖_2", [0, 50, 100]); [series(a, KN, lg(RN[al][1]), c, 2 if al < 3 else 1.3) for al, c, _ in SC]; a.math((60, float(lg(RN[1][1][60]))), "α = 1", "sw", "a", 12); a.math((78, float(lg(RN[.3][1][78]))), "α = 0.3", "sw", "b", 12, dy=4); a.math((86, float(lg(RN[3][1][86]))), "α = 3", "n", "c", 12, dy=2)
a = plot(F, (748, 24, 285, 220), (0, 100), (0, 5.4), "k", "ν^{(k)}  (α = 1)", [0, 50, 100], [0, 1, 2, 3, 4, 5]); [series(a, KN, RN[1][2][:, i], c, 2, d) for i, c, d in ((0, "a", 1), (1, "ink", 0), (2, "b", 0), (3, "g", 0), (4, "mute", 0))]; [a.math((92, nst[i]), f"ν_{i + 1}", at, c, 13, dy=dy) for i, c, at, dy in ((0, "a", "s", 0), (1, "ink", "n", 2), (2, "b", "n", 0), (3, "g", "s", 0), (4, "mute", "n", 0))]; F.save(S)

F, a, d1, d2, ds_ = DF; a.math((.3, at(d1, .3)), "g_1", "ne", "a"); a.math((.1, at(d2, .1)), "g_2", "s", "b", dy=2); a.math((.3, at(ds_, .3)), "g_1 + g_2", "ne"); F.save(S)
F, a, W, B, LB = DB; a.math((9, W[8]), "cheap bound", "n", "c", 12.5, dy=-2); a.math((2.9, B[2]), "better bound", "ne", "b", 12.5); a.math((9, LB[8]), "g(ν)", "s", "a", dy=2); F.save(S)
F, a, C1, C2, G = FA; a.math((3, C1[2]), "f(x, ŷ)", "ne", "c"); a.math((2, C2[1]), "f(x̂, ŷ)", "ne", "b"); a.math((3, G[2]), "g(ν)", "se", "a", dy=2); F.save(S)
