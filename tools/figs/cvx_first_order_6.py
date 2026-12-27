"""Figures for the lesson cvx-first-order-6 (proximal algorithms).   python tools/figs/cvx_first_order_6.py"""
from cvx_first_order_lib import *
from scipy.optimize import minimize, brentq
import cvxpy as cp
N = "cvx-first-order-6-"; nm = np.linalg.norm

# ---------- the prox of a function with a bounded domain
ctr = np.array([-.35, -.15]); H = np.array([[1.0, .35], [.35, 1.7]]) * .4; f = lambda p: .5 * (p - ctr) @ H @ (p - ctr); g = lambda p: 1 - abs(p[0] / 2.3) ** 3 - abs(p[1] / 1.6) ** 3      # dom f = {g >= 0}
def prox(v, lam=1.):
    q = np.linalg.solve(np.eye(2) + lam * H, v + lam * H @ ctr)
    return q if g(q) >= 0 else minimize(lambda x: f(x) + nm(x - v) ** 2 / 2 / lam, q * .5, jac=lambda x: H @ (x - ctr) + (x - v) / lam, constraints={"type": "ineq", "fun": g}, method="SLSQP", options={"ftol": 1e-14}).x
IN, OUT = [np.array(p) for p in ((1.35, .75), (-1.75, .55), (.75, -1.2))], [np.array(p) for p in ((3.3, 2.2), (2.7, -2.1))]; PI, PO = [prox(v) for v in IN], [prox(v) for v in OUT]
assert all(g(v) > 0 for v in IN) and all(g(v) < 0 for v in OUT) and all(g(p) > .05 and nm(p - ctr) < nm(v - ctr) for v, p in zip(IN, PI)) and all(abs(g(p)) < 1e-6 for p in PO)
F = Fig(N + "prox", 460, 350, "Level curves of a convex function on a bounded domain and five points moved by its proximal operator", "Open blue points are moved to the red ones, computed for λ = 1. Heavy curve: the boundary of dom f. Cross: the minimizer of f.")
a = F.ax((10, 10, 440, 330), (-2.6, 3.7), (-2.35, 2.45)); T = [2 * np.pi * i / 90 for i in range(90)]; ray = lambda fn, c, R: [(c[0] + r * np.cos(t), c[1] + r * np.sin(t)) for t in T for r in [brentq(lambda r: fn(np.array([c[0] + r * np.cos(t), c[1] + r * np.sin(t)])), 0, R)]]
B = ray(g, (0, 0), 9); a.poly(B, "mute", False)
for c in (.03, .13, .32, .6, .95, 1.4):     # level curves, only inside the domain
    P = ray(lambda p: f(p) - c, ctr, 9); run = []
    k0 = next((i for i, p in enumerate(P) if g(np.array(p)) < 0), 0)
    for p in P[k0:] + P[:k0] + [P[k0]]:
        if g(np.array(p)) >= 0: run.append(p)
        else: a.line(run, "mute", 1) if len(run) > 1 else None; run = []
    a.line(run, "mute", 1) if len(run) > 1 else None
a.line(B + B[:1], "ink", 3)
for v, p in zip(IN + OUT, PI + PO): e = (p - v) / nm(p - v); a.arrow(tuple(v + .07 * e), tuple(p - .06 * e), "mute", 1.3); a.dot(tuple(v), "a", 4.6, open=True); a.dot(tuple(p), "c", 4.2)
for s in (1, -1): a.line([(ctr[0] - .07, ctr[1] - .07 * s), (ctr[0] + .07, ctr[1] + .07 * s)], "ink", 1.6)
a.math(tuple(OUT[0]), "v", "n", "a"); a.math(tuple(PO[0]), "prox_f(v)", "e", "c", dx=5, dy=15); a.math((-1.55, -1.45), "dom f", "sw", "ink", dy=6); F.save(S)

# ---------- accelerated gradient with momentum built from q
def betas(q, K):
    t = 1.; o = []
    for _ in range(K): t2 = ((q - t * t) + ((q - t * t) ** 2 + 4 * t * t) ** .5) / 2; o.append(t * (1 - t) / (t * t + t2)); t = t2
    return o
def quad(d, x0, q, K, every=None, adapt=None):
    """min sum d x^2/2 (L = max d = 1), step 1/L; restart every so many steps or adaptively ('f' or 'g')"""
    b = betas(q, K); x = y = x0; j = 0; o = [.5 * d @ (x * x)]; X = [x]
    for k in range(K):
        gr = d * y; xn = y - gr; fn = .5 * d @ (xn * xn)
        if (every and j + 1 == every) or (adapt == "g" and gr @ (xn - x) > 0) or (adapt == "f" and fn > o[-1]): j = 0; y = xn
        else: y = xn + b[j] * (xn - x); j += 1
        x = xn; o.append(fn); X.append(x)
    return np.array(o), np.array(X)
rg = np.random.default_rng(1); qs = 4.1e-5; d = np.exp(np.r_[np.log(qs), 0, rg.uniform(np.log(qs), 0, 198)]); x0 = rg.normal(size=200) / 1; K = 5000; Q = {l: quad(d, x0, q, K)[0] for l, q in (("0", 0), ("q*/10", qs / 10), ("q*/3", qs / 3), ("q*", qs), ("3q*", 3 * qs), ("10q*", 10 * qs), ("1", 1))}
print("momentum", {l: v[-1] for l, v in Q.items()}); assert min(Q, key=lambda l: Q[l][3000]) == "q*" and np.all(np.diff(Q["1"]) <= 0) and np.all(np.diff(Q["3q*"][5:]) <= 0) and (np.diff(Q["0"]) > 0).any() and (np.diff(Q["q*/10"]) > 0).any()
F = Fig(N + "momentum", 880, 330, "Effect of the momentum parameter q on convergence and on the path in two dimensions", "Our own run. First: a random quadratic in 200 dimensions with q* = 4.1·10⁻⁵. Second: paths in two dimensions (curvatures 0.01 and 0.02, step 1, q* = 0.01) from the same start.", (0, 450))
a = semilog(F, (52, 24, 330, 255), (0, K), (-16, 2.6), "k", "f(x^k) − f*", [0] + [(i, str(i)) for i in range(1000, 5001, 1000)], 4); a.clip(); ks = np.arange(K + 1)
for l, c, dsh in (("0", "c", 0), ("q*/10", "b", 0), ("q*/3", "g", 1), ("3q*", "g", 0), ("10q*", "b", 1), ("1", "ink", 1), ("q*", "a", 0)): series(a, ks, lg(Q[l]), c, 2.6 if l == "q*" else 1.5, dsh, cap=170)
a.clip(False)
MA = a
d2 = np.array([.01, .02]); xs, X1 = quad(d2, np.array([1., .9]), .01, 260); x2, X2 = quad(d2, np.array([1., .9]), 0, 260); a = F.ax((465, 30, 400, 270), (-.35, 1.12), (-.22, .98)); a.clip()
for c in (.0002, .001, .003, .007, .013, .022): a.ellipse((0, 0), (((2 * c / .01) ** .5, 0), (0, (2 * c / .02) ** .5)), "mute", False, .8)
a.line(thin([tuple(p) for p in X2], a, 170), "c", 1.6, True); a.line(thin([tuple(p) for p in X1], a), "a", 2.2); a.clip(False); a.dot((0, 0), "ink", 3.4); a.dot((1, .9), "ink", 3.4); a.math((1, .9), "x^0", "w"); a.math((.02, 0), "x*", "s", dx=12, dy=6); MF, M2 = F, a; print("2d overshoot", X2.min(0), X1.min(0))

# ---------- restarts
rg = np.random.default_rng(2); qr = 8 * (np.e / 700) ** 2; d = np.exp(np.r_[np.log(qr), 0, rg.uniform(np.log(qr), 0, 498)]); x0 = rg.normal(size=500); K = 3000; R = {"none": quad(d, x0, 0, K)[0]}; R.update({e: quad(d, x0, 0, K, every=e)[0] for e in (100, 400, 700, 1000)}); R["g"], R["f"], R["q*"] = quad(d, x0, 0, K, adapt="g")[0], quad(d, x0, 0, K, adapt="f")[0], quad(d, x0, qr, K)[0]
print("restart", 1 / qr, {l: (v[1500], v[-1]) for l, v in R.items()}); assert all(R[e][-1] < R["none"][-1] for e in (100, 400, 700, 1000)) and R["g"][-1] < min(R[e][-1] for e in (100, 400, 700, 1000))
def accel(grad, val, prx, x0, L, K, mode, stop=None):
    """FISTA (mode None), with restarts ('f', 'g'), or without momentum ('ista')"""
    x = y = x0; t = 1.; o = [val(x)]
    for k in range(K):
        xn = prx(y - grad(y) / L, 1 / L); fn = val(xn); t2 = (1 + (1 + 4 * t * t) ** .5) / 2
        if mode == "ista": y = xn
        elif (mode == "g" and (y - xn) @ (xn - x) > 0) or (mode == "f" and fn > o[-1]): t = 1.; y = xn
        else: y = xn + (t - 1) / t2 * (xn - x); t = t2
        x = xn; o.append(fn)
    return np.array(o), x
rg = np.random.default_rng(3); n, m, rho = 20, 100, 1.; A = rg.normal(size=(m, n)); A -= A.mean(0); b = rg.normal(size=m)
def lse(x, gr=False): u = (A @ x - b) / rho; w = np.exp(u - u.max()); return A.T @ (w / w.sum()) if gr else rho * (u.max() + np.log(w.sum()))
LL = np.linalg.eigvalsh(A.T @ A)[-1] / rho; idp = lambda v, s: v; ref = minimize(lse, np.zeros(n), jac=lambda x: lse(x, True), method="BFGS", options={"gtol": 1e-12}).x
for _ in range(20): gr = lse(ref, True); u = (A @ ref - b) / rho; w = np.exp(u - u.max()); w /= w.sum(); ref = ref - np.linalg.solve((A.T * w @ A - np.outer(gr, gr)) / rho, gr)
fr = lse(ref); K2 = 1500; E = {k: accel(lambda x: lse(x, True), lse, idp, np.zeros(n) + 1, LL, K2, k)[0] - fr for k in ("ista", None, "f", "g")}; print("lse", nm(lse(ref, True)), {k: (v[300], v[800], v[-1]) for k, v in E.items()})
rg = np.random.default_rng(4); n, m = 2000, 500; Am = rg.normal(size=(m, n)); xt = np.zeros(n); xt[rg.permutation(n)[:150]] = rg.normal(size=150); bm = Am @ xt + .1 * rg.normal(size=m); gam = 5.; soft = lambda v, s: np.sign(v) * np.maximum(abs(v) - gam * s, 0); val = lambda x: .5 * nm(Am @ x - bm) ** 2 + gam * abs(x).sum(); grd = lambda x: Am.T @ (Am @ x - bm); Lm = np.linalg.eigvalsh(Am @ Am.T)[-1]
xo = accel(grd, val, soft, np.zeros(n), Lm, 4000, "g")[1]; sp = np.flatnonzero(xo); xx = np.zeros(n); xx[sp] = np.linalg.solve(Am[:, sp].T @ Am[:, sp], Am[:, sp].T @ bm - gam * np.sign(xo[sp])); assert np.all(np.sign(xx[sp]) == np.sign(xo[sp])) and abs(grd(xx)).max() <= gam * (1 + 1e-9); fl = val(xx); K3 = 1500
W = {k: accel(grd, val, soft, np.zeros(n), Lm, K3, k)[0] - fl for k in ("ista", None, "f", "g")}; print("lasso", len(sp), {k: (v[200], v[400], v[-1]) for k, v in W.items()})
F = Fig(N + "restart", 1290, 330, "Restarted acceleration on a quadratic, a log-sum-exp function and a sparse regression problem", "Our own runs. First: a 500-dimensional quadratic with k* = 700. Second: log-sum-exp (20 variables, 100 terms). Third: sparse regression (n = 2000, 500 rows). Heavy lines: adaptive restart (gradient scheme; the function scheme is nearly the same). Dashed blue: momentum with the known q*.", (0, 430, 860))
RA = []
a = semilog(F, (52, 44, 330, 235), (0, 3000), (-14, 2.6), "k", "f(x^k) − f*", KT, 4); F.title(215, 18, "quadratic"); a.clip(); ks = np.arange(K + 1)
for l, c, dsh, w in (("none", "ink", 0, 1.5), (100, "c", 1, 1.5), (400, "b", 0, 1.5), (700, "g", 1, 1.5), (1000, "mute", 0, 1.5), ("q*", "a", 1, 2), ("g", "a", 0, 2.6)): series(a, ks, lg(R[l]), c, w, dsh, 170)
a.clip(False); RA.append(a)
for i, (E1, KK, tl, dec) in enumerate(((E, K2, "log-sum-exp", (-14, 1.6)), (W, K3, "sparse regression", (-10, 4.6)))):
    x1 = 430 * (i + 1); a = semilog(F, (x1 + 52, 44, 330, 235), (0, KK), dec, "k", "f(x^k) − f*" if i == 0 else "F(x^k) − F*", [0, 500, (1000, "1000"), (1500, "1500")], 4 if i == 0 else 2); F.title(x1 + 215, 18, tl); a.clip()
    for l, c, dsh, w in (("ista", "c", 1, 1.6), (None, "ink", 0, 1.6), ("g", "a", 0, 2.4)): series(a, range(KK + 1), lg(np.maximum(E1[l], 1e-16)), c, w, dsh, 170)
    a.clip(False); RA.append(a)
RF = F

# ---------- multi-period portfolio
rg = np.random.default_rng(5); n, T = 8, 15; Fm = rg.normal(size=(n, 3)); Sg = (Fm @ Fm.T * .3 + np.diag(rg.uniform(.3, 1, n))) * .03; al = np.zeros((T, n)); al[0] = .03 * rg.normal(size=n)
for t in range(1, T): al[t] = .85 * al[t - 1] + .015 * rg.normal(size=n)
X = cp.Variable((T, n)); kap = .012; stage = lambda x, t: -al[t] @ x + 1.5 * cp.quad_form(x, cp.psd_wrap(Sg)); st = []
for t in range(T): y = cp.Variable(n); cp.Problem(cp.Minimize(stage(y, t)), [cp.sum(y) == 1, y >= 0]).solve(solver="CLARABEL"); st.append(y.value)
st = np.array(st); xi = np.ones(n) / n; cp.Problem(cp.Minimize(sum(stage(X[t], t) for t in range(T)) + kap * (cp.norm1(X[0] - xi) + cp.norm1(X[1:] - X[:-1]))), [cp.sum(X, axis=1) == 1, X >= 0]).solve(solver="CLARABEL"); Xv = X.value; dev = abs(Xv - st).sum(1); tv = lambda Z: abs(np.diff(Z, axis=0)).sum(); print("portfolio dev", dev.round(2), "turnover", tv(Xv), tv(st)); assert tv(Xv) < .5 * tv(st)
F = Fig(N + "portfolio", 860, 300, "Deviation of the multi-period optimum from the static optimum, and the holdings over time", f"Our own instance (8 assets, 15 periods, synthetic returns, long only, proportional costs). First: ‖xₜ − static optimum‖₁. Second: the holdings, one line per asset; total turnover is {tv(Xv):.1f} against {tv(st):.1f} for the static optima." + SRC, (0, 430))
a = plot(F, (52, 24, 340, 230), (1, 15.3), (0, max(1, dev.max() * 1.1)), "period t", "ℓ_1 deviation", [1, 5, 10, 15], [0, .5, 1]); P = [(t + 1, v) for t, v in enumerate(dev)]; a.line(P, "a", 2.2); [a.dot(p, "a", 3) for p in P]
a = plot(F, (482, 24, 340, 230), (1, 15.3), (0, max(.5, Xv.max() * 1.08)), "period t", "holdings x_t", [1, 5, 10, 15], [v for v in (0, .2, .4, .6, .8) if v < max(.5, Xv.max() * 1.08)]); big = np.argsort(-Xv.max(0))
for r, i in enumerate(big): a.line([(t + 1, max(v, 0)) for t, v in enumerate(Xv[:, i])], "abcg"[r] if r < 4 else "mute", 2.2 if r < 4 else 1.2, r in (1, 3))
F.save(S)

# labels of the long plots
def end(a, k, v, t, at, c, dx=0, dy=0): a.math((k, float(lg(v[k]))), t, at, c, 12, dx, dy)
[end(MA, 5000, Q[l], s, "e", c, -2, dy) for l, s, c, dy in (("1", "q = 1", "ink", 0), ("0", "q = 0", "c", 0), ("10q*", "10q*", "b", 0), ("q*/10", "q*/10", "b", -5), ("3q*", "3q*", "g", 4))]; end(MA, 1850, Q["q*"], "q*", "sw", "a"); end(MA, 2900, Q["q*/3"], "q*/3", "ne", "g", -2, 2)
M2.math((.62, .12), "q = q*", "e", "a", dx=16, dy=4); M2.math(tuple(X2[np.argmin(X2[:, 0])]), "q = 0", "w", "c")
a = RA[0]; end(a, 3000, R["none"], "none", "e", "ink", -3, -6); end(a, 3000, R[100], "100", "e", "c", -3, 6); end(a, 3000, R[700], "700", "e", "g", -3, 3); end(a, 3000, R[1000], "1000", "e", "mute", -3, -4); a.math((2030, -13.4), "400", "c", "b", 12)
for a, E1, k in ((RA[1], E, 1100), (RA[2], W, 1000)): end(a, k, E1["ista"], "no momentum", "n", "c", 0, -7); end(a, k, E1[None], "no restart", "n", "ink", 10, -7)
end(RA[1], 600, E["g"], "adaptive", "w", "a", -2); end(RA[2], 1000, W["g"], "adaptive", "sw", "a"); MF.save(S); RF.save(S)
