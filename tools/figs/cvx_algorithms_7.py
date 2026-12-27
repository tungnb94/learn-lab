"""Figures for cvx-algorithms-7 (complexity of the barrier method, generalized inequalities).   python tools/figs/cvx_algorithms_7.py"""
from cvx_algorithms import *
from cvx_algorithms_6 import bars
from scipy.linalg.lapack import dpotrf, dpotri, dpotrs


class SOCP:
    """minimize f'x subject to |A_i x + b_i| <= c_i'x + d_i"""
    def __init__(s, A, b, C, d, f): s.A, s.b, s.C, s.d, s.f, s.theta = A, b, C, d, f, 2 * len(d)
    def local(s, x, t):
        U = s.A @ x + s.b; w = s.C @ x + s.d; q = w * w - (U * U).sum(1); h = 2 * (w[:, None] * s.C - np.einsum("ik,ikn->in", U, s.A)); B = h / q[:, None]; g = t * s.f - B.sum(0); D = s.A * np.sqrt(2 / q)[:, None, None]; D = D.reshape(-1, len(x))
        H = B.T @ B - (s.C.T * (2 / q)) @ s.C + D.T @ D; dx = -np.linalg.solve(H, g); V, v = s.A @ dx, s.C @ dx; k = t * (s.f @ dx); a1, a2 = 2 * (w * v - (U * V).sum(1)) / q, (v * v - (V * V).sum(1)) / q
        return dx, -g @ dx, lambda z: np.inf if (w + z * v).min() <= 0 else z * k + logsum(z * a1 + z * z * a2)


def random_socp(r, n=50, m=50, K=5):
    """x = 0 strictly feasible; f = sum A_i'z_i + c_i w_i with |z_i| < w_i is strictly dual feasible"""
    A, C, b, z = r.standard_normal((m, K, n)), r.standard_normal((m, n)), r.standard_normal((m, K)), r.standard_normal((m, K)); d = np.linalg.norm(b, axis=1) + r.uniform(0, 1, m); w = np.linalg.norm(z, axis=1) + r.uniform(0, 1, m)
    return SOCP(A, b, C, d, np.einsum("ikn,ik->n", A, z) + w @ C), np.zeros(n)


class SDP:
    """minimize c'x subject to sum x_i F_i + G <= 0"""
    def __init__(s, F, G, c): s.F, s.G, s.c, s.theta = F, G, c, len(G)
    def local(s, x, t):
        L = np.linalg.cholesky(-np.tensordot(x, s.F, 1) - s.G); Li = np.linalg.inv(L); p = len(L); W = ((Li @ s.F.transpose(1, 0, 2).reshape(p, -1)).reshape(-1, p) @ Li.T).reshape(p, -1, p).transpose(1, 0, 2).reshape(len(x), -1); g = t * s.c + W @ np.eye(len(L)).ravel(); dx = -np.linalg.solve(W @ W.T, g); e = -np.linalg.eigvalsh((dx @ W).reshape(L.shape)); k = t * (s.c @ dx)
        return dx, -g @ dx, lambda h: h * k + logsum(h * e)


def random_sdp(r, n=100, p=100):
    F = r.standard_normal((n, p, p)); F = (F + F.transpose(0, 2, 1)) / math.sqrt(8 * p); pd = lambda: (lambda Q: (Q * r.uniform(.1, 1, p)) @ Q.T)(np.linalg.qr(r.standard_normal((p, p)))[0]); Z = pd(); return SDP(F, -pd(), -np.tensordot(F, Z, 2)), np.zeros(n)


class DiagSDP:
    """minimize 1'x subject to A + diag(x) >= 0; the Hessian of the barrier is the entrywise square of the inverse"""
    def __init__(s, A): s.A, s.theta = A, len(A)
    def local(s, x, t):
        L, bad = dpotrf(s.A + np.diag(x), lower=1); assert not bad; Z = dpotri(L, lower=1)[0]; Z = np.tril(Z) + np.tril(Z, -1).T; g = t - np.diag(Z); Q = dpotrf(Z * Z, lower=1)[0]; dx = -dpotrs(Q, g, lower=1)[0]; k = t * dx.sum(); D0 = np.log(np.diag(L)).sum()
        def delta(h): R, bad = dpotrf(s.A + np.diag(x + h * dx), lower=1); return np.inf if bad else h * k - 2 * (np.log(np.diag(R)).sum() - D0)
        return dx, -g @ dx, delta


def solve_diag(r, n):
    B = np.tril(r.standard_normal((n, n))); B = B + np.tril(B, -1).T; P = DiagSDP(B / abs(np.linalg.eigvalsh(B)[[0, -1]]).max()); x, _ = newton(P, np.full(n, 2.0), 1.0); return barrier(P, x, 1.0, 20, outer=3)


if __name__ == "__main__":
    # ---------- 11.13 and 11.14
    h = lambda u: u - 1 - math.log(u); F = Fig("cvx-algorithms-7-h", 420, 270, "The function mu minus one minus log mu and its parabola at one", "Dashed: the parabola (μ − 1)²/2, a good approximation near μ = 1. For large μ the solid curve grows almost linearly.")
    a = plot(F, (40, 14, 366, 212), (1, 3), (0, 1), (1, 1.5, 2, 2.5, 3), (0, .5, 1), "μ"); a.curve(h, 1, 3, "a", 2.4); a.curve(lambda u: (u - 1) ** 2 / 2, 1, 2.4, "b", 1.6, True); a.math((2.55, h(2.55)), "μ − 1 − log μ", "se", "a"); a.math((2.15, .661), "(μ − 1)^2/2", "nw", "b"); F.save(S)
    N = lambda u: math.ceil(math.log(1e5) / math.log(u)) * (375 * 100 * h(u) + 6); us = np.linspace(1.0008, 1.2, 4000); v = [N(u) for u in us]; k = int(np.argmin(v)); print("bound", us[k], v[k], N(1.2)); assert 1.015 < us[k] < 1.025 and 7000 < v[k] < 9000
    F = Fig("cvx-algorithms-7-bound", 440, 280, "The bound N against mu with a minimum near 1.02", f"The smallest value of the bound, about {round(v[k], -2):.0f}, is at μ ≈ {us[k]:.2f} (dot). The small steps come from rounding up the number of outer iterations.")
    a = plot(F, (56, 26, 370, 212), (1, 1.2), (0, 60000), (1, 1.05, 1.1, 1.15, 1.2), ((0, "0"), (2e4, "20000"), (4e4, "40000"), (6e4, "60000")), "μ", "N"); us = np.r_[np.geomspace(.0012, .02, 40), np.linspace(.0205, .2, 110)] + 1; a.line([(u, N(u)) for u in us if N(u) < 60000], "a", 2); a.dot((1.02, N(1.02)), "b"); F.save(S)

    # ---------- 11.15 to 11.18 a small SOCP and a small SDP
    def pair(name, P, x, MU, alt, cap, xm, at):
        x, _ = newton(P, x, 1.0); G = [barrier(P, x, 1.0, mu, 1e-6) for mu in MU]; ms = np.geomspace(1.2, 200, 14); C = [barrier(P, x, 1.0, mu, 1e-3)[-1][0] for mu in ms]; print(name, [g[-1] for g in G], [[q[0] for q in g] for g in G[1:]], C)
        F = Fig(name, 700, 290, alt, cap, (0, 350)); a = plot(F, (46, 28, 286, 214), (0, xm), (-7.5, 2.3), range(0, xm + 1, 20), range(-6, 3, 2), "Newton iterations", "duality gap", True)
        for g, mu, c, d, q in zip(G, MU, "abc", (False, True, False), at): a.clip(); series(a, stairs(g), c, 1.8, d); a.clip(False); a.math(q, f"μ = {mu}", "c", c)
        a = plot(F, (392, 28, 292, 214), (0, 200), (0, 200), range(0, 201, 50), range(0, 201, 50), "μ", "Newton iterations"); series(a, [(float(u), q) for u, q in zip(ms, C)], r=2.8); F.save(S)
    pair("cvx-algorithms-7-socp", *random_socp(np.random.default_rng(1)), (2, 50, 200), "Duality gap against Newton steps and total steps against mu for an SOCP", "Own random SOCP with 50 variables and 50 cones in R⁶, so θ = 100. First: gap against Newton steps. Second: steps to go from gap 100 to 10⁻³ against μ. The counts in the text are the source’s.", 80, ((58, -.6), (43, -6.7), (15, -4)))
    pair("cvx-algorithms-7-sdp", *random_sdp(np.random.default_rng(1)), (2, 50, 150), "Duality gap against Newton steps and total steps against mu for an SDP", "Own random SDP with 100 variables and 100 × 100 matrices. First: gap against Newton steps. Second: steps to go from gap 100 to 10⁻³ against μ. The counts in the text are the source’s.", 80, ((58, -.6), (50, -5), (15, -4)))

    # ---------- 11.19 and 11.20 a family of SDPs
    sizes = [int(round(v)) for v in np.geomspace(10, 1000, 7)]; r = np.random.default_rng(2); C = [[solve_diag(r, n)[-1][0] for _ in range(100 if n < 100 else 20 if n < 300 else 4)] for n in sizes]; mean, sd = [np.mean(c) for c in C], [np.std(c) for c in C]; print(sizes, np.round(mean, 1), np.round(sd, 1))
    F = Fig("cvx-algorithms-7-sdpfamily", 700, 290, "Duality gap against Newton steps for three sizes, and mean step count against size", f"Own runs with μ = 20. First: one instance per size (the last drops for n = 500 and n = 1000 fall on the same step). Second: mean and standard deviation over 100 instances for n < 100, 20 for n < 300 and 4 above; the mean goes from {mean[0]:.0f} to {mean[-1]:.0f}. The counts in the text are the source’s.", (0, 350))
    a = plot(F, (46, 28, 286, 214), (0, 35), (-3, 4), range(0, 36, 10), range(-2, 5, 2), "Newton iterations", "duality gap", True)
    for n, c, d in ((50, "a", False), (1000, "g", False), (500, "b", True)): G = solve_diag(np.random.default_rng(1), n); print(n, G); q = stairs(G); series(a, q, c, 1.8, d); a.math(q[-1], f"n = {n}", "e", c, 12, dy=-9 if n == 1000 else 4)
    a = plot(F, (392, 28, 292, 214), (.9, 3.1), (0, 40), (1, 2, 3), range(0, 41, 10), "n", "Newton iterations", logx=True); bars(a, sizes, mean, sd); F.save(S)
