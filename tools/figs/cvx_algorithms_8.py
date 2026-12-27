"""Figures for cvx-algorithms-8 (primal-dual interior-point method).   python tools/figs/cvx_algorithms_8.py"""
from cvx_algorithms import *
from cvx_algorithms_6 import bars
norm = np.linalg.norm; AL, BE, MU, EPS = .01, .5, 10, 1e-8


def smax(l, dl): return min(1.0, (-l[dl < 0] / dl[dl < 0]).min()) if (dl < 0).any() else 1.0


def pd_ineq(fun, solve, x, l, N=100):
    """primal-dual method without equality constraints. fun(x) = (grad f0, f, Df); solve(x, l, t) = dx. Returns (surrogate gap, |r_dual|) per iteration"""
    out = []
    for _ in range(N):
        g, f, D = fun(x); eta = -f @ l; rd = g + D.T @ l; out.append((eta, norm(rd)))
        if eta <= EPS and out[-1][1] <= EPS: return out
        t = MU * len(l) / eta; rt = lambda g, f, D, l: math.hypot(norm(g + D.T @ l), norm(-l * f - 1 / t)); dx = solve(x, l, t, g, f, D); rc = -l * f - 1 / t; dl = (-l * (D @ dx) + rc) / f; s = .99 * smax(l, dl); r0 = rt(g, f, D, l)
        while fun(x + s * dx)[1].max() >= 0: s *= BE
        while rt(*fun(x + s * dx), l + s * dl) > (1 - AL * s) * r0:
            s *= BE
            if s < 1e-12: return out
        x, l = x + s * dx, l + s * dl
    raise RuntimeError


def pd_std(P, N=100):
    """standard form LP from x = 1, lambda = 1, nu = 0; returns the number of iterations"""
    A, b, c = P.A, P.b, P.c; x, l, nu = np.ones(len(c)), np.ones(len(c)), np.zeros(len(b))
    for k in range(N):
        rd, rp, eta = c - l + A.T @ nu, A @ x - b, x @ l
        if max(norm(rd), norm(rp), eta) <= EPS: return k
        t = MU * len(c) / eta; w = x / l; g = rd + l - 1 / (t * x); dn = np.linalg.solve((A * w) @ A.T, rp - A @ (w * g)); dx = -w * (g + A.T @ dn); dl = 1 / (t * x) - l - l * dx / x
        res = lambda x, l, nu: math.sqrt(norm(c - l + A.T @ nu) ** 2 + norm(l * x - 1 / t) ** 2 + norm(A @ x - b) ** 2); r0 = res(x, l, nu); s = .99 * smax(l, dl)
        while (x + s * dx).min() <= 0: s *= BE
        while res(x + s * dx, l + s * dl, nu + s * dn) > (1 - AL * s) * r0 + 1e-13: s *= BE
        x, l, nu = x + s * dx, l + s * dl, nu + s * dn
    raise RuntimeError


def show(name, H, alt, cap):
    n = len(H) - 1; F = Fig(name, 640, 290, alt, cap, (0, 325)); xm = max(20, 5 * math.ceil(n / 5))
    for o, j, l, lo in ((46, 0, "surrogate gap", -10), (371, 1, "r_{feas}", -15)):
        a = plot(F, (o, 28, 260, 214), (0, xm), (lo - 1, 5), range(0, xm + 1, 5), range(lo, 6, 5), "iteration number", l, True); series(a, [(k, float(np.log10(max(h[j], 10.0 ** (lo - .9))))) for k, h in enumerate(H)], r=2.8)
    F.save(S)


if __name__ == "__main__":
    # ---------- 11.21 and 11.22
    r = np.random.default_rng(2); P, x = random_lp(r); H = pd_ineq(lambda x: (P.c, P.A @ x - P.b, P.A), lambda x, l, t, g, f, D: -np.linalg.solve((D.T * (l / -f)) @ D, g + D.T @ (1 / (-t * f))), x, 1 / (P.b - P.A @ x)); print("LP", len(H) - 1, ["%.0e %.0e" % h for h in H]); assert abs(H[0][0] - 100) < 1e-9
    k0 = next(k for k, h in enumerate(H) if h[1] < 1e-11)
    show("cvx-algorithms-8-pd", H, "Surrogate duality gap and residual norm of the primal-dual method on a small LP", f"Own run on a random LP with m = 100, n = 50: {len(H) - 1} iterations to a gap below 10⁻⁸; the residual drops to rounding level at iteration {k0}. The counts in the text are the source’s.")
    P, x = random_gp(np.random.default_rng(1))
    def fun(x): f, _, g = P.parts(x); return g[0], f[1:], g[1:]
    def step(x, l, t, g, f, D): _, p, G = P.parts(x); return -np.linalg.solve(P.hess(p, G, np.r_[1, l]) + (D.T * (l / -f)) @ D, g + D.T @ (1 / (-t * f)))
    H = pd_ineq(fun, step, x, -1 / fun(x)[1]); print("GP", len(H) - 1, ["%.0e %.0e" % h for h in H])
    show("cvx-algorithms-8-gp", H, "Surrogate duality gap and residual norm of the primal-dual method on a small GP", f"Own run on a random GP with m = 100, n = 50 and five terms per function: {len(H) - 1} iterations. The counts in the text are the source’s.")
    # ---------- 11.23
    sizes = [int(round(v)) for v in np.geomspace(10, 1000, 10)]; r = np.random.default_rng(7); C = [[pd_std(family_lp(r, m)[0]) for _ in range(100 if m < 100 else 30 if m < 300 else 8)] for m in sizes]; mean, sd = [np.mean(c) for c in C], [np.std(c) for c in C]; print(sizes, np.round(mean, 1), np.round(sd, 1)); assert mean[0] < mean[-1]
    F = Fig("cvx-algorithms-8-family", 440, 290, "Mean number of primal-dual iterations against problem size with error bars", f"Own smaller experiment: 10 sizes, 100 random LPs each for m < 100, 30 for m < 300 and 8 above; bars show one standard deviation. The mean goes from {mean[0]:.0f} to {mean[-1]:.0f}. The counts in the text are the source’s.")
    a = plot(F, (44, 26, 380, 222), (.9, 3.1), (0, 50), (1, 2, 3), range(0, 51, 10), "m", "iterations", logx=True); bars(a, sizes, mean, sd); F.save(S)
