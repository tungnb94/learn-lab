"""Figures for cvx-algorithms-2 (descent methods, gradient descent).   python tools/figs/cvx_algorithms_2.py"""
from cvx_algorithms import *

# ---------- 9.1 backtracking
f = lambda t: 2 - 1.7 * t + .62 * t * t + .1 * t ** 4; al = .3; lo = lambda t: 2 - 1.7 * t; up = lambda t: 2 - 1.7 * al * t
t0 = exact(lambda t: f(t) - up(t) if t > .01 else -1); assert abs(f(t0) - up(t0)) < 1e-9 and all(lo(t) <= f(t) <= up(t) for t in np.linspace(0, t0, 50)) and f(t0 + .05) > up(t0 + .05)
F = Fig("cvx-algorithms-2-backtracking", 440, 280, "A convex curve along the ray, its tangent and a less steep line that crosses it at t0", "The exit condition holds where the curve lies below the upper line: for 0 ≤ t ≤ t₀ (heavy part of the axis).")
a = F.ax((20, 15, 400, 225), (-.05, 2.25), (0, 2.35), equal=False); a.axes("", "", [(0, "t = 0"), (t0, "t_0")], origin=(0, 0)); a.math((2.25, 0), "t", "s", "mute", dx=-6); a.line([(0, 0), (t0, 0)], "g", 4); a.line([(t0, 0), (t0, f(t0))], "mute", 1, True)
a.line([(0, 2), (1.12, lo(1.12))], "b", 1.8, True); a.line([(0, 2), (2.2, up(2.2))], "b"); a.curve(f, 0, 1.88, "a", 2.4); a.dot((0, 2)); a.dot((t0, f(t0)))
a.math((.03, 2), "f(x)", "ne"); a.math((1.8, f(1.8)), "f(x + tΔx)", "w", "a"); a.math((.98, .3), "f(x) + t∇f(x)^TΔx", "w", "b", dx=-28); a.math((.62, 1.78), "f(x) + αt∇f(x)^TΔx", "e", "b"); F.save(S)

# ---------- 9.2 the quadratic with gamma = 10
g = 10; q = lambda p: .5 * (p[0] ** 2 + g * p[1] ** 2); X = [np.array([g, 1.])]; Hq = np.array([1., g])
for k in range(24): G = Hq * X[-1]; X.append(X[-1] - G @ G / (G @ (Hq * G)) * G)
c = (g - 1) / (g + 1); assert all(np.allclose(x, [g * c ** k, (-c) ** k]) for k, x in enumerate(X)) and abs((X[1] - X[0]) @ (X[2] - X[1])) < 1e-9
F = Fig("cvx-algorithms-2-zigzag", 460, 215, "Exact line search iterates zig-zag along the long axis of the elliptical level curves", "Contour lines of f for γ = 10 and the first 24 steps from x⁽⁰⁾ = (10, 1). Every turn is a right angle.")
a = F.ax((26, 8, 424, 170), (-10, 10), (-4, 4)); a.clip()
for v in (q(X[0]), q(X[3]), q(X[6]), q(X[10])): a.ellipse((0, 0), ((math.sqrt(2 * v), 0), (0, math.sqrt(2 * v / g))), "mute", False, 1.1)
a.clip(False); a.line(X, "a", 1.6); [a.dot(x, "a", 2.8) for x in X[:12]]; a.line([(-10, -4), (10, -4), (10, 4), (-10, 4), (-10, -4)], "mute", 1); a.dot((0, 0), "c", 3)
[a.math((v, -4), neg(v), "s", "mute", 11.5) for v in (-10, 0, 10)]; [a.math((-10, v), neg(v), "w", "mute", 11.5) for v in (-4, 0, 4)]; a.math((5, -4), "x_1", "s", "mute"); a.math((-10, 2), "x_2", "w", "mute"); a.math((8.6, 2.6), "x^{(0)}", "c", "a"); a.math(X[1], "x^{(1)}", "s", "a", dy=2); F.save(S)

# ---------- 9.3 to 9.5 the nonquadratic problem
gd = lambda x, G: -G; Xb, eb = Tri.run(gd); Xe, ee = Tri.run(gd, ex=True); LV = [Tri.f(Tri.x0), 6.2, 4.4, 3.3]
def tri(name, X, n, alt, cap):
    F = Fig(name, 420, 300, alt, cap); a = F.ax((10, 10, 400, 280), (-2.75, 1.7), (-1.5, 1.5))
    for v in LV: a.line(Tri.level(v) + Tri.level(v)[:1], "mute", 1.1)
    a.line(X, "a", 1.7); [a.dot(x, "a", 3) for x in X[:n]]; a.math(X[0], "x^{(0)}", "n", "a", dy=-1); return F, a
F, a = tri("cvx-algorithms-2-tri", Xb, 7, "Rounded triangular level curves and zig-zagging gradient descent iterates", "Our own run from x⁽⁰⁾ = (−1, 1) with α = 0.1, β = 0.7. The outer level curve passes through x⁽⁰⁾."); assert Xb[1][0] < Xb[0][0] and Xb[1][1] < 0
a.math(Xb[1], "x^{(1)}", "w", "a"); a.math(Xb[2], "x^{(2)}", "e", "a", dy=-6); F.save(S)
F, a = tri("cvx-algorithms-2-tri-exact", Xe, 5, "The same level curves with the iterates of exact line search", "Exact line search from the same start: every step ends where it touches a level curve, so successive steps are orthogonal."); assert abs((Xe[1] - Xe[0]) @ (Xe[2] - Xe[1])) < 1e-8
a.math(Xe[1], "x^{(1)}", "w", "a"); a.math(Xe[2], "x^{(2)}", "se", "a"); F.save(S)
F = Fig("cvx-algorithms-2-tri-error", 440, 280, "Error against iteration on a log scale for backtracking and exact line search", f"Our own run from x⁽⁰⁾ = (−1, 1): both errors stay close to straight lines. The rates in the text are the source’s; ours are about {(eb[20] / eb[0]) ** (1 / 20):.2f} (backtracking) and {(ee[12] / ee[0]) ** (1 / 12):.2f} (exact) per iteration.")
a = plot(F, (48, 26, 380, 212), (0, 25), (-13, 1), range(0, 26, 5), range(-12, 1, 3), "k", "f(x^{(k)}) − p^⋆", True); pb, pe = [p for p in errs(eb) if p[0] <= 25], [p for p in errs(ee) if p[1] > -13]
series(a, pb, "a", r=2.6); series(a, pe, "b", dash=True, r=2.6); a.text((14, pb[14][1]), "backtracking", "ne", "a", dx=4); a.text((6, pe[6][1]), "exact", "sw", "b", dx=-6, dy=4); F.save(S)

# ---------- 9.6 the problem in R^100
P = Hundred(); eb = [v - P.ps for v in P.run(tol=1e-5)[1]]; ee = [v - P.ps for v in P.run(ex=True, tol=1e-5)[1]]; print("R100", len(eb) - 1, len(ee) - 1, eb[0], eb[20], ee[20])
F = Fig("cvx-algorithms-2-r100", 440, 290, "Error against iteration for the gradient method in 100 variables", f"Our own instance with m = 500, n = 100 (start x = 0): {len(eb) - 1} iterations with backtracking and {len(ee) - 1} with exact line search until the error is below 10⁻⁵. The rates in the text are the source’s.")
a = plot(F, (46, 26, 380, 222), (0, 180), (-5, 3), range(0, 181, 30), range(-5, 4, 2), "k", "f(x^{(k)}) − p^⋆", True); series(a, errs(eb)); series(a, errs(ee), "b", dash=True); a.text((95, errs(eb)[95][1]), "backtracking", "ne", "a"); a.text((80, errs(ee)[80][1]), "exact", "sw", "b", dx=-4); F.save(S)

# ---------- 9.7 and 9.8 the effect of a diagonal scaling
z = P.b - P.A @ P.xs; H = (P.A / z[:, None]).T @ (P.A / z[:, None]); it, cd, gs = [], [], np.linspace(-1, 1, 21)
for lg in gs: T = 10 ** (lg * np.arange(100) / 100); it.append(len(P.run(al=.3, be=.7, tol=1e-5, T=T, N=9000)[2])); cd.append(np.linalg.cond(H * T[:, None] * T))
print("scaling", it, np.round(cd)); k = int(np.argmin(it)); assert abs(gs[k]) <= .3 and max(it) < 9000 and it[0] > 5 * it[k] < it[-1]
F = Fig("cvx-algorithms-2-scaling", 640, 265, "Iteration count and condition number against the scaling parameter gamma", f"First: iterations to reach error 10⁻⁵ in our own instance (m = 500, n = 100); {it[k]} at best and {it[-1]} at γ = 10. Second: condition number of the Hessian at the optimum. The two curves have the same shape.", (0, 325))
for x0, y, l, c in ((44, it, "iterations", "a"), (369, cd, "κ(∇^2f̄(x̄^⋆))", "b")):
    a = plot(F, (x0, 28, 262, 192), (-1, 1), (1.5, 3.5), (-1, 0, 1), (2, 3), "γ", l, True, True); series(a, [(float(p), float(np.log10(v))) for p, v in zip(gs, y)], c, r=2.4)
F.save(S)
