"""Figures for the module cvx-algorithms: one script per lesson, cvx_algorithms_2.py ... cvx_algorithms_8.py (lesson 1 describes no picture).
python tools/figs/cvx_algorithms.py          runs all of them (about five minutes)
python tools/figs/cvx_algorithms_6.py        runs one lesson (under a minute; lesson 7 about two)
This file also holds what they share: plot helpers, line searches, Newton's method and the barrier method."""
from figlib import *
import numpy as np
S = "convex-opt"
neg = lambda k: f"{k}".replace("-", "−")
ten = lambda k: "1" if k == 0 else "10" if k == 1 else "10^{" + neg(k) + "}"


def grid(a, p, q): a._add(f'<path class="s-mute" stroke-width="1" opacity=".22" d="{a._d([p, q])}"/>')


def plot(F, box, x, y, xt, yt, xl="", yl="", logy=False, logx=False):
    """axis box with ticks and a light grid. With logy/logx the ranges, ticks and data are exponents of ten.
    box is the plotting area itself: leave about 42 px on the left, 38 below and 22 above for ticks and labels."""
    a = F.ax(box, x, y, equal=False); lab = lambda t, lg: t if isinstance(t, tuple) else (t, ten(t) if lg else neg(f"{t:g}"))
    for t in xt: v, l = lab(t, logx); grid(a, (v, y[0]), (v, y[1])); a.math((v, y[0]), l, "s", "mute", 11.5)
    for t in yt: v, l = lab(t, logy); grid(a, (x[0], v), (x[1], v)); a.math((x[0], v), l, "w", "mute", 11.5, dx=3)
    a.line([(x[0], y[1]), (x[0], y[0]), (x[1], y[0])], "mute", 1.1)
    if xl: a.math(((x[0] + x[1]) / 2, y[0]), xl, "s", "mute", 12.5, dy=17)
    if yl: a.math((x[0], y[1]), yl, "n", "mute", 12.5, dx=9, dy=0); a.F.items[-1] = (a.pan, a.F.items[-1][1].replace('text-anchor="middle"', 'text-anchor="start"'))
    return a


def errs(e, floor=1e-16):
    """(k, log10 e_k) up to the first value at or below the floor"""
    out = []
    for k, v in enumerate(e):
        if not v > floor: break
        out.append((k, float(np.log10(v))))
    return out


def series(a, pts, col="a", w=1.8, dash=False, r=0, open=False):
    a.line(pts, col, w, dash)
    if r: [a.dot(p, col, r, open) for p in pts]


def backtrack(delta, slope, al, be, s=1.0):
    """largest s = be^k with delta(s) <= al s slope; delta(s) = f(x + s d) - f(x), inf or nan outside the domain"""
    while not delta(s) <= al * s * slope:
        s *= be
        if s < 1e-14: raise RuntimeError("line search failed")
    return s


def exact(dphi, hi=1.0):
    """zero of the increasing function dphi on [0, inf); dphi is inf or nan outside the domain"""
    lo = 0.0
    while dphi(hi) < 0: lo, hi = hi, 2 * hi
    for _ in range(80):
        m = (lo + hi) / 2
        if dphi(m) < 0: lo = m
        else: hi = m
    return lo


def logsum(r):
    """-sum log(1 + r), inf if some 1 + r <= 0"""
    return np.inf if r.min() <= -1 else -np.log1p(r).sum()


def newton(P, x, t, al=.01, be=.5, tol=1e-5, stop=None, maxit=200):
    """minimize t f0 + phi; P.local(x, t) returns (dx, lambda^2, delta). Returns (x, number of Newton steps)"""
    for k in range(maxit):
        dx, l2, delta = P.local(x, t)
        if l2 / 2 <= tol: return x, k
        x = x + backtrack(delta, -l2, al, be) * dx
        if stop and stop(x): return x, k + 1
    raise RuntimeError("no convergence")


def barrier(P, x, t0, mu, eps=None, outer=None):
    """barrier method from a point x on the central path at t0: [(Newton steps so far, duality gap)], a staircase"""
    t, n, G = t0, 0, [(0, P.theta / t0)]
    while (P.theta / t >= eps) if outer is None else (len(G) <= outer):
        t *= mu; x, k = newton(P, x, t); n += k; G.append((n, P.theta / t))
    return G


def stairs(G):
    out = [(G[0][0], np.log10(G[0][1]))]
    for (n0, g0), (n1, g1) in zip(G, G[1:]): out += [(n1, np.log10(g0)), (n1, np.log10(g1))]
    return [(float(a), float(b)) for a, b in out]


class LPineq:
    """minimize c'x subject to Ax <= b"""
    def __init__(s, A, b, c): s.A, s.b, s.c, s.theta = A, b, c, len(b)
    def local(s, x, t):
        d = 1 / (s.b - s.A @ x); g = t * s.c + s.A.T @ d; B = s.A * d[:, None]; dx = -np.linalg.solve(B.T @ B, g); r = -d * (s.A @ dx); k = t * (s.c @ dx)
        return dx, -g @ dx, lambda h: h * k + logsum(h * r)


def random_lp(rng, m=100, n=50):
    """strictly primal feasible at a random point, strictly dual feasible at a random z > 0"""
    A = rng.standard_normal((m, n)); x0 = rng.standard_normal(n); return LPineq(A, A @ x0 + rng.uniform(0, 1, m) * 2, -A.T @ rng.uniform(0, 1, m)), x0


class LPstd:
    """minimize c'x subject to Ax = b, x >= 0"""
    def __init__(s, A, b, c): s.A, s.b, s.c, s.theta = A, b, c, len(c)
    def local(s, x, t):
        g = t * s.c - 1 / x; B = s.A * x; w = np.linalg.solve(B @ B.T, -B @ (x * g)); dx = -x * x * (g + s.A.T @ w); r = dx / x; k = r.sum() - r @ r   # = t c'dx when A dx = 0, without the rounding error of A dx
        return dx, r @ r, lambda h: h * k + logsum(h * r)


def family_lp(rng, m):
    n = 2 * m; A = rng.standard_normal((m, n)); x0 = rng.uniform(0, 1, n); return LPstd(A, A @ x0, A.T @ rng.standard_normal(m) + rng.uniform(0, 1, n)), x0


class GP:
    """convex form geometric program: minimize lse(A0 x + b0) subject to lse(Ai x + bi) <= 0; A is (m + 1, K, n)"""
    def __init__(s, A, b): s.A, s.b, s.theta = A, b, len(b) - 1
    def val(s, x): y = s.A @ x + s.b; M = y.max(1); return M + np.log(np.exp(y - M[:, None]).sum(1))
    def parts(s, x):
        y = s.A @ x + s.b; p = np.exp(y - y.max(1)[:, None]); p /= p.sum(1)[:, None]; g = np.einsum("ik,ikn->in", p, s.A); return s.val(x), p, g
    def hess(s, p, g, w):
        """sum_i w_i (Hessian of f_i)"""
        B = s.A * np.sqrt(p * w[:, None])[:, :, None]; B = B.reshape(-1, B.shape[2]); return B.T @ B - (g * w[:, None]).T @ g
    def local(s, x, t):
        f, p, g = s.parts(x); d = -1 / f[1:]; w = np.r_[t, d]; G = w @ g; B = g[1:] * d[:, None]; dx = -np.linalg.solve(s.hess(p, g, w) + B.T @ B, G)
        def delta(h):
            q = s.val(x + h * dx); return np.inf if q[1:].max() >= 0 else t * (q[0] - f[0]) - np.log(q[1:] / f[1:]).sum()
        return dx, -G @ dx, delta


def random_gp(rng, n=50, m=100, K=5):
    """x = 0 is strictly feasible; the objective is shifted so that 0 minimizes the Lagrangian for a random lambda > 0"""
    A = rng.standard_normal((m + 1, K, n)); b = rng.standard_normal((m + 1, K)); b[1:] -= (np.log(np.exp(b[1:]).sum(1)) + rng.uniform(0, 1, m) + .1)[:, None]
    P = GP(A, b); g = P.parts(np.zeros(n))[2]; A[0] -= g[0] + rng.uniform(0, 1, m) @ g[1:]; return P, np.zeros(n)


# ---------- the two test problems of lessons 2 and 3
class Tri:
    """f(x) = exp(x1 + 3 x2 - 0.1) + exp(x1 - 3 x2 - 0.1) + exp(-x1 - 0.1), formula (9.20)"""
    E = np.array([[1, 3.], [1, -3], [-1, 0]]); xs = np.array([-np.log(2) / 2, 0]); ps = 2 * np.sqrt(2) * np.exp(-.1); x0 = np.array([-1., 1])
    @classmethod
    def f(c, x): return np.exp(c.E @ x - .1).sum()
    @classmethod
    def g(c, x): return c.E.T @ np.exp(c.E @ x - .1)
    @classmethod
    def H(c, x): return (c.E.T * np.exp(c.E @ x - .1)) @ c.E
    @classmethod
    def run(c, direction, ex=False, al=.1, be=.7, N=60, floor=2e-14):
        """iterates and errors of a descent method with direction(x, gradient)"""
        X = [c.x0]
        for _ in range(N):
            x = X[-1]; G = c.g(x)
            if c.f(x) - c.ps < floor: break
            d = direction(x, G); s = exact(lambda h: c.g(x + h * d) @ d) if ex else backtrack(lambda h: c.f(x + h * d) - c.f(x), G @ d, al, be); X.append(x + s * d)
        e = [c.f(x) - c.ps for x in X]; assert all(q < p for p, q in zip(e, e[1:])); return np.array(X), e
    @classmethod
    def level(c, v, n=140):
        """points of the level curve f = v, found along rays from the minimizer"""
        out = []
        for i in range(n):
            u = np.array([math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)]); lo, hi = 0, 9
            for _ in range(40): m = (lo + hi) / 2; lo, hi = (m, hi) if c.f(c.xs + m * u) < v else (lo, m)
            out.append(tuple(c.xs + lo * u))
        return out


class Hundred:
    """f(x) = c'x - sum log(b - Ax) in R^100 with 500 terms, formula (9.21); start x = 0"""
    def __init__(s, seed=2, m=500, n=100): r = np.random.default_rng(seed); s.A = r.standard_normal((m, n)); s.c = 30 * r.standard_normal(n); s.b = r.uniform(.1, 1, m); s.n = n; s.xs = s.run(nt=True, al=.01)[0]; s.ps = s.f(s.xs)
    def err(s, x):
        """f(x) - p* without cancellation: c = -A'(1/z*) at the optimum, so the difference is sum r - log(1 + r)"""
        r = -(s.A @ (x - s.xs)) / (s.b - s.A @ s.xs); return (r - np.log1p(r)).sum()
    def f(s, x): return s.c @ x - np.log(s.b - s.A @ x).sum()
    def run(s, nt=False, ex=False, al=.1, be=.5, N=5000, tol=0.0, T=None):
        """returns the last point, the values f(x_k) and the steps; T: diagonal scaling x = T xbar, gradient method in xbar"""
        x = np.zeros(s.n); F, t = [s.f(x)], []; s.X = [x]
        while len(t) < N:
            z = s.b - s.A @ x; G = s.c + s.A.T @ (1 / z)
            if nt: B = s.A / z[:, None]; dx = -np.linalg.solve(B.T @ B, G)
            else: dx = -G if T is None else -T * T * G
            if -(G @ dx) < 1e-20 or (tol and F[-1] - s.ps < tol): break
            r = -(s.A @ dx) / z; k = s.c @ dx
            try: h = exact(lambda h: k - (r / (1 + h * r)).sum() if (1 + h * r).min() > 0 else np.inf) if ex else backtrack(lambda h: h * k + logsum(h * r), G @ dx, al, be)
            except RuntimeError: break
            x = x + h * dx; F.append(s.f(x)); t.append(h); s.X.append(x)
        return x, F, t


if __name__ == "__main__":
    import subprocess, sys
    for k in range(2, 9): print("lesson", k, flush=True); subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), f"cvx_algorithms_{k}.py")], check=True)
