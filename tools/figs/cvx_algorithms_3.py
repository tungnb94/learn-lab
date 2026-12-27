"""Figures for cvx-algorithms-3 (steepest descent, Newton's method).   python tools/figs/cvx_algorithms_3.py"""
from cvx_algorithms import *
import scipy.sparse as sp
from scipy.linalg import cho_factor, cho_solve
def hat(a, p, l, at, col):
    """label f + l with a hat drawn over the f"""
    a.math(p, "f" + l, at, col); x, y = a.px(p); x += {"e": 13, "ne": 12}[at]; y += {"e": -10, "ne": -20}[at]; a._add(f'<path class="s-{col}" stroke-width="1.2" d="M{r1(x - 3)} {r1(y + 3)}L{r1(x)} {r1(y)}L{r1(x + 3)} {r1(y + 3)}"/>')


tup = lambda v: tuple(float(t) for t in v)
def ell(a, c, M, col="b", w=1.4, dash=False):
    """boundary of {z : (z - c)' M (z - c) <= 1}"""
    a.ellipse(tup(c), np.linalg.inv(np.linalg.cholesky(M)).T.tolist(), col, False, w, dash)

# ---------- 9.9 and 9.10 normalized steepest descent directions
t = .5; Q = np.array([[math.cos(t), -math.sin(t)], [math.sin(t), math.cos(t)]]); P = Q @ np.diag([1 / 2.3 ** 2, 1 / .95 ** 2]) @ Q.T; G = -np.array([.35, 1.45]); v = -np.linalg.solve(P, G) / math.sqrt(G @ np.linalg.solve(P, G))
B = np.linalg.inv(np.linalg.cholesky(P)).T; assert abs(v @ P @ v - 1) < 1e-9 and all(G @ v <= G @ B @ [math.cos(s), math.sin(s)] + 1e-9 for s in np.linspace(0, 6.3, 200))
F = Fig("cvx-algorithms-3-ellipse", 420, 270, "An ellipse around x, the negative gradient and the steepest descent direction to the boundary")
F.cap = "Of all points of the ellipsoid, the tip of Δx for the P-norm lies farthest along −∇f(x): the dashed supporting line there is orthogonal to ∇f(x)."
a = F.ax((10, 10, 400, 250), (-2.9, 3.1), (-1.75, 2.0)); ell(a, (0, 0), P, "a", 1.8); u = np.array([-G[1], G[0]]) / np.hypot(*G); a.line([tup(v - 2.2 * u), tup(v + 1.7 * u)], "mute", 1.2, True); a.arrow((0, 0), tup(-G), "b", 2); a.arrow((0, 0), tup(v), "a", 2.2); a.dot((0, 0)); a.math((0, 0), "x", "sw"); a.math(tup(-G), "−∇f(x)", "w", "b"); a.math(tup(v * .62), "Δx_{nsd}", "se", "a"); F.save(S)

G = -np.array([1.5, .75]); F = Fig("cvx-algorithms-3-diamond", 420, 270, "The l1 ball around x, the negative gradient and the steepest descent direction to a vertex", "The largest component of −∇f(x) is the first, so the farthest point of the diamond is the vertex x + e₁.")
assert max([(1, 0), (0, 1), (-1, 0), (0, -1)], key=lambda p: -(G @ p)) == (1, 0)
a = F.ax((10, 10, 400, 250), (-1.6, 2.2), (-1.18, 1.18)); a.poly([(1, 0), (0, 1), (-1, 0), (0, -1)], "a", w=1.8); u = np.array([-G[1], G[0]]) / np.hypot(*G); a.line([tup([1, 0] - 1.15 * u), tup([1, 0] + 1.15 * u)], "mute", 1.2, True); a.arrow((0, 0), tup(-G), "b", 2); a.arrow((0, 0), (1, 0), "a", 2.2); a.dot((0, 0)); a.math((0, 0), "x", "sw"); a.math(tup(-G), "−∇f(x)", "n", "b"); a.math((.5, 0), "Δx_{nsd}", "s", "a"); F.save(S)

# ---------- 9.11 to 9.15 two quadratic norms
P1, P2 = np.array([2., 8]), np.array([8., 2]); R = [Tri.run(lambda x, G, D=D: -G / D, N=400) for D in (P1, P2)]; X0, e0 = Tri.run(lambda x, G: -G)
LV = [Tri.f(Tri.x0), 3.2, 2.7]; (Y1, e1), (Y2, e2) = R; assert Y1[1][0] < Y1[0][0] and Y1[1][1] < Y1[0][1] and Y1[2][0] > Tri.xs[0] and abs(Y1[2][1] - Y1[1][1]) < .1 and Y2[1][1] < 0 < Y2[2][1]
F = Fig("cvx-algorithms-3-norms", 700, 300, "Iterates and norm balls of steepest descent in two quadratic norms", "First: P₁, balls wide in x₁. Second: P₂, balls tall in x₂. Dashed: unit norm balls around x⁽⁰⁾ and x⁽¹⁾; own runs from x⁽⁰⁾ = (−1, 1).", (0, 350))
for x0, X, D, l in ((0, Y1, P1, "P_1"), (350, Y2, P2, "P_2")):
    a = F.ax((x0 + 8, 10, 334, 280), (-2.75, 1.75), (-1.65, 1.95))
    for lv in LV: a.line(Tri.level(lv) + Tri.level(lv)[:1], "mute", 1)
    for x in X[:2]: ell(a, x, np.diag(D), "b", 1.6, True)
    a.line(X[:30], "a", 1.7); [a.dot(x, "a", 3) for x in X[:8]]; a.math(X[0], "x^{(0)}", "n", "a"); a.math(X[1], "x^{(1)}", "s" if x0 else "w", "a"); a.math(X[2], "x^{(2)}", "w" if x0 else "e", "a", dx=-12 if x0 else 0); a.math((1.45, 1.6), l, "c", "b", 16)
F.save(S)
F = Fig("cvx-algorithms-3-norms-error", 440, 290, "Error against iteration for the two norms and the gradient method", "Our own runs with α = 0.1, β = 0.7. Dotted markers: the gradient method of the previous lesson from the same start.")
F.cap = "Our own runs from x⁽⁰⁾ = (−1, 1) with α = 0.1, β = 0.7. The dashed curve is the gradient method of the previous lesson."
a = plot(F, (48, 26, 380, 222), (0, 40), (-13, 1), range(0, 41, 10), range(-12, 1, 3), "k", "f(x^{(k)}) − p^⋆", True); cl = lambda e: [p for p in errs(e) if p[0] <= 40 and p[1] > -13]
for e, c, l, k, at, d in ((e1, "a", "P_1", 10, "sw", False), (e0, "mute", "gradient", 21, "ne", True), (e2, "b", "P_2", 28, "ne", False)): p = cl(e); series(a, p, c, dash=d, r=2.4); a.math(p[k], l, at, c)
F.save(S); assert e1[15] < e0[15] < e2[15]
F = Fig("cvx-algorithms-3-transformed", 700, 270, "Level curves after the two changes of coordinates", "The same level curves in the coordinates x̄ = P₁^{1/2}x (first: nearly round) and x̄ = P₂^{1/2}x (second: squashed), each with its own scale.".replace("^{1/2}", "¹ᐟ²"), (0, 350))
for x0, D, l in ((0, P1, "x̄ = P_1^{1/2}x"), (350, P2, "x̄ = P_2^{1/2}x")):
    T = np.sqrt(D); C = [[tup((np.array(p) - Tri.xs) * T) for p in Tri.level(v)] for v in (Tri.f(Tri.x0), 5.2, 3.8, 3, 2.65)]; A = np.array(C[0]); a = F.ax((x0 + 12, 30, 326, 230), (A[:, 0].min(), A[:, 0].max()), (A[:, 1].min(), A[:, 1].max()))
    for c in C: a.line(c + c[:1], "a", 1.4)
    a.dot((0, 0), "c", 3); F.items.append((x0 // 350, f'<text class="t-ink" text-anchor="middle" x="{x0 + 175}" y="18">{mathspan(l)}</text>'))
F.save(S)

# ---------- 9.16 and 9.18 the Newton step in one dimension
f = lambda x: math.exp(x) + math.exp(-1.6 * x) * .5 - .2 * x; f1 = lambda x: math.exp(x) - .8 * math.exp(-1.6 * x) - .2; f2 = lambda x: math.exp(x) + 1.28 * math.exp(-1.6 * x)
x = 1.0; xn = x - f1(x) / f2(x); m = lambda z: f(x) + f1(x) * (z - x) + f2(x) * (z - x) ** 2 / 2; xm = min(np.linspace(-1, 1, 4001), key=f); assert abs(f1(xm)) < 1e-3 and abs(f(xn) - f(xm)) < .1 and all(m(xn) <= m(z) for z in np.linspace(-1, 1, 99))
F = Fig("cvx-algorithms-3-model", 420, 280, "A convex function and its quadratic model touching at x", "The Newton step goes to the minimizer of the dashed parabola; there the true f is almost at its minimum.")
a = F.ax((16, 14, 390, 226), (-.95, 1.35), (.7, 3.6), equal=False); a.axes(xt=[(x, "x"), (xn, "x + Δx_{nt}")], origin=(-.95, .7)); a.curve(f, -.9, 1.28, "a", 2.4); a.curve(m, -.45, 1.33, "b", 1.8, True)
for z in (x, xn): a.line([(z, .7), (z, f(z))], "mute", 1, True)
a.dot((x, f(x))); a.dot((xn, f(xn))); a.math((x, f(x)), "(x, f(x))", "w", dx=-4); a.math((xn, f(xn)), "(x + Δx_{nt}, f(x + Δx_{nt}))", "s", dx=-10, dy=6); a.math((-.72, f(-.72)), "f", "ne", "a"); hat(a, (-.38, m(-.38)), "", "ne", "b"); a.dot((xn, m(xn)), "b"); F.save(S); print("newton1d", xn, xm, f(xn), f(xm), m(xn))
F = Fig("cvx-algorithms-3-derivative", 420, 270, "The derivative of f, its tangent line at x and the zero of the tangent", "The tangent (dashed) crosses zero at x plus the Newton step; f′ itself crosses at the marked minimizer nearby.")
a = F.ax((16, 14, 390, 240), (-.95, 1.35), (-2, 3.4), equal=False); a.axes(xt=[(x, "x")], origin=(-.95, 0)); a.curve(f1, -.52, 1.3, "a", 2.4); tl = lambda z: f1(x) + f2(x) * (z - x); a.line([(xn - .45, tl(xn - .45)), (1.32, tl(1.32))], "b", 1.8, True); a.line([(x, 0), (x, f1(x))], "mute", 1, True)
a.dot((x, f1(x))); a.dot((xn, 0), "b"); a.dot((xm, 0), "a", open=True); a.dot((xn, f1(xn))); a.math((x, f1(x)), "(x, f'(x))", "w", dx=-4); a.math((xn, 0), "x + Δx_{nt}", "se", "b", dy=2); a.math((xn, f1(xn)), "(x + Δx_{nt}, f'(x + Δx_{nt}))", "nw", dx=6, dy=-8); a.math((-.5, f1(-.5)), "f'", "e", "a"); hat(a, (xn - .4, tl(xn - .4)), "'", "e", "b"); a.math((-.95, 0), "0", "w", "mute", 11.5, dx=6, dy=-8); F.save(S)

# ---------- 9.17 the Hessian ellipsoid
w = np.array([.55, .2]); M = Q @ np.diag([.2, 2.0]) @ Q.T; q = lambda p: p @ M @ p / 2 + .2 * math.exp(w @ p)
def grad(p): k = .2 * math.exp(w @ p); return M @ p + k * w, M + k * np.outer(w, w)
z = np.zeros(2)
for _ in range(20): g, H = grad(z); z = z - np.linalg.solve(H, g)
def lev(v):
    out = []
    for s in np.linspace(0, 2 * math.pi, 120, endpoint=False):
        u = np.array([math.cos(s), math.sin(s)]); lo, hi = 0, 30
        for _ in range(40): mid = (lo + hi) / 2; lo, hi = (mid, hi) if q(z + mid * u) < v else (lo, mid)
        out.append(tup(z + lo * u))
    return out
p = z + Q @ [3.1, .85]; g, H = grad(p); nt = -np.linalg.solve(H, g); lam = math.sqrt(-g @ nt); nsd = nt / lam; print("hess", z, nt, lam, g)
F = Fig("cvx-algorithms-3-hessian-ball", 440, 300, "Dashed level curves, the Hessian ellipsoid at x and three directions", "The negative gradient is orthogonal to the level curve through x; the Newton step lies along the steepest descent direction for the Hessian norm. The open circle is the minimizer.")
a = F.ax((10, 10, 420, 280), (-3.2, 3.8), (-1.7, 3.0)); a.clip()
for v in (q(z) + .22 * (q(p) - q(z)), q(p), q(p) * 1.45): L = lev(v); a.line(L + L[:1], "mute", 1.1, True)
ell(a, p, H, "a", 1.8); a.clip(False); gn = -g / np.hypot(*g); a.arrow(tup(p), tup(p + 1.5 * gn), "b", 2); a.arrow(tup(p), tup(p + nt), "g", 2); a.arrow(tup(p), tup(p + nsd), "a", 2.4); a.dot(tup(p)); a.dot(tup(z), "c", open=True); a.math(tup(p), "x", "ne"); a.math(tup(p + 1.5 * gn), "−∇f(x)", "e", "b", dy=-14); a.math(tup(p + nsd), "x + Δx_{nsd}", "w", "a", dx=-13, dy=1); a.math(tup(p + nt), "x + Δx_{nt}", "w", "g"); F.save(S)

# ---------- 9.19 and 9.20 Newton in the plane
X, e = Tri.run(lambda x, G: -np.linalg.solve(Tri.H(x), G)); print("newton2d", e); assert len(X) == 7 and 1e-12 < e[5] < 1e-11 and e[6] < 1e-14; print("levels", [Tri.f(x) for x in (*Y1[1:3], *Y2[1:3])])
F = Fig("cvx-algorithms-3-newton2d", 420, 300, "Newton iterates with the Hessian ellipsoids at the first two points", "Our own run from x⁽⁰⁾ = (−1, 1). Dashed: the ellipsoids of the Hessian norm at x⁽⁰⁾ and x⁽¹⁾.")
a = F.ax((10, 10, 400, 280), (-2.75, 1.7), (-1.55, 1.6))
for lv in (Tri.f(Tri.x0), 6.2, 4.4, 3.3): a.line(Tri.level(lv) + Tri.level(lv)[:1], "mute", 1.1)
for y in X[:2]: ell(a, y, Tri.H(y), "b", 1.6, True)
a.line(X, "a", 1.8); [a.dot(y, "a", 3) for y in X]; a.math(X[0], "x^{(0)}", "n", "a", dy=-14); a.math(X[1], "x^{(1)}", "ne", "a", dx=8, dy=-6); F.save(S)
F = Fig("cvx-algorithms-3-newton2d-error", 440, 280, "Error of Newton's method against iteration, bending downward", f"Our own run: five iterations to an error of 10⁻¹¹, one more to the floating-point limit (not drawn). The digits of accuracy double at the end. The numbers in the text are the source’s.")
a = plot(F, (48, 26, 380, 212), (0, 6), (-15, 1), range(7), range(-15, 1, 3), "k", "f(x^{(k)}) − p^⋆", True); series(a, errs(e, 1e-15), r=3.4); F.save(S)

# ---------- 9.21 and 9.22 Newton in R^100
P = Hundred(); tb = P.run(nt=True, al=.01)[2]; eb = [P.err(x) for x in P.X]; te = P.run(nt=True, ex=True)[2]; ee = [P.err(x) for x in P.X]; print("newton100", eb, tb, ee, te)
F = Fig("cvx-algorithms-3-newton100", 440, 280, "Newton error against iteration for backtracking and exact line search in 100 variables", "The instance of the previous lesson (m = 500, n = 100, start x = 0). The two line searches stay close together; here the exact one saves no iteration. The iteration counts in the text are the source’s.")
a = plot(F, (48, 26, 380, 212), (0, 8), (-16, 3), range(9), range(-15, 4, 3), "k", "f(x^{(k)}) − p^⋆", True); pb, pe = errs(eb), errs(ee); series(a, pb, r=3.2); series(a, pe, "b", dash=True, r=3.2); a.text(pb[4], "backtracking", "sw", "a"); a.text(pe[4], "exact", "ne", "b"); F.save(S)
F = Fig("cvx-algorithms-3-steps", 440, 260, "Step sizes of the two line searches at each Newton iteration", "Backtracking settles at the full step t = 1; the exact steps overshoot 1 before settling there. Own instance; the values in the text are the source’s.")
a = plot(F, (40, 26, 388, 192), (0, 8), (0, 2), range(9), (0, .5, 1, 1.5, 2), "k", "step size t^{(k)}"); n = 7; series(a, list(enumerate(tb[:n])), r=3.2); series(a, list(enumerate(te[:n])), "b", dash=True, r=3.2); a.text((1, tb[1]), "backtracking", "se", "a"); a.text((3, te[3]), "exact", "n", "b"); assert tb[2:n] == [1] * (n - 2) and max(te) > 1.4; F.save(S)

# ---------- 9.23 a larger sparse problem (n = 2000 instead of 10000)
r = np.random.default_rng(3); n, m = 2000, 20000; A = sp.random(m, n, 5 / n, "csr", random_state=r, data_rvs=lambda k: r.standard_normal(k)); b = r.uniform(0, 1, m) ** 3 + 1e-4; x = np.zeros(n); fs = []; ts = []
def val(x): z = b - A @ x; return np.inf if z.min() <= 0 or abs(x).max() >= 1 else -np.log1p(-x * x).sum() - np.log(z).sum()
for k in range(40):
    z = b - A @ x; g = 2 * x / (1 - x * x) + A.T @ (1 / z); B = sp.diags(1 / z) @ A; H = (B.T @ B).toarray(); H[np.diag_indices(n)] += 2 * (1 + x * x) / (1 - x * x) ** 2; dx = -cho_solve(cho_factor(H), g); fs.append(val(x))
    if -(g @ dx) < 1e-13: break
    rr = -(A @ dx) / z; D = lambda h: np.inf if abs(x + h * dx).max() >= 1 else logsum(h * rr) - (np.log1p(-(x + h * dx) ** 2) - np.log1p(-x * x)).sum(); h = backtrack(D, g @ dx, .01, .5); ts.append(h); x = x + h * dx
e = [v - fs[-1] for v in fs]; print("large", len(ts), e, ts)
F = Fig("cvx-algorithms-3-large", 440, 280, "Newton error against iteration for a large sparse problem", "")
F.cap = f"Our own, smaller run: n = 2000 variables, m = 20000 terms, sparse aᵢ, start x = 0; {len(ts)} iterations. The sizes and counts in the text are the source’s."
a = plot(F, (48, 26, 380, 212), (0, len(ts)), (-12, 5), range(0, len(ts) + 1, 2), range(-12, 5, 4), "k", "f(x^{(k)}) − p^⋆", True); series(a, errs(e, 1e-12), r=2.8); F.save(S)
