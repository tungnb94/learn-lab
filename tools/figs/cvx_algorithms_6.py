"""Figures for cvx-algorithms-6 (barrier method, phase I).   python tools/figs/cvx_algorithms_6.py"""
from cvx_algorithms import *
from scipy.optimize import linprog
norm = np.linalg.norm
tup = lambda v: tuple(float(t) for t in v)


def gap_plot(name, runs, mus, xmax, xstep, alt, cap, at):
    """staircases of the barrier method: gap against cumulative Newton steps"""
    F = Fig(name, 440, 300, alt, cap); a = plot(F, (48, 26, 380, 232), (0, xmax), (-7.5, 2.3), range(0, xmax + 1, xstep), range(-6, 3, 2), "Newton iterations", "duality gap", True)
    for G, mu, c, d, p in zip(runs, mus, "abc", (False, True, False), at): a.clip(); series(a, stairs(G), c, 1.8, d); a.clip(False); a.math(p, f"μ = {mu}", "c", c)
    F.save(S)


def bars(a, sizes, mean, sd, col="a"):
    """means with bars of one standard deviation on a logarithmic size axis"""
    P = [(math.log10(m), float(v)) for m, v in zip(sizes, mean)]; a.line(P, col, 1.6)
    for (x, v), d in zip(P, sd): [a.line(q, col, 1.3) for q in ([(x, v - d), (x, v + d)], [(x - .02, v - d), (x + .02, v - d)], [(x - .02, v + d), (x + .02, v + d)])]; a.dot((x, v), col, 3)


if __name__ == "__main__":
    # ---------- 11.1
    F = Fig("cvx-algorithms-6-barrier", 440, 300, "The indicator function of the nonpositive numbers and three logarithmic approximations", "Dashed: the indicator I₋. All three barrier curves cross zero at u = −1; the larger t, the closer to the indicator.")
    a = plot(F, (36, 14, 390, 246), (-3, 1), (-5, 10), (-3, -2, -1, 0, 1), (-5, 0, 5, 10), "u")
    for t, c in ((.5, "a"), (1, "b"), (2, "g")):
        e = -math.exp(-10 * t); a.line([(u, -math.log(-u) / t) for u in (-3 * (-e / 3) ** (i / 140) for i in range(141))], c, 2)
    a.line([(-3, 0), (0, 0), (0, 10)], "ink", 2, True); a.dot((-1, 0)); a.math((-2.3, -1.67), "t = 0.5", "s", "a", dy=4); a.math((-2.1, 2.2), "t = 1", "c", "b"); a.arrow((-1.95, 1.6), (-1.62, -.35), "b", 1.1); a.math((-.62, 2.6), "t = 2", "c", "g"); a.arrow((-.6, 2.1), (-.42, .55), "g", 1.1); a.math((0, 7), "I_−(u)", "e"); F.save(S)

    # ---------- 11.2 and 11.3 the central path in the plane
    def center(A, b, c, t, x=np.zeros(2)): return newton(LPineq(A, b, c), x, t, tol=1e-16)[0]
    def feasible(A, b):
        Q = [(-9, -9), (9, -9), (9, 9), (-9, 9)]
        for n, d in zip(A, b): Q = cut(Q, n, d)
        return Q
    def path(A, b, c, t1): return [tup(center(A, b, c, t)) for t in np.r_[0, np.geomspace(.02, t1, 60)]]
    nr = lambda deg: np.array([[math.cos(math.radians(d)), math.sin(math.radians(d))] for d in deg])
    A, b, c = nr((20, 75, 140, 200, 262, 322)), np.array([1.55, 1.2, 1.4, 1.6, 1.15, 1.45]), .9 * nr((187,))[0]; P = LPineq(A, b, c); Q = feasible(A, b); xs = np.array(max(Q, key=lambda v: -(c @ v))); X = path(A, b, c, 1e5)
    phi = lambda x: np.inf if (b - A @ x).min() <= 0 else -np.log(b - A @ x).sum(); x0, x10 = center(A, b, c, 0), center(A, b, c, 10)
    def level(v, n=120):
        out = []
        for i in range(n):
            u = np.array([math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)]); lo, hi = 0, 5
            for _ in range(40): m = (lo + hi) / 2; lo, hi = (m, hi) if phi(x0 + m * u) < v else (lo, m)
            out.append(tup(x0 + lo * u))
        return out
    L = [level(v) for v in (phi(x0) + .25, (phi(x0) + phi(x10)) / 2, phi(x10))]; assert min(c @ np.array(p) for p in L[2]) >= c @ x10 - 1e-6 and norm(np.array(X[-1]) - xs) < 1e-3
    F = Fig("cvx-algorithms-6-path", 440, 340, "The central path of a small linear program with level curves of the barrier", "The curve runs from the center (t → 0) to the optimal vertex x⋆ (t → ∞). The line through x⋆(10) is tangent to the level curve of ϕ there.")
    a = F.ax((10, 10, 420, 320), (-2.0, 2.7), (-1.6, 1.65)); a.poly(Q, "a", w=2)
    for l in L: a.line(l + l[:1], "mute", 1.2, True)
    u = np.array([-c[1], c[0]]) / norm(c); a.line([tup(x10 - 1.25 * u), tup(x10 + 1.15 * u)], "g", 1.4); a.line(X, "b", 2.6); a.dot(tup(x0), "b", 3); a.dot(tup(x10)); a.dot(tup(xs)); a.arrow((-.5, -.75), tup(np.array([-.5, -.75]) + .5 * c), "ink", 2); a.math((-.5, -.75), "c", "e")
    a.line([(1.85, .55), tup(x10)], "mute", 1); a.math((1.85, .55), "x^⋆(10)", "e", dx=-4); a.math(tup(xs), "x^⋆", "e"); a.math(max(tup(x10 - 1.25 * u), tup(x10 + 1.15 * u), key=lambda v: v[1]), "c^Tx = c^Tx^⋆(10)", "e", "g", 12); F.save(S)

    A, b, c = nr((10, 85, 150, 215, 295)), np.array([1.5, 1.3, 1.5, 1.45, 1.25]), nr((160,))[0]; P = LPineq(A, b, c); Q = feasible(A, b); X = path(A, b, c, 1e5); k = .42
    F = Fig("cvx-algorithms-6-forces", 640, 330, "Balance of forces at two central points of a small linear program", "Forces at x⋆(1) (first) and x⋆(3) (second), same scale: objective force −c and −3c (heavy), one repelling force per constraint (thin). They add up to zero.", (0, 320))
    for o, t in ((0, 1), (320, 3)):
        x = center(A, b, c, t); f = -A / (b - A @ x)[:, None]; assert norm(f.sum(0) - t * c) < 1e-6
        a = F.ax((o + 8, 10, 304, 310), (-1.8, 2.6), (-1.9, 2.35)); a.poly(Q, "a", w=1.6); a.line(X, "mute", 1.3, True)
        for v in f: a.arrow(tup(x), tup(x + k * v), "a", 1.5)
        a.arrow(tup(x), tup(x - k * t * c), "b", 3.2); a.dot(tup(x)); a.math(tup(x - k * t * c), "−c" if t == 1 else "−3c", "s", "b", dx=-6, dy=2); a.math((-1.75, 2.1), f"x^⋆({t})", "e")
    F.save(S)

    # ---------- 11.4 to 11.6 a small LP and a small GP
    MU = (2, 50, 150); own = "Own random instance with m = 100, n = 50. "
    P, x = random_lp(np.random.default_rng(2)); x, _ = newton(P, x, 1.0); G = [barrier(P, x, 1.0, mu, 1e-6) for mu in MU]; print("LP", [g[-1] for g in G], [np.diff([q[0] for q in g]).tolist() for g in G])
    gap_plot("cvx-algorithms-6-lp", G, MU, 70, 10, "Duality gap against cumulative Newton steps for three values of mu", own + "Horizontal pieces: Newton steps of one centering; vertical drops: a factor μ. The counts in the text are the source’s.", ((49, -1), (46.5, -6.5), (22, -3.4)))
    ms = np.geomspace(1.2, 200, 25); N = [barrier(P, x, 1.0, mu, 1e-3)[-1][0] for mu in ms]; print("mu", N); assert N[0] > 100 and max(v for v, mu in zip(N, ms) if mu > 10) < 60
    F = Fig("cvx-algorithms-6-lpmu", 440, 280, "Total Newton steps against mu: large near one, then flat", "The same instance, gap reduced from 100 to 10⁻³ for 25 values of μ. High near μ = 1, then roughly flat up to 200. The counts in the text are the source’s.")
    a = plot(F, (44, 26, 380, 212), (0, 200), (0, 200), range(0, 201, 40), range(0, 201, 50), "μ", "Newton iterations"); series(a, [(float(u), v) for u, v in zip(ms, N)], r=3); F.save(S)
    P, x = random_gp(np.random.default_rng(1)); x, _ = newton(P, x, 1.0); G = [barrier(P, x, 1.0, mu, 1e-6) for mu in MU]; print("GP", [g[-1] for g in G], [barrier(P, x, 1.0, mu, 1e-3)[-1][0] for mu in (10, 20, 50, 100, 200)])
    gap_plot("cvx-algorithms-6-gp", G, MU, 70, 10, "Duality gap against cumulative Newton steps for a geometric program", "Own random geometric program with m = 100, n = 50 and five terms per function; read as the LP picture. The counts in the text are the source’s.", ((49, -.6), (50.5, -6.4), (20, -3.4)))

    # ---------- 11.7 and 11.8 a family of standard form LPs
    def solve(r, m): P, x = family_lp(r, m); x, _ = newton(P, x, 1.0); return barrier(P, x, 1.0, 100, outer=2)
    F = Fig("cvx-algorithms-6-sizes", 440, 290, "Duality gap against Newton steps for standard form LPs of three sizes", "One own random instance per size, μ = 100, gap reduced by 10⁴ in two centerings. Larger problems start with a larger gap 2m but need few extra steps. The last drops for m = 500 and m = 1000 fall on the same step.")
    a = plot(F, (48, 26, 380, 222), (0, 35), (-3, 4), range(0, 36, 5), range(-2, 5, 2), "Newton iterations", "duality gap", True)
    for m, c, d, dy in ((50, "a", False, 0), (1000, "g", False, 0), (500, "b", True, 0)): G = solve(np.random.default_rng(1), m); print(m, G); q = stairs(G); series(a, q, c, 1.8, d); a.math(q[-1], f"m = {m}", "e", c, dy=-4 if m == 1000 else 4)
    F.save(S)
    sizes = [int(round(v)) for v in np.geomspace(10, 1000, 10)]; r = np.random.default_rng(7); C = [[solve(r, m)[-1][0] for _ in range(100 if m < 100 else 30 if m < 300 else 8)] for m in sizes]; mean, sd = [np.mean(c) for c in C], [np.std(c) for c in C]; print("family", sizes, np.round(mean, 1), np.round(sd, 1)); assert mean[-1] < 1.6 * mean[0]
    F = Fig("cvx-algorithms-6-family", 440, 290, "Mean number of Newton steps against problem size with error bars", f"Own smaller experiment: 10 sizes, 100 random LPs each for m < 100, 30 for m < 300 and 8 above; bars show one standard deviation. The mean goes from {mean[0]:.0f} to {mean[-1]:.0f}. The counts in the text are the source’s.")
    a = plot(F, (44, 26, 380, 222), (.9, 3.1), (0, 40), (1, 2, 3), range(0, 41, 10), "m", "Newton iterations", logx=True); bars(a, sizes, mean, sd); F.save(S)

    # ---------- 11.9 two phase I methods on an infeasible system
    r = np.random.default_rng(3); m, n = 100, 50; A = r.standard_normal((m, n)); b = .5 * r.standard_normal(m) - .3; fr = [(None, None)] * n
    q = linprog(np.r_[np.zeros(n), 1], np.c_[A, -np.ones(m)], b, bounds=fr + [(None, None)]); sm = b - A @ q.x[:n]; smax = q.fun; q = linprog(np.r_[np.zeros(n), np.ones(m)], np.c_[A, -np.eye(m)], b, bounds=fr + [(0, None)] * m); ss = b - A @ q.x[:n]
    n1, n2 = int((sm > -1e-7).sum()), int((ss > -1e-7).sum()); tight = int((abs(sm + smax) < 1e-7).sum()), int((abs(ss) < 1e-7).sum()); print("phase I", smax, n1, n2, tight, sm.max(), ss.min(), ss.max()); assert smax > 0 and tight[0] == n + 1 and tight[1] >= n and n2 > n1
    F = Fig("cvx-algorithms-6-slacks", 640, 290, "Histograms of the slacks for the two phase I methods", f"Own infeasible system with m = 100, n = 50. First: x_max satisfies {n1} inequalities. Second: x_sum satisfies {n2}, and {tight[1]} slacks are exactly zero. The counts in the text are the source’s.".replace("x_max", "xₘₐₓ").replace("x_sum", "xₛᵤₘ"), (0, 325))
    w = .2; hi = math.ceil(max(sm.max(), ss.max()) * 2) / 2; lo = math.floor(min(sm.min(), ss.min()) * 2) / 2
    for o, v, l in ((40, sm, "b_i − a_i^Tx_{max}"), (365, ss, "b_i − a_i^Tx_{sum}")):
        a = plot(F, (o, 28, 268, 218), (lo, hi), (0, 60), [t / 2 for t in range(int(2 * lo), int(2 * hi) + 1)] if hi - lo <= 3.5 else range(2 * math.ceil(lo / 2), int(hi) + 1, 2), range(0, 61, 20), l, "number")
        for j in range(int(round((lo - w / 2) / w)), int(round(hi / w)) + 1):
            e = j * w - w / 2; h = int(((v > e - 1e-9) & (v <= e + w - 1e-9)).sum())
            if h: x0, x1 = max(e, lo), min(e + w, hi); a.poly([(x0, 0), (x1, 0), (x1, h), (x0, h)], "c" if e + w / 2 < -1e-9 else "a", w=1)
    F.save(S)

    # ---------- 11.10 to 11.12 a family of linear feasibility problems, m = 50, n = 20
    r = np.random.default_rng(5); m, n = 50, 20; A = r.standard_normal((m, n)); z = np.linalg.svd(A[:n + 1].T)[2][-1]; A[:n + 1] *= np.sign(z)[:, None]; z = np.r_[abs(z), np.zeros(m - n - 1)]; z /= z.sum()   # A'z = 0, z >= 0
    b0 = A @ (.25 * r.standard_normal(n)) + np.r_[np.zeros(n + 1), r.uniform(0, 1, m - n - 1)]; db = r.uniform(.3, 1, m); assert norm(A.T @ z) < 1e-12 and abs(b0 @ z) < 1e-12 < db @ z and (b0 + 10 * db).min() > 0 and b0.min() < 0
    def phase1(g):
        """(Newton steps, feasible?) of the basic phase I method with the barrier method, mu = 10, starting at t = 1"""
        b = b0 + g * db; P = LPineq(np.c_[A, -np.ones(m)], b, np.r_[np.zeros(n), 1.0]); x = np.r_[np.zeros(n), 1 - b.min()]; t, k = 1.0, 0
        if b.min() > 0: return 0, True
        while True:
            x, j = newton(P, x, t, stop=lambda y: y[-1] < 0); k += j
            if x[-1] < 0: assert (A @ x[:n] < b).all(); return k, True
            dx = P.local(x, t)[0]; d = 1 / (P.b - P.A @ x); y = (d + d * d * (P.A @ dx)) / t   # exactly dual feasible
            if y.min() >= 0 and -b @ y > 0: assert g > -.5 or t == 1; assert norm(A.T @ y) < 1e-7 and abs(y.sum() - 1) < 1e-7; return k, False
            t *= 10
    gs = [g for g in np.linspace(-1, 1, 40)]; N = [phase1(g) for g in gs]; print("phase1", [v[0] for v in N]); assert all(v[1] == (g > 0) for v, g in zip(N, gs))
    F = Fig("cvx-algorithms-6-phase1", 440, 290, "Newton steps of phase I against gamma, with a peak at zero", "Own family with m = 50, n = 20 (barrier method with μ = 10, started at t = 1). Filled dots: infeasible, a certificate is found; open dots: a strictly feasible point is found. For clearly infeasible γ the first centering already gives a certificate (8 steps), so that side is cheaper here than in the text. The counts in the text are the source’s.")
    a = plot(F, (44, 26, 380, 222), (-1, 1), (0, 80), (-1, -.5, 0, .5, 1), range(0, 81, 20), "γ", "Newton iterations"); a.line([(g, v[0]) for g, v in zip(gs, N)], "a", 1.3); [a.dot((g, v[0]), "a", 3, v[1]) for g, v in zip(gs, N)]; a.text((-.5, 72), "infeasible", "c"); a.text((.5, 72), "feasible", "c"); F.save(S)
    F = Fig("cvx-algorithms-6-phase1log", 640, 280, "Newton steps of phase I against gamma on logarithmic axes on both sides of zero", "The same family close to γ = 0. Steps to prove infeasibility (first) and to find a strictly feasible point (second): about linear in log(1/|γ|). The counts in the text are the source’s.", (0, 325))
    for o, sg, l in ((44, -1, "infeasible"), (369, 1, "feasible")):
        E = np.linspace(-6, 0, 19); N = [phase1(sg * 10 ** e)[0] for e in E]; print(l, N); a = plot(F, (o, 28, 258, 206), (0, 6) if sg < 0 else (-6, 0), (0, 100), [(-e if sg < 0 else e, ("−" if sg < 0 else "") + ten(e)) for e in (-6, -4, -2, 0)], range(20, 101, 20), "γ", "Newton iterations"); series(a, [(float(-e if sg < 0 else e), v) for e, v in zip(E, N)], "a", 1.4, r=2.8); a.text((3 * -sg, 92), l, "c")
    F.save(S)

    def infeasible_start(g):
        """minimize -sum log s subject to Ax + s = b(g) from x = 0, s = 1, nu = 0; stops when Ax < b"""
        b = b0 + g * db; x, s, nu = np.zeros(n), np.ones(m), np.zeros(m); R = lambda x, s, nu: math.sqrt(((A.T @ nu) ** 2).sum() + ((nu - 1 / s) ** 2).sum() + ((A @ x + s - b) ** 2).sum()); k = 0
        while (A @ x - b).max() >= 0:
            p = A @ x + s - b; d = 1 / s; B = A * d[:, None]; dx = -np.linalg.solve(B.T @ B, A.T @ (d + d * d * p)); ds = -p - A @ dx; dn = d - d * d * ds - nu; q, t = R(x, s, nu), 1.0
            while (s + t * ds).min() <= 0 or R(x + t * dx, s + t * ds, nu + t * dn) > (1 - .01 * t) * q: t *= .9
            x, s, nu, k = x + t * dx, s + t * ds, nu + t * dn, k + 1
            if k > 20000: raise RuntimeError
        return k
    E = np.linspace(-2, 1, 22); N = [infeasible_start(10 ** e) for e in E]; print("infeasible start", N, "phase I", [phase1(10 ** e)[0] for e in E]); assert N[-1] == 0
    F = Fig("cvx-algorithms-6-infeasible", 440, 290, "Newton steps of the infeasible start method against gamma on log-log axes", "")
    F.cap = f"The same family: about {float(f'{N[0]:.2g}'):.0f} steps at γ = 0.01, and zero steps (not on a log axis) where x = 0 is feasible, as at γ = 10. Dashed: phase I. The counts in the text are the source’s."
    a = plot(F, (46, 26, 380, 222), (-2, 1), (0, 4), (-2, -1, 0, 1), range(5), "γ", "Newton iterations", True, True); q = [(float(e), math.log10(v)) for e, v in zip(E, N) if v]; w = [(float(e), math.log10(phase1(10 ** e)[0] or 1)) for e in E]; w = [v for v in w if v[1] > 0]; series(a, q, r=3); series(a, w, "b", 1.4, True, 2.2); a.text(q[4], "infeasible start", "ne", "a"); a.text(w[2], "phase I", "s", "b"); F.save(S)
