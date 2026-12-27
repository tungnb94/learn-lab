"""Figures for the lesson cvx-first-order-3 (stochastic subgradient, mirror descent, AdaGrad).   python tools/figs/cvx_first_order_3.py   (about 40 s)"""
from cvx_first_order_lib import *
from scipy.optimize import linprog, minimize
import cvxpy as cp
N = "cvx-first-order-3-"; n, m = 20, 100; A, b, fs, xs = pwl(); INST = f"n = 20, m = 100, f* = {fs:.2f}"
def hist(a, v, lo, hi, nb, col="a"):
    """staircase histogram scaled to height 1"""
    c, e = np.histogram(v, nb, (lo, hi)); c = c / c.max(); a.poly([(e[0], 0)] + [p for i in range(nb) for p in ((e[i], c[i]), (e[i + 1], c[i]))] + [(e[-1], 0)], col, w=1.2)


# ---------- noisy subgradients
K, R = 5000, 100; rg = np.random.default_rng(1); X = np.zeros((R + 1, n)); H = np.empty((K, R + 1))      # column 0: no noise
for k in range(1, K + 1):
    V = X @ A.T + b; j = V.argmax(1); H[k - 1] = V[np.arange(R + 1), j]; g = A[j]; g[1:] += .5 ** .5 * rg.normal(size=(R, n)); X = X - g / k
H = np.minimum.accumulate(H) - fs; ks = np.arange(1, K + 1); KT5 = [0] + [(i, str(i)) for i in range(1000, 5001, 1000)]; E = H[:, 1:]; print("noisy", H[-1, 0], H[-1, 1:3], E[-1].mean(), E[-1].std())
F = Fig(N + "noisy", 460, 290, "Suboptimality of the noise-free and of two noisy subgradient runs", f"Our own run ({INST}, αₖ = 1/k). Solid black: no noise; the other two: noise 𝒩(0, 0.5 I)." + SRC)
a = semilog(F, (52, 24, 390, 220), (0, K), (-2.6, .3), "k", FB, KT5); series(a, ks, lg(H[:, 1]), "a", 1.8, True); series(a, ks, lg(H[:, 2]), "c", 1.8, True); series(a, ks, lg(H[:, 0]), "ink", 2.2); F.save(S)
F = Fig(N + "noisemean", 460, 296, "Sample mean of the suboptimality with error bars of one standard deviation", "Our own run: 100 noisy realizations, every 250 iterations; bars are ± one standard deviation." + SRC)
a = plot(F, (52, 30, 390, 220), (0, K + 100), (0, .4), "k", "mean of " + FB, KT5, [0, .1, .2, .3, .4]); I = np.arange(250, K + 1, 250); mu, sd = E[I - 1].mean(1), E[I - 1].std(1); assert np.all(np.diff(mu) <= 0) and sd[-1] < sd[0]
a.line(list(zip(I, mu)), "a", 1.4)
for i, u, s in zip(I, mu, sd): a.line([(i, max(u - s, 0)), (i, u + s)], "a", 1.4); [a.line([(i - 45, v), (i + 45, v)], "a", 1.4) for v in (max(u - s, 0), u + s)]; a.dot((i, u), "a", 3)
F.save(S)
F = Fig(N + "noisehist", 460, 330, "Histograms of the suboptimality after 250, 1000 and 5000 iterations", "The same 100 realizations at three moments. The horizontal axis is logarithmic.")
for i, k in enumerate((250, 1000, 5000)):
    a = F.ax((20, 18 + 92 * i, 420, 74), (-2.8, 0), (0, 1.1), equal=False); hist(a, lg(E[k - 1]), -2.8, 0, 28); a.axes("", "", [(-2, "0.01"), (-1, "0.1"), (0, "1")] if i == 2 else [(-2, ""), (-1, ""), (0, "")], arrows=False); a.math((0, .8), f"k = {k}", "w"); z = float(lg(np.median(E[k - 1]))); a.line([(z, 0), (z, 1.1)], "c", 1.6, True)
a.math((-1.4, 0), FB + "  (dashed: median)", "s", "mute", dy=20); F.save(S)

# ---------- random data: certainty equivalent, heuristic, stochastic
VAR = .15; rg = np.random.default_rng(3); smp = lambda x, k: (A @ x + b + (VAR * (x @ x + 1)) ** .5 * rg.normal(size=(k, m))).max(1)
y = cp.Variable(n); cp.Problem(cp.Minimize(cp.max(A @ y + b) + cp.norm(y))).solve(); xh = y.value
def stoch(M, K, var=VAR):
    """subgradient method with M samples per step. For the active term j only u = (a_j - mean).x + (b_j - mean) matters, so a_j is drawn given u."""
    x = np.zeros(n); X = np.empty((K, n))
    for k in range(1, K + 1):
        X[k - 1] = x; U = (var * (x @ x + 1)) ** .5 * rg.standard_normal((M, m)); j = (A @ x + b + U).argmax(1); u = U[np.arange(M), j]; e = var ** .5 * rg.standard_normal((M, n + 1)); e = e[:, :n] + np.outer((u - e[:, :n] @ x - e[:, n]) / (x @ x + 1), x); x = x - (A[j] + e).mean(0) / k
    return X
xst = stoch(100, 1000)[-1]; fce = lambda x: (A @ x + b).max(); W = {l: smp(x, 20000) for l, x in (("x_{ce}", xs), ("x_{heur}", xh), ("x_{stoch}", xst))}; P = dict(zip(W, (xs, xh, xst))); v = [w.mean() for w in W.values()]; print("ce", v, [fce(x) for x in P.values()], "variance 5:", (A @ xs + b + (5 * (xs @ xs + 1)) ** .5 * rg.normal(size=(20000, m))).max(1).mean()); assert v[0] > v[1] > v[2] and all(fce(P[l]) < W[l].mean() for l in W)
F = Fig(N + "cehist", 460, 350, "Histograms of the random cost for the certainty equivalent, the heuristic and the stochastic solution", f"Our own run with 20000 samples and variance {VAR} for every entry (see the remark on the variance above): f(x) = {v[0]:.2f}, {v[1]:.2f}, {v[2]:.2f}. Solid line: f(x); dashed: the certainty-equivalent value.")
for i, (l, w) in enumerate(W.items()):
    a = F.ax((20, 18 + 98 * i, 420, 80), (.7, 4), (0, 1.12), equal=False); hist(a, w, .7, 4, 44); a.axes("", "", [1, 2, 3, 4] if i == 2 else [(t, "") for t in (1, 2, 3, 4)], arrows=False); a.line([(w.mean(), 0), (w.mean(), 1.12)], "ink", 2.2); a.line([(fce(P[l]), 0), (fce(P[l]), 1.12)], "c", 1.8, True); a.math((4, .8), "x = " + l, "w")
a.math((2.35, 0), "max_i(a_i^Tx + b_i)", "s", "mute", dy=20); F.save(S)

from scipy.special import log_ndtr
def fh(x):
    """f(x) exactly: the mean of a maximum of independent normals, integral of the tail probabilities"""
    mu, s = A @ x + b, (VAR * (x @ x + 1)) ** .5; T = np.linspace(mu.max() - 4 * s, mu.max() + 7 * s, 241); return T[0] + np.trapezoid(1 - np.exp(log_ndtr((T[:, None] - mu) / s).sum(1)), T)
fst = minimize(fh, xst, method="BFGS", options={"gtol": 1e-7}).fun; assert abs(fh(xst) - smp(xst, 200000).mean()) < .004
Y = {M: best([fh(x) for x in stoch(M, 2000)]) - fst for M in (1, 10, 100, 1000)}; print("M", fst, {M: (y[99], y[-1]) for M, y in Y.items()})
F = Fig(N + "samples", 460, 300, "Suboptimality for 1, 10, 100 and 1000 samples per subgradient", f"Our own run (n = 20, m = 100, variance {VAR}): one run for each M; here f and f* are computed by numerical integration instead of samples.")
a = semilog(F, (52, 24, 390, 230), (0, 2000), (-6, .3), "k", "f_{best}^{(k)} − f*", [0, 500, (1000, "1000"), (1500, "1500"), (2000, "2000")]); a.clip()
for (M, y), col, d in zip(Y.items(), ("c", "b", "a", "ink"), (0, 1, 0, 1)): series(a, range(1, 2001), lg(y), col, 2, d)
a.clip(False); YM = Y; aM = a; FM = F

# ---------- on-line mean absolute error
rg = np.random.default_rng(2); B = rg.normal(size=(11, 11)); Sg = B @ B.T; L = np.linalg.cholesky(Sg); w = np.zeros(10); e = []
for k in range(1, 5001): z = L @ rg.normal(size=11); u = w @ z[:10] - z[10]; e.append(u); w = w - np.sign(u) * z[:10] / k
z = rg.normal(size=(1000, 11)) @ L.T; h = z[:, :10] @ w - z[:, 10]; print("online Ey2", Sg[10, 10], "max", np.abs(e[:30]).max(), np.abs(e[150:300]).max(), "within 1:", (abs(h) < 1).mean())
F = Fig(N + "online", 460, 288, "Prediction error during the first 300 steps of the sign algorithm", f"Our own run (n = 10, E y² = {Sg[10, 10]:.1f}). Each bar is the error on the new sample, made with the old weights." + SRC)
a = plot(F, (52, 32, 390, 210), (0, 300), (-40, 40), "k", "w^{(k)T}x^{(k+1)} − y^{(k+1)}", [0, 100, 200, 300], [-40, -20, 0, 20, 40]); a.line([(0, 0), (300, 0)], "mute", .8); a._add('<path class="s-a" stroke-width="1.1" d="' + "".join(f"M{r1(a.px((i + 1, 0))[0])} {r1(a.px((0, 0))[1])}V{r1(a.px((0, u))[1])}" for i, u in enumerate(e[:300])) + '"/>'); assert np.abs(e[:300]).max() < 40; F.save(S)
F = Fig(N + "onlinehist", 460, 250, "Histogram of the prediction error of the final weights on 1000 fresh samples", f"Our own run: 1000 fresh samples, {100 * (abs(h) < 1).mean():.0f}% of them between −1 and 1. The root-mean-square value of y is {Sg[10, 10] ** .5:.1f}.")
a = F.ax((20, 14, 420, 190), (-4, 4), (0, 1.1), equal=False); hist(a, h, -4, 4, 40); a.axes("", "", [-4, -2, -1, 0, 1, 2, 4], arrows=False); a.math((0, 0), "prediction error w*^Tx − y", "s", "mute", dy=20); F.save(S)

# ---------- robust regression, subsampled subgradients
rg = np.random.default_rng(1); rp, mm, nn, K = 50, 200, 20, 400; Ws = rg.normal(size=(rp, nn)); Ws /= np.linalg.norm(Ws, axis=1)[:, None]; G = rg.normal(size=(rp, mm, nn)); T = np.einsum("rmn,rn->rm", G, Ws) + rg.standard_cauchy(size=(rp, mm)); f0 = []
for i in range(rp): y = cp.Variable(nn); q = cp.Problem(cp.Minimize(cp.norm1(G[i] @ y - T[i]) / mm), [cp.norm(y) <= 1]); q.solve(solver="CLARABEL"); f0.append(q.value)
def sub(m0, al, K):
    X = np.zeros((rp, nn)); o = []
    for k in range(1, K + 1):
        o.append((np.abs(np.einsum("rmn,rn->rm", G, X) - T).mean(1) - f0).mean())
        if m0 == mm: Gs, Ts = G, T
        else: j = rg.integers(0, mm, (rp, m0)); Gs, Ts = np.take_along_axis(G, j[:, :, None], 1), np.take_along_axis(T, j, 1)
        X = X - al / k ** .5 * np.einsum("rmn,rm->rn", Gs, np.sign(np.einsum("rmn,rn->rm", Gs, X) - Ts)) / m0; X /= np.maximum(1, np.linalg.norm(X, axis=1))[:, None]
    return np.array(o)
sub_al = {1: .1, 10: .2, 200: .5}; O = {m0: sub(m0, al, K) for m0, al in sub_al.items()}; print("robust", {k: v[-1] for k, v in O.items()}); assert O[200][-1] < O[10][-1] < O[1][-1]
CAP = "Our own run (n = 20, m = 200, average of 50 experiments, α tuned for each m₀ over a grid). "; ST = ((1, "c", 0), (10, "b", 1), (200, "a", 0))
F = Fig(N + "subiter", 460, 300, "Suboptimality against the iteration count for batch sizes 1, 10 and 200", CAP + "Per iteration the full subgradient wins." + SRC)
a = semilog(F, (52, 24, 390, 230), (0, 400), (-4, 0), "iteration k", "f(x^{(k)}) − f(x*)", [0, 100, 200, 300, 400])
for m0, c, d in ST: series(a, range(1, K + 1), lg(O[m0]), c, 2, d)
for m0, c, at, dy in ((1, "c", "n", -2), (10, "b", "n", -2), (200, "a", "n", -2)): a.math((330, float(lg(O[m0][329]))), f"m_0 = {m0}", at, c, 12.5, dy=dy)
F.save(S)
F = Fig(N + "subwork", 460, 300, "The same gaps against the number of individual subgradient evaluations", "Our own run on a larger data set (n = 20, m = 2000, average of 50 experiments, α tuned for each m₀ at this budget). One unit is the subgradient of one term; the dots are the iterations of the full method. The subsampled methods are far ahead during the first pass over the data; from the second full step on, the full method is ahead. So here the reversal holds only for a budget of about one pass.")
# a larger data set, m = 2000, alpha tuned for the final gap at the plotted budget of three passes
mm, KW = 2000, 6000; G = rg.normal(size=(rp, mm, nn)); T = np.einsum("rmn,rn->rm", G, Ws) + rg.standard_cauchy(size=(rp, mm)); f0 = []
for i in range(rp): y = cp.Variable(nn); q = cp.Problem(cp.Minimize(cp.norm1(G[i] @ y - T[i]) / mm), [cp.norm(y) <= 1]); q.solve(solver="CLARABEL"); f0.append(q.value)
def work(m0, al, ev):
    """gap after 0, ev, 2 ev, ... steps, up to KW evaluations; the same draws for every alpha"""
    r = np.random.default_rng(5); X = np.zeros((rp, nn)); o = []; gap = lambda: (np.abs((G @ X[:, :, None])[:, :, 0] - T).mean(1) - f0).mean()
    for k in range(1, KW // m0 + 2):
        if (k - 1) % ev == 0: o.append((m0 * (k - 1), gap()))
        if m0 == mm: Gs, Ts = G, T
        else: j = r.integers(0, mm, (rp, m0)); Gs, Ts = np.take_along_axis(G, j[:, :, None], 1), np.take_along_axis(T, j, 1)
        X = X - al / k ** .5 * np.einsum("rmn,rm->rn", Gs, np.sign((Gs @ X[:, :, None])[:, :, 0] - Ts)) / m0; X /= np.maximum(1, np.linalg.norm(X, axis=1))[:, None]
    return o
GR = {1: (.025, .05, .1, .2), 10: (.05, .1, .2, .5), 2000: (1, 1.5, 2, 3, 4)}; O2 = {}
for m0, als in GR.items(): al = min(als, key=lambda t: work(m0, t, KW // m0)[-1][1]); O2[m0] = work(m0, al, {1: 25, 10: 3, 2000: 1}[m0]); print("work", m0, al, O2[m0][-1], [v for w, v in O2[m0] if w % 1500 == 0])
g1 = {m0: dict(v) for m0, v in O2.items()}; assert max(g1[1][1500], g1[10][1500]) < .1 * g1[2000][0] and g1[2000][4000] < min(g1[1][4000], g1[10][3990])
a = semilog(F, (52, 24, 390, 230), (0, KW), (-3, 0), "subgradient evaluations m_0·k", "f(x^{(k)}) − f(x*)", [0] + [(i, str(i)) for i in (2000, 4000, 6000)]); a.clip()
for m0, c, d in ((1, "c", 0), (10, "b", 1)): w_, v_ = zip(*O2[m0]); series(a, w_, lg(v_), c, 2, d)
FU = [(w, float(lg(v))) for w, v in O2[2000]]; a.line([p for i, (w, v) in enumerate(FU) for p in ([(w, FU[i - 1][1])] if i else []) + [(w, v)]], "a", 2); [a.dot(p, "a", 3.2) for p in FU]; a.clip(False)
a.math((1000, float(lg(g1[1][1000]))), "m_0 = 1", "ne", "c", 12.5); a.math((900, float(lg(g1[10][900]))), "m_0 = 10", "sw", "b", 12.5); a.math((1000, FU[0][1]), "m_0 = 2000", "n", "a", 12.5); F.save(S)

# ---------- entropic mirror descent against projected subgradient on the simplex
rg = np.random.default_rng(1); mm, nn = 20, 3000; G = rg.normal(size=(mm, nn)); T = (G[:, 0] + G[:, 1]) / 2 + .1 * rg.normal(size=mm); q = linprog(np.r_[np.zeros(nn), np.ones(mm)], A_ub=np.block([[G, -np.eye(mm)], [-G, -np.eye(mm)]]), b_ub=np.r_[T, -T], A_eq=np.r_[np.ones(nn), np.zeros(mm)][None], b_eq=[1], method="highs"); fm = q.fun
def simplex(v): u = np.sort(v)[::-1]; c = (np.cumsum(u) - 1) / np.arange(1, len(u) + 1); return np.maximum(v - c[np.flatnonzero(u > c)[-1]], 0)
def md(ent):
    x = np.ones(nn) / nn; o = []
    for k in range(1, 61):
        t = G @ x - T; o.append(np.abs(t).sum() - fm); g = G.T @ np.sign(t)
        if ent: y = np.log(np.maximum(x, 1e-300)) - (2 * np.log(nn) / k) ** .5 / np.abs(g).max() * g; x = np.exp(y - y.max()); x /= x.sum()
        else: x = simplex(x - (2 / k) ** .5 / np.linalg.norm(g) * g)
    return best(o)
me, eu = md(True), md(False); print("mirror f*", fm, me[-1], eu[-1]); assert np.all(me[3:] < eu[3:])
F = Fig(N + "mirror", 460, 290, "Entropic mirror descent and projected subgradient on the simplex", f"Our own run (m = 20, n = 3000), steps ∝ 1/√k with the constants of the two bounds. After 60 steps the gaps are {me[-1]:.1f} (entropic) and {eu[-1]:.1f} (Euclidean), a ratio of about {eu[-1] / me[-1]:.0f}. The numbers in the text are the source’s; we could not reproduce the fall to 10⁻⁶ with step sizes from the bounds.")
a = semilog(F, (52, 24, 390, 220), (0, 60), (-1.3, 1.3), "k", FB, [0, 20, 40, 60]); series(a, range(1, 61), lg(eu), "c", 2.2, True); series(a, range(1, 61), lg(me), "a", 2.2); a.math((45, float(lg(eu[44]))), "Euclidean", "n", "c"); a.math((22, float(lg(me[21]))), "entropic", "sw", "a"); F.save(S)

# ---------- hinge loss: AdaGrad against the subgradient method
rg = np.random.default_rng(1); NN, nn = 50000, 1000; G = rg.standard_normal((NN, nn), dtype=np.float32) * (rg.random((NN, nn), dtype=np.float32) < 1 / np.arange(1., nn + 1)); lab = np.where(G.sum(1) > 0, 1, -1).astype(np.float32); lab[rg.permutation(NN)[:NN // 20]] *= -1; G = np.c_[G * lab[:, None], lab]
fg = lambda x: float(np.maximum(1 - G @ x.astype(np.float32), 0).mean(dtype=float))
def sm(x, mu): u = 1 - G @ x.astype(np.float32); h = np.clip(u / mu, 0, 1); return float(np.where(u > mu, u - mu / 2, h * h * mu / 2).mean(dtype=float)), -(h @ G).astype(float) / NN
x = np.zeros(nn + 1)
for mu in (.5, .1, .03): x = minimize(sm, x, (mu,), jac=True, method="L-BFGS-B", options={"maxiter": 100}).x
fo = fg(x); idx = rg.integers(0, NN, 5000)
def run(ada, al):
    x = np.zeros(nn + 1, np.float32); s = np.zeros(nn + 1, np.float32); o = []
    for k in range(5001):
        if k % 50 == 0: o.append(fg(x))
        if k == 5000: break
        g = G[idx[k]]
        if g @ x < 1:
            if ada: s += g * g; x = x + al * g / np.sqrt(s + 1e-10)
            else: x = x + al / (k + 1) ** .5 * g
    return (best(o) - fo) / (1 - fo)
ad = {al: run(True, al) for al in (.05, .2, .4, .8, 3.2)}; su = {al: run(False, al) for al in (.4, .8, 1.6, 3.2, 6.4)}; ba, bs = min(ad, key=lambda l: ad[l][-1]), min(su, key=lambda l: su[l][-1]); print("hinge", fo, ba, ad[ba][-1], bs, su[bs][-1], {k: round(v[-1], 3) for k, v in ad.items()}, {k: round(v[-1], 3) for k, v in su.items()})
KH = np.arange(0, 5001, 50); YL = "(f_{best}^{(k)} − f*)/(f(0) − f*)"
F = Fig(N + "adabest", 460, 290, "Best AdaGrad run against the best subgradient run on a hinge loss", f"Our own run on synthetic data of the stated size with sparse features (feature j is nonzero in about 1/j of the examples). At the end: {ad[ba][-1]:.2f} against {su[bs][-1]:.2f}. With dense, equally scaled features the two methods ended almost level." + SRC)
a = semilog(F, (52, 24, 390, 220), (0, 5000), (-1, .1), "k", YL, KT5); series(a, KH, lg(su[bs]), "c", 2.2, True); series(a, KH, lg(ad[ba]), "a", 2.2); a.math((1900, float(lg(su[bs][38]))), "subgradient, best α", "ne", "c", 12.5); a.math((2300, float(lg(ad[ba][46]))), "AdaGrad, best α", "sw", "a", 12.5, dy=2); aa = a; F.save(S)
F = Fig(N + "adasens", 460, 290, "AdaGrad with four step-size parameters", "The same data, AdaGrad only: too small an α is slow all the way, too large an α wastes the first thousands of steps.")
a = semilog(F, (52, 24, 390, 220), (0, 5000), (-1, .1), "k", YL, KT5)
for al, col, d, k0, at in ((.05, "g", 1, 80, "n"), (.2, "b", 0, 34, "ne"), (.4, "a", 0, 60, "sw"), (3.2, "c", 1, 60, "n")): series(a, KH, lg(ad[al]), col, 2, d); a.math((KH[k0], float(lg(ad[al][k0]))), f"α = {al}", at, col, 12.5)
F.save(S)

for M, col, k0, at in ((1, "c", 1500, "n"), (10, "b", 1500, "n"), (100, "a", 1500, "n"), (1000, "ink", 1500, "n")): aM.math((k0, float(lg(YM[M][k0]))), f"M = {M}", at, col, 12.5)
FM.save(S)
