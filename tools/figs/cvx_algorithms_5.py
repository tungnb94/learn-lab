"""Figures for cvx-algorithms-5 (equality constrained Newton).   python tools/figs/cvx_algorithms_5.py"""
from cvx_algorithms import *
norm = np.linalg.norm


def infeasible(A, b, x, nu, al, be, N=60, tol=1e-11):
    """infeasible start Newton for -sum log x subject to Ax = b: lists of |r_pri|, |r_dual| and the steps"""
    rp, rd, T = [], [], []; res = lambda x, nu: (A @ x - b, A.T @ nu - 1 / x)
    for _ in range(N + 1):
        p, d = res(x, nu); rp.append(norm(p)); rd.append(norm(d)); r = math.hypot(rp[-1], rd[-1])
        if r < tol or len(T) == N: break
        B = A * x; w = np.linalg.solve(B @ B.T, 2 * (A @ x) - b); dx = x - x * x * (A.T @ w); dn = w - nu; t = 1.0
        while (x + t * dx).min() <= 0: t *= be
        while math.hypot(*map(norm, res(x + t * dx, nu + t * dn))) > (1 - al * t) * r:
            t *= be
            if t < 1e-12: return rp, rd, T
        x, nu = x + t * dx, nu + t * dn; T.append(t)
    return rp, rd, T


def data(r, p, n, scale=1.0, feasible=True):
    """b = A z with z uniform on [0, scale]; the first row of A is positive, so sum log x is bounded above on Ax = b, x > 0.
    A negative b_1 then makes the problem infeasible"""
    A = r.standard_normal((p, n)); A[0] = abs(A[0]); z = scale * r.uniform(0, 1, n); b = A @ z
    if not feasible: b[0] = -b[0]
    return A, b, z


# ---------- 10.1 to 10.4 infeasible start Newton, p = 50, n = 100
A, b, _ = data(np.random.default_rng(1), 50, 100, .1); rp, rd, T = infeasible(A, b, np.ones(100), np.zeros(50), .01, .5); K = T.index(1.0); print("10.1", T, rp, rd)
assert set(T[K:]) == {1.0} and rp[K + 1] < 1e-11 < rp[K]
def two(name, alt, cap, rp, rd, T, y, yt, logy, n, xt, lab, ty, tt):
    F = Fig(name, 640, 290, alt, cap, (0, 325)); g = (lambda v: errs(v, 1e-15)) if logy else (lambda v: list(enumerate(v)))
    a = plot(F, (46, 28, 262, 218), (0, n), y, xt, yt, "iteration number", "‖r_{pri}‖_2, ‖r_{dual}‖_2", logy); P, D = [q for q in g(rp) if q[0] <= n], [q for q in g(rd) if q[0] <= n]; r = 2.8 if n < 15 else 0; series(a, P, "a", r=r); series(a, D, "b", dash=True, r=r)
    for (k, at), Q, c, l in zip(lab, (P, D), "ab", ("‖r_{pri}‖_2", "‖r_{dual}‖_2")): a.math(Q[k], l, at, c, dy=-3 if at[0] == "n" else 3)
    a = plot(F, (367, 28, 262, 218), (0, n), ty, xt, tt, "iteration number", "step length t"); series(a, [(k + 1, t) for k, t in enumerate(T[:n])], "a", 1.4, r=2.8); F.save(S)
two("cvx-algorithms-5-infeasible-start", "Primal and dual residuals and step lengths of the infeasible start Newton method", f"Our own instance with n = 100, p = 50. The first full step is taken in iteration {K + 1}; from then on the primal residual is zero up to rounding. The numbers in the text are the source’s.", rp, rd, T, (-15, 3), range(-15, 4, 3), True, len(T), range(0, len(T) + 1, 2), ((6, "sw"), (6, "ne")), (0, 1.1), (0, .25, .5, .75, 1))
A, b, _ = data(np.random.default_rng(6), 50, 100, 1, False); rp, rd, T = infeasible(A, b, np.ones(100), np.zeros(50), .01, .5, 30); print("10.3", T, rp[::5], rd[::5]); assert max(T) < 1 and min(rp) > 10 and rp[-1] < rp[5]
two("cvx-algorithms-5-noconverge", "Residuals that level off and step lengths that shrink towards zero for an infeasible problem", "Our own infeasible instance with n = 100, p = 50: the residuals level off above zero and no full step is ever taken. The numbers in the text are the source’s.", rp, rd, T, (0, 125), (0, 25, 50, 75, 100, 125), False, 30, range(0, 31, 10), ((14, "n"), (14, "s")), (0, .3), (0, .1, .2, .3))

# ---------- 10.5 a convex-concave game in R^100 x R^100
r = np.random.default_rng(1); n = 100; A = r.standard_normal((n, n)); b, c = r.standard_normal(n), r.standard_normal(n); I = np.eye(n); z = np.zeros(2 * n); R = []; T = []
def grad(z): u, v = z[:n], z[n:]; return np.r_[A @ v + b + 2 * u / (1 - u @ u), A.T @ u + c - 2 * v / (1 - v @ v)]
def ok(y, t): return max(y[:n] @ y[:n], y[n:] @ y[n:]) < 1 and norm(grad(y)) <= (1 - .01 * t) * R[-1]
while True:
    G = grad(z); R.append(norm(G))
    if R[-1] < 1e-11: break
    u, v = z[:n], z[n:]; p, q = 1 - u @ u, 1 - v @ v; dz = -np.linalg.solve(np.block([[2 / p * I + 4 / p ** 2 * np.outer(u, u), A], [A.T, -2 / q * I - 4 / q ** 2 * np.outer(v, v)]]), G); t = 1.0
    while not ok(z + t * dz, t): t *= .5
    z = z + t * dz; T.append(t)
print("10.5", R, T)
F = Fig("cvx-algorithms-5-game", 440, 280, "Norm of the gradient of the payoff against iteration", f"Our own random game: steps t = {', '.join(f'{t:g}' for t in T[:3])} and then t = 1, with quadratic convergence at the end. The numbers in the text are the source’s.")
a = plot(F, (48, 26, 380, 212), (0, len(R) - 1), (-15, 2), range(len(R)), range(-15, 2, 3), "iteration number", "‖∇f(u, v)‖_2", True); series(a, errs(R, 1e-15), r=3.2); F.save(S)

# ---------- 10.6 to 10.8 three methods for centering, p = 100, n = 500
p, n = 100, 500; r = np.random.default_rng(1); A, b, z = data(r, p, n); slack = 1e-12   # allowance for rounding in the line search
def weighted(om, x):
    """a feasible starting point: the minimizer of -sum om_i log x_i over Ax = b"""
    for _ in range(200):
        D = x * x / om; w = np.linalg.solve((A * D) @ A.T, b - A @ x + A @ x); dx = x - D * (A.T @ w); q = dx / x; l2 = om @ (q * q)
        if l2 < 1e-9: break
        t = 1.0
        while (t * q).min() <= -1 or -(om @ np.log1p(t * q)) > -.1 * t * l2 + 1e-10: t *= .5
        x = x + t * dx
    return x


def primal(x):
    F = [0.0]
    while True:
        B = A * x; M = B @ B.T; dx = x - x * x * (A.T @ np.linalg.solve(M, A @ x)); dx -= x * x * (A.T @ np.linalg.solve(M, A @ dx)); q = dx / x; l2 = q @ q
        if l2 < 1e-13: return x, np.array(F) - F[-1]
        t = backtrack(lambda s: logsum(s * q) - slack, -l2, .1, .5); x = x + t * dx; F.append(F[-1] + logsum(t * q))


def dual(nu):
    G = [0.0]
    while True:
        y = 1 / (A.T @ nu); B = A * y; g = A @ y - b; d = np.linalg.solve(B @ B.T, g); q = y * (A.T @ d); k = b @ d; l2 = g @ d
        if l2 < 1e-13: return nu, G[-1] - np.array(G)
        t = backtrack(lambda s: s * k + logsum(s * q) - slack, -l2, .1, .5); nu = nu + t * d; G.append(G[-1] - t * k - logsum(t * q))


XS = [z] + [weighted(np.exp(s * r.standard_normal(n)), z) for s in (1.2, 1.6, 2.4)]; assert all(x.min() > 0 and norm(A @ x - b) < 1e-7 for x in XS); PR = [primal(x) for x in XS]; xo = PR[0][0]
e1 = np.zeros(p); e1[0] = n / b[0]; NU = [e1]
for f in (.1, .2, .4): d = r.standard_normal(p); NU.append(e1 + f * d / (-(A.T @ d) / (A.T @ e1)).max())
DU = [dual(v) for v in NU]; go = -b @ DU[0][0] + np.log(A.T @ DU[0][0]).sum() + n; assert abs(go + np.log(xo).sum()) < 1e-6; print("p* =", go)   # strong duality
IN = [infeasible(A, b, s * r.uniform(0, 1, n), np.zeros(p), .1, .5, 80, 1e-9) for s in (.1, 1, 10, 1000)]
for name, ylab, C, lo, hi, step, alt, cap in (
    ("primal", "f(x^{(k)}) − p^⋆", [e for _, e in PR], -11, 4, 3, "Error of the primal Newton method for four starting points", "Our own instance (p = 100, n = 500), four feasible starting points."),
    ("dual", "p^⋆ − g(ν^{(k)})", [e for _, e in DU], -11, 4, 3, "Dual error of Newton on the dual for four starting points", "The same instance, four dual feasible starting points. Here the dual method is only slightly faster than the primal one; the factor of two or three in the text is the source’s."),
    ("residual", "‖r(x^{(k)}, ν^{(k)})‖_2", [[math.hypot(*q) for q in zip(u, v)] for u, v, _ in IN], -13, 6, 3, "Residual norm of the infeasible start method for four starting points", "The same instance, four starting points x⁽⁰⁾ ≻ 0 of very different sizes, ν⁽⁰⁾ = 0.")):
    ks = sorted(len(c) - 1 for c in C); print(name, ks, [["%.0e" % v for v in c] for c in C]); F = Fig("cvx-algorithms-5-" + name, 440, 290, alt, cap + f" The method stops after {ks[0]} to {ks[-1]} iterations here; the counts in the text are the source’s.")
    a = plot(F, (48, 26, 380, 222), (0, 20), (lo, hi), range(0, 21, 5), range(lo + (2 if lo == -11 else 1), hi + 1, step), "k", ylab, True)
    for c, col, d in zip(C, ("a", "b", "g", "c"), (False, True, False, True)): series(a, [q for q in errs(c, 10 ** lo) if q[0] <= 20], col, 1.6, d, 2.4)
    F.save(S)
