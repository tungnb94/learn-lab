"""Figures for the module cvx-portfolio.   python tools/figs/cvx_portfolio.py   (about 40 seconds: it runs small back-tests)"""
from figlib import *
from itertools import product
from scipy.stats import norm
import numpy as np, cvxpy as cp
S = "convex-opt"
lin = lambda a, b, n=120: [a + (b - a) * i / n for i in range(n + 1)]
pc = lambda v: (v, f"{v}%")


# ---------- lesson 1: the four-asset frontier
pb = np.array([.12, .10, .07, .03]); sd = np.array([.2, .1, .05, 0]); Rh = np.eye(4); Rh[0, 1] = Rh[1, 0] = .3; Rh[0, 2] = Rh[2, 0] = -.4; L = np.linalg.cholesky((Rh * np.outer(sd, sd))[:3, :3]).T
xv, sp = cp.Variable(4), cp.Parameter(nonneg=True); pr = cp.Problem(cp.Maximize(pb @ xv), [cp.sum(xv) == 1, xv >= 0, cp.norm(L @ xv[:3]) <= sp]); T = []
for s in lin(0, .2, 40): sp.value = max(s, 1e-7); pr.solve(solver="CLARABEL"); T.append((s * 100, float(pb @ xv.value) * 100, np.clip(xv.value, 0, 1)))
for i, row in ((5, (6.11, .075, .096, .442, .388)), (10, (8.68, .161, .293, .546, 0)), (20, (10.45, .273, .693, .033, 0)), (30, (11.38, .688, .312, 0, 0)), (40, (12, 1, 0, 0, 0))): assert abs(T[i][1] - row[0]) < .011 and np.abs(T[i][2] - row[1:]).max() < .002, T[i]
F = Fig("cvx-portfolio-1-frontier", 800, 290, "Mean against standard deviation, and the stacked allocations of the four assets", "Computed from the data above; the dots are the rows of the table. First: the frontier. Second: the weights x₁ to x₄ stacked on top of each other, against the same horizontal axis.", (0, 400))
a = F.ax((45, 30, 335, 215), (0, 21), (0, 15), False); a.axes("", "", [pc(v) for v in (0, 5, 10, 15, 20)], [pc(v) for v in (5, 10, 15)]); a.line([t[:2] for t in T], "a", 2.6); [a.dot(T[i][:2], "a") for i in (5, 10, 20, 30, 40)]; a.text((10.5, 0), "standard deviation", "s", dy=17); F.title(212, 18, "mean return")
a = F.ax((445, 30, 335, 215), (0, 21), (0, 1.05), False); base = np.zeros(len(T)); at = lambda s: min(range(len(T)), key=lambda i: abs(T[i][0] - s)); F.title(612, 18, "allocation")
for i, c in ((3, "mute"), (2, "g"), (1, "b"), (0, "a")): top = base + [t[2][i] for t in T]; a.poly([(t[0], v) for t, v in zip(T, top)] + [(t[0], v) for t, v in zip(T, base)][::-1], c, w=1.1); s = {3: .8, 2: 5, 1: 9.5, 0: 15.5}[i]; k = at(s); a.math((T[k][0], (top[k] + base[k]) / 2), f"x_{i + 1}", "c", "ink", dx=6 if i == 3 else 0); base = top
assert np.abs(base - 1).max() < 1e-4; a.axes("", "", [pc(v) for v in (0, 5, 10, 15, 20)], [.5, 1]); a.text((10.5, 0), "standard deviation", "s", dy=17); F.save(S)

# ---------- lesson 4: rebalancing to equal weights, synthetic returns
g = np.random.default_rng(0); N, D = 100, 1250; be, idio = g.uniform(.7, 1.3, N), g.uniform(.008, .02, N); r = 4e-4 + .009 * g.normal(size=(D, 1)) * be + idio * g.normal(size=(D, N)); sg = np.sqrt((.009 * be) ** 2 + idio ** 2); Vo = 2.5e8 * np.exp(.6 * g.normal(size=N)); res = {}
for v, (nm, every) in product((1e8, 1e10), (("daily", 1), ("weekly", 5), ("monthly", 21), ("quarterly", 63), ("annually", 250), ("never", 10 ** 9))):
    w = np.full(N, 1 / N); ex, co = [], []
    for t in range(D):
        z = np.abs(1 / N - w) if t % every == 0 else np.zeros(N); w = np.full(N, 1 / N) if t % every == 0 else w; co.append((5e-4 * z + sg * z ** 1.5 / np.sqrt(Vo / v)).sum()); R = w @ r[t]; ex.append(R - r[t].mean()); w = w * (1 + r[t]) / (1 + R)
    res[v, nm] = (np.mean(co) * 25000, np.std(ex) * np.sqrt(250) * 100)
print("rebalance", res)
F = Fig("cvx-portfolio-4-rebalance", 460, 320, "Active risk against yearly cost for six rebalancing frequencies and two portfolio sizes", "Our own run on synthetic returns (100 stocks, 5 years), portfolios of 100 million and 10 billion dollars; the numbers in the text are the source's. From the first dot: never, annually, quarterly, monthly, weekly, daily.")
a = F.ax((50, 12, 395, 265), (0, .68), (0, 1.2), False); a.axes("", "", [pc(v) for v in (0, .1, .2, .3, .4, .5, .6)], [pc(v) for v in (.25, .5, .75, 1)])
for v, c, l, da in ((1e8, "a", "100 million", False), (1e10, "b", "10 billion", True)):
    P = sorted(p for k, p in res.items() if k[0] == v); assert all(p[1] > q[1] for p, q in zip(P, P[1:])); sl = [(p[1] - q[1]) / (q[0] - p[0]) for p, q in zip(P, P[1:])]; assert sl[0] == max(sl); a.line(P, c, 2.2, da); [a.dot(p, c) for p in P]; a.text(P[5 if v == 1e8 else 3], l, "ne", c, dx=-4 if v == 1e8 else 0, dy=-2 if v == 1e8 else 0)
a.text((.34, 0), "cost per year", "s", dy=17); a.text((0, 1.2), "active risk per year", "se", dx=6, dy=-6); F.save(S)

# ---------- lessons 4 and 5: single-period and two-period back-tests on independent assets, where each trade can be found asset by asset
n, SP = 50, 5e-4
def market(seed, T, week=False):
    """volatilities, impact coefficients, returns and forecasts (of one day as in the 2017 set-up, or of the mean of five days as in the 2024 one)"""
    g = np.random.default_rng(seed); sg = g.uniform(.008, .022, n); k = sg / np.sqrt(g.uniform(1, 10, n)); r = 5e-4 + .009 * g.normal(size=(T + 6, 1)) + sg * g.normal(size=(T + 6, n))
    m = np.stack([r[t:t + 5].mean(0) for t in range(T + 1)]) if week else r[:T + 1]; al = .0225 if week else .0005 / .0205; return sg, k, r, al * (m + np.sqrt(m.var() * (1 / al - 1) if week else .02) * g.normal(size=m.shape))
def trade(al, w0, gr, gt, gh, sg, k, two=None, lim=.06):
    """maximize al w - gr sg^2 (w - 1/n)^2 - gt (SP |w - w0| + k |w - w0|^1.5) - gh 1bp (w)_- over |w - 1/n| <= lim by bisection on the derivative; two = tomorrow's forecast"""
    lo, hi = np.minimum(1 / n - lim, w0), np.maximum(1 / n + lim, w0); q = 2 * gr * sg ** 2; K = 1.5 * gt * k; A = gt * SP
    for _ in range(26):
        w = (lo + hi) / 2; z = w - w0; d = al - q * (w - 1 / n) - np.sign(z) * (A + K * np.sqrt(np.abs(z))) + gh * 1e-4 * (w < 0)
        if two is not None:         # derivative of tomorrow's best value: tomorrow's trade has the closed form of an earlier lesson
            m = two - q * (w - 1 / n); y = np.maximum(np.abs(m) - A, 0); z2 = np.clip(w + np.sign(m) * ((np.sqrt(K * K + 4 * q * y) - K) / (2 * q)) ** 2, 1 / n - lim, 1 / n + lim) - w; d = d + np.where(np.abs(z2) > 1e-12, np.sign(z2) * (A + K * np.sqrt(np.abs(z2))), np.clip(m, -A, A))
        up = d > 0; lo, hi = np.where(up, w, lo), np.where(up, hi, w)
    w = (lo + hi) / 2; return np.where(np.abs(w - w0) < 1e-7, w0, w)
def run(mk, G, days, mpo=False, fee=1.):
    """back-tests of all settings G = (gamma_risk, gamma_trade, gamma_hold) at once -> daily excess returns after costs, daily turnover"""
    sg, k, r, f = mk; G = np.asarray(G, float); gr, gt, gh = (G[:, [i]] for i in range(3)); w = np.full((len(G), n), 1 / n); R, TO = [], []
    for t in days: w1 = trade(f[t], w, gr, gt, gh, sg, k, f[t + 1] if mpo else None); z = np.abs(w1 - w); p = (w1 * r[t]).sum(1) - (SP * z + k * z ** 1.5).sum(1) - fee * 1e-4 * np.maximum(-w1, 0).sum(1); R.append(p - r[t].mean()); TO.append(z.sum(1) / 2); w = w1 * (1 + r[t]) / (1 + p[:, None])
    return np.array(R), np.array(TO)
ann = lambda R: (R.std(0) * 250 ** .5 * 100, R.mean(0) * 25000)
front = lambda P: sorted(p for p in P if not any(q != p and q[0] <= p[0] and q[1] >= p[1] for q in P))
def plane(name, alt, cap, xm, y0, y1, xt, yt): F = Fig(name, 460, 330, alt, cap); a = F.ax((50, 12, 395, 275), (0, xm), (y0, y1), False); a.axes("", "", [pc(v) for v in xt], [pc(v) for v in yt]); a.text((xm / 2, y0), "excess risk", "s", dy=17); a.text((0, y1), "excess return", "se", dx=6, dy=-6); return F, a

GR = (.1, .3, 1, 3, 10, 30, 100, 300, 1000); GT = (1, 2, 5, 10, 20); mk = market(1, 750); x, y = ann(run(mk, [(p, q, 1) for q in GT for p in GR], range(750))[0]); print("grid", x.round(1), y.round(1))
F, a = plane("cvx-portfolio-4-grid", "Excess return against excess risk, one curve for each trading multiplier", "Our own coarse grid, the same 45 settings, on synthetic data (50 stocks, 3 years): one curve per γᵗʳᵃᵈᵉ, one dot per γʳⁱˢᵏ. Here 2 is best at most risk levels and 5 or more is too high; the values in the text are the source's. Simplified: diagonal risk model, and a weight band per stock instead of the leverage limit.", 11.5, -5, 24, (0, 2, 4, 6, 8, 10), (0, 5, 10, 15, 20)); a.line([(0, 0), (11, 0)], "mute", 1, True)
for j, (q, c, da) in enumerate(zip(GT, "cagbm", (True, False, True, False, False))): c = {"m": "mute"}.get(c, c); P = [(float(x[9 * j + i]), float(y[9 * j + i])) for i in range(9)]; a.line(P, c, 2, da); [a.dot(p, c, 2.8) for p in P]; a.math(P[0], str(q), "s" if q == 20 else "e", c, dy=6 if q == 20 else 0)
assert y[9:18].max() == y.max(); F.save(S)

G = [(10 ** (-1 + 4 * i / 16), q, h) for i in range(17) for q in (1, 1.5, 2, 2.5, 3) for h in (.1, 1, 10, 100, 1000)]; x, y = ann(run(mk, G, range(750))[0]); P = [(float(u), float(v)) for u, v in zip(x, y)]; Q = front(P); print("front", len(P), len(Q))
F, a = plane("cvx-portfolio-4-front", "A cloud of back-tests with its upper-left boundary joined by a line", f"Our own run on the same synthetic data: {len(P)} settings of (γʳⁱˢᵏ, γᵗʳᵃᵈᵉ, γʰᵒˡᵈ), one dot each. The line joins the Pareto optimal ones. Simplified: diagonal risk model, and a weight band per stock instead of the leverage limit. The numbers in the text are the source's.", max(x) + .8, 0, 26, range(0, int(max(x)) + 1, 5), (5, 10, 15, 20)); assert min(y) > 0 and max(y) < 26; [a.dot(p, "mute", 1.6) for p in P]; a.line(Q, "a", 2); [a.dot(p, "a", 2.8) for i, p in enumerate(Q) if i == 0 or p[0] - Q[i - 1][0] > .06]; a.text(min(Q, key=lambda p: abs(p[0] - 6)), "Pareto front", "nw", "a", dy=-2); F.save(S)

# tuning run
mk = market(11, 760, True); sr = lambda R: R.mean(0) / R.std(0) * 250 ** .5; memo = {}
def look(e):
    """in-sample and out-of-sample Sharpe ratio and turnover at start * 1.25**e, computed for all neighbours of e at once"""
    if e not in memo:
        E = [e] + [tuple(v + d * (i == j) for j, v in enumerate(e)) for i in range(3) for d in (1, -1)]; E = [z for z in E if z not in memo]; G = [(10 * 1.25 ** z[0], 1.25 ** z[1], 1.25 ** z[2]) for z in E]; R, TO = run(mk, G, range(500)); O, _ = run(mk, G, range(500, 750))
        for i, z in enumerate(E): memo[z] = (float(sr(R)[i]), float(sr(O)[i]), float(TO[:, i].mean() * 250))
    return memo[e]
e = (0, 0, 0); H = [(1, *look(e))]; nb = 1; go = True
while go and nb < 60:
    go = False
    for i in range(3):
        for d in (1, -1):
            c = tuple(v + d * (i == j) for j, v in enumerate(e)); nb += 1; s = look(c)
            if s[0] > H[-1][1] and s[2] <= 50: H.append((nb, *s)); e = c; go = True; break
assert H[-1][3] < H[0][3]; print("tuning", e, nb, H); assert all(p[1] < q[1] for p, q in zip(H, H[1:]))
st = lambda i: [q for p, nx in zip(H, H[1:] + [(nb,) + H[-1][1:]]) for q in ((p[0], p[i]), (nx[0], p[i]))]
F = Fig("cvx-portfolio-4-tuning", 800, 290, "Sharpe ratio and turnover along a cyclic parameter search", "", (0, 400)); X = 5 * (nb // 5 + 1); m = max(max(h[1:3]) for h in H); lo = min(min(h[1:3]) for h in H); Y0, Y1 = np.floor(lo - .6), np.ceil(m + .4)
F.cap = f"Our own run on synthetic data (50 stocks, two years in the sample, one year out of it), started at γᵗʳᵃᵈᵉ = γʰᵒˡᵈ = 1; {nb} back-tests. First: Sharpe ratio of the excess return. Second: turnover per year, which falls here. Simplified: diagonal risk model, and a weight band per stock instead of the leverage limit. The numbers in the text are the source's."
a = F.ax((45, 30, 335, 215), (0, X), (Y0, Y1), False); tk = range(0, X, 10); a.axes("", "", tk, [v for v in range(int(Y0) + 1, int(Y1) + 1)]); a.line(st(1), "a", 2.4); a.line(st(2), "b", 2.2, True); a.text((nb, H[-1][1]), "in sample", "nw", "a", dx=6); a.text((nb, H[-1][2]), "out of sample", "nw", "b", dx=6); F.title(212, 18, "Sharpe ratio"); a.text((X / 2, Y0), "back-tests run", "s", dy=17)
tm = max(h[3] for h in H); a = F.ax((445, 30, 335, 215), (0, X), (0, 60), False); a.axes("", "", tk, [20, 40, 60]); a.line(st(3), "a", 2.4); a.line([(0, 50), (nb, 50)], "mute", 1.2, True); a.text((nb, 50), "limit 50", "nw", dx=6); F.title(612, 18, "turnover"); a.text((X / 2, 0), "back-tests run", "s", dy=17); F.save(S)

# single-period against two-period planning
mk = market(1, 750); G = [(p, q, 0) for p in (1, 3, 10, 30, 100, 300, 1000) for q in (1, 1.5, 2, 3, 4)]; fr = {}
F, a = plane("cvx-portfolio-5-mpo", "Two clouds of back-tests with their Pareto frontiers; the two-period one is higher", f"Our own run on synthetic data (50 stocks, 3 years, {len(G)} settings per method, no borrow fee): SPO (dots, dashed) and MPO with H = 2 (open dots, solid). Simplified: diagonal risk model, and a weight band per stock instead of the leverage limit. The numbers in the text are the source's.", 11.5, 0, 45, (0, 2, 4, 6, 8, 10), (10, 20, 30, 40))
for nm, c, da in (("SPO", "b", True), ("MPO", "a", False)): x, y = ann(run(mk, G, range(750), nm == "MPO", 0)[0]); P = [(float(u), float(v)) for u, v in zip(x, y)]; fr[nm] = Q = front(P); [a.dot(p, c, 2.6, open=nm == "MPO") for p in P]; a.line(Q, c, 2.2, da); a.text(Q[-1] if nm == "MPO" else min(Q, key=lambda p: abs(p[0] - 5.3)), nm, "n" if nm == "MPO" else "se", c, dy=-4 if nm == "MPO" else 3)
print("mpo", fr); f = lambda Q, x: np.interp(x, *zip(*Q)); assert all(f(fr["MPO"], s) > f(fr["SPO"], s) for s in lin(max(q[0][0] for q in fr.values()), min(q[-1][0] for q in fr.values()))); F.save(S)

# ---------- lesson 6: shortfall constraints
g = np.random.default_rng(4); m = 10; mu = np.append(g.uniform(1.02, 1.16, m), 1.005); be, idv = g.uniform(.6, 1.4, m), g.uniform(.12, .3, m); C = np.zeros((m + 1, m + 1)); C[:m, :m] = .14 ** 2 * np.outer(be, be) + np.diag(idv ** 2); L = np.vstack([.14 * np.append(be, 0), np.diag(np.append(idv, 0))]); w0 = np.full(m + 1, 1 / (m + 1))
x = cp.Variable(m + 1); s, cap = cp.norm(L @ (w0 + x)), cp.Parameter(nonneg=True); base = [cp.sum(x) + .01 * cp.norm1(x[:m]) <= 0, w0[:m] + x[:m] >= -.005, w0[m] + x[m] >= -.5]; k1, k2 = norm.ppf(.8), norm.ppf(.97); obj = cp.Maximize(mu @ (w0 + x))
cp.Problem(obj, base + [k1 * s <= mu @ (w0 + x) - .9, k2 * s <= mu @ (w0 + x) - .7]).solve(solver="CLARABEL"); mo, so = float(mu @ (w0 + x.value)), float(np.linalg.norm(L @ (w0 + x.value))); print("shortfall optimum", mo, so); assert abs(k2 * so - (mo - .7)) < 1e-5 and k1 * so < mo - .9 - .002
pr = cp.Problem(obj, base + [s <= cap]); Fr = []
for v in lin(.0, .34, 34):
    cap.value = v; pr.solve(solver="CLARABEL")
    if pr.status == "optimal": Fr.append((v, float(pr.value)))
assert abs(np.interp(so, *zip(*Fr)) - mo) < 1e-3
F = Fig("cvx-portfolio-6-shortfall", 820, 310, "The return distribution with two forbidden corners, and the frontier with the two shortfall lines", "Our own synthetic instance (10 stocks and a riskless asset). First: the distribution function of the optimal portfolio must stay out of both shaded corners; it touches the 3% one. Second: the optimum is where the frontier meets the 3% line; portfolios must lie above both lines.", (0, 410))
a = F.ax((45, 30, 345, 235), (.3, 1.75), (0, 1.05), False); [a.poly([(.3, p), (v, p), (v, 1), (.3, 1)], c, w=1.3) for v, p, c in ((.9, .2, "b"), (.7, .03, "c"))]; a.axes("", "", [.5, .7, .9, 1.1, 1.3, 1.5], [.2, .5, 1]); cdf = lambda v: float(norm.cdf((v - mo) / so)); assert cdf(.9) < .2 and abs(cdf(.7) - .03) < 1e-4; a.curve(cdf, .3, 1.7, "a", 2.5); a.dot((.7, .03), "c"); a.text((1.02, 0), "return", "s", dy=17); F.title(217, 18, "prob(return ≤ a)"); a.text((.5, .6), "3% corner", "c", "ink"); a.text((.8, .8), "20%", "c", "ink"); a.text((.8, .8), "corner", "c", "ink", dy=16)
a = F.ax((460, 30, 345, 235), (0, .36), (.65, 1.45), False); a.axes("", "", [0, .1, .2, .3], [.7, .9, 1.1, 1.3], origin=(0, .65)); a.line(Fr, "a", 2.5)
for k, v, c, l in ((k1, .9, "b", "20% line"), (k2, .7, "c", "3% line")): a.line([(0, v), (.34, v + .34 * k)], c, 1.8, True); a.text((.34, v + .34 * k), l, "nw" if k == k2 else "se", c, dx=0 if k == k2 else -40, dy=2 if k == k2 else 14)
a.dot((so, mo)); a.text((so, mo), "optimum", "nw", "ink"); a.text((.18, .65), "standard deviation of the return", "s", dy=17); a.text((.09, np.interp(.09, *zip(*Fr))), "frontier", "n", "a", dy=-5); F.title(632, 18, "mean return"); F.save(S)

# fixed costs: the five-asset instance of the lesson
mu = np.array([1.10, 1.08, 1.06, 1.05, 1.12, 1.0]); vo = np.array([.2, .18, .15, .12, .3]); Sg = np.outer(vo, vo) * (.3 + .7 * np.eye(5)); L = np.linalg.cholesky(Sg).T; Si = np.sqrt(np.diag(np.linalg.inv(Sg))); w0 = np.full(6, 1 / 6); x, rb, rs, off, fix, cap = cp.Variable(6), cp.Parameter(5, nonneg=True), cp.Parameter(5, nonneg=True), cp.Parameter(5, nonneg=True), cp.Parameter(nonneg=True), cp.Parameter(nonneg=True)
pr = cp.Problem(cp.Maximize(mu @ (w0 + x)), [cp.sum(x) + rb @ cp.pos(x[:5]) + rs @ cp.neg(x[:5]) + fix <= 0, w0[:5] + x[:5] >= -.05, w0[5] + x[5] >= -.5, cp.norm(L @ (w0[:5] + x[:5])) <= cap, cp.abs(x[:5]) <= off])
def solve(sig, b, s, f=0., on=np.ones(5)):
    rb.value, rs.value, off.value, fix.value, cap.value = b, s, 20. * on, f, sig; pr.solve(solver="CLARABEL"); return (float(pr.value), x.value[:5].copy()) if pr.status == "optimal" else (-np.inf, None)
one = np.ones(5)
def four(sig, beta):
    """relaxation bound, exact optimum over the 32 patterns, heuristic after polishing, and the plan that ignored the fixed costs, made to pay them"""
    al = .01; u, l = np.maximum(sig * Si - 1 / 6, 1e-3), .05 + 1 / 6; ub, xx = solve(sig, beta / u + al, (beta / l + al) * one)
    for _ in range(8): c = beta / (np.abs(xx) + 1e-3) + al; xx = solve(sig, c, c)[1]
    pay = lambda on: solve(sig, al * one, al * one, beta * on.sum(), on)[0]; return ub, max(pay(np.array(p, float)) for p in product((0, 1), repeat=5)), pay((np.abs(xx) > 2e-3) * 1.), pay((np.abs(solve(sig, al * one, al * one)[1]) > 1e-5) * 1.)
v = four(.15, .01); print("fixed", v); assert abs(v[0] - 1.09) < 1e-4 and abs(v[1] - 1.08359) < 2e-5 and abs(v[2] - 1.08359) < 2e-5 and abs(v[3] - 1.0546) < 1e-4
XS = [.08 + .01 * i for i in range(15)]; A = [four(s, .01) for s in XS]; XB = [0, .002, .004, .006, .008, .01, .0125, .015, .0175, .02]; B = [four(.15, b) for b in XB]
for V in (A, B): assert all(t[0] >= t[1] - 1e-6 and t[1] >= t[2] - 1e-6 and t[1] >= t[3] - 1e-6 for t in V)
print("heuristic gaps", [round(t[1] - t[2], 5) for t in A + B], "ignore", [round(t[1] - t[3], 4) for t in B])
F = Fig("cvx-portfolio-6-fixed", 820, 330, "Expected return of four portfolios against the risk limit, and against the size of the fixed cost", "Our own run on the five-asset instance worked out below. First: β = 0.01, risk limit varied. Second: risk limit 0.15, β varied. Dashed: upper bound from the relaxation; line: exact optimum; open dots: heuristic; lowest line: fixed costs ignored in the plan, then paid.", (0, 410))
for X0, XX, V, xt, xl, t in ((45, XS, A, (.1, .15, .2), "risk limit σ_{max}", "return, β = 0.01"), (460, XB, B, (0, .01, .02), "fixed cost β", "return, σₘₐₓ = 0.15")):
    pad = (XX[-1] - XX[0]) * .06; y0 = np.floor(min(t_[3] for t_ in V) * 50 - .2) / 50; y1 = np.ceil(max(t_[0] for t_ in V) * 50 + .2) / 50; a = F.ax((X0, 30, 345, 250), (XX[0] - (pad if XX[0] else 0), XX[-1] + pad), (y0, y1), False); a.axes("", "", xt, [round(z, 2) for z in np.arange(y0 + .02, y1 - .005, .02)])
    a.line(list(zip(XX, [q[0] for q in V])), "g", 2, True); a.line(list(zip(XX, [q[1] for q in V])), "a", 2.2); a.line(list(zip(XX, [q[3] for q in V])), "c", 2); [a.dot((s, q[2]), "b", 3.6, open=True) for s, q in zip(XX, V)]; a.math(((XX[0] + XX[-1]) / 2, y0), xl, "s", "mute", dy=17); F.title(X0 + 172, 18, t)
    i = len(XX) - 4; a.text((XX[i], V[i][3]), "ignoring fixed costs", "sw" if X0 > 100 else "s", "c", dy=6 if X0 < 100 else -4); a.text((XX[i], V[i][0]), "upper bound", "ne" if X0 > 100 else "nw", "g")
F.save(S)
