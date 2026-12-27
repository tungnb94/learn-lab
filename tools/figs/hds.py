"""Figures for the subject hds (high-dimensional statistics).   python tools/figs/hds.py"""
import numpy as np
from scipy.stats import norm
from figlib import *
S = "hds"
Z = lambda x, y: list(zip(map(float, x), map(float, y)))


def plot(F, box, x, y, xl="", yl="", xt=(), yt=(), **k):
    """axes with the x label a little higher when it has a subscript"""
    a = F.ax(box, x, y, equal=False); a.axes("", yl, xt, yt, **k); o = k.get("origin") or (x[0], y[0])
    if xl: a.math((x[1], o[1]), xl, "nw", "mute", dx=4, dy=-4 if "_" in xl else 0)
    return a


# ---------- hds-conc-1: Chernoff against exact confidence width
C, E = (lambda d: np.sqrt(2 * np.log(2 / d))), (lambda d: norm.isf(d / 2)); d = np.geomspace(5e-4, .5, 80); assert np.all(C(d) > E(d)) and abs(C(.05) - 2.716) < 1e-3 and abs(E(.05) - 1.960) < 1e-3 and abs(C(.001) - 3.899) < 1e-3 and abs(E(.001) - 3.291) < 1e-3
F = Fig("hds-conc-1-width", 460, 270, "Half-width of the Chernoff and of the exact confidence interval against delta", "Half-width of the interval for a normal mean, in units of σ/√n, against δ (logarithmic axis). Dots: δ = 5% and δ = 0.1%.")
a = plot(F, (34, 14, 410, 226), (-3.45, -.15), (0, 4.6), "δ", "half-width", [(np.log10(t), l) for t, l in ((.001, "0.001"), (.01, "0.01"), (.05, "0.05"), (.5, "0.5"))], [1, 2, 3, 4]); a.line(Z(np.log10(d), C(d)), "c", 2.2); a.line(Z(np.log10(d), E(d)), "a", 2.2, True)
for t in (.05, .001): x = float(np.log10(t)); a.line([(x, float(E(t))), (x, float(C(t)))], "mute", 1); a.dot((x, float(C(t))), "c"); a.dot((x, float(E(t))), "a")
a.text((-1.95, float(C(10 ** -1.95))), "Chernoff", "ne", "c"); a.text((-2.0, float(E(10 ** -2.0))), "exact", "sw", "a"); F.save(S)

# ---------- hds-conc-2: Gaussian centre, exponential tails (Bernstein (4) with nu = b = 1, n = 4)
n = 4; r = n ** .5; f = lambda t: np.exp(-.5 * min(t * t, r * abs(t))); assert abs(f(r - 1e-9) - f(r + 1e-9)) < 1e-6 and f(4) > 5 * np.exp(-8)
F = Fig("hds-conc-2-regimes", 460, 240, "A bell curve with exponential tails outside plus and minus root n", "The bound (4) for the normalised sum √n·X̄ with ν = b = 1, drawn for n = 4: Gaussian between ±√n, exponential outside. Dashed: the Gaussian curve continued.")
a = plot(F, (16, 14, 428, 196), (-5.2, 5.2), (0, 1.12), "t", "", [(-r, "−√n"), (0, "0"), (r, "√n")], [], origin=(-5.2, 0)); a.poly([(-r, 0)] + [(t, float(f(t))) for t in np.linspace(-r, r, 61)] + [(r, 0)], "a", edge=False)
for s in (-1, 1): a.line([(s * r, 0), (s * r, .95)], "mute", 1.3); a.line([(s * t, float(np.exp(-t * t / 2))) for t in np.linspace(r, 4.6, 30)], "a", 1.6, True); a.line([(s * t, float(f(t))) for t in np.linspace(r, 5, 40)], "c", 2.2)
a.line([(t, float(f(t))) for t in np.linspace(-r, r, 81)], "a", 2.2); a.text((0, .3), "Gaussian", "c", "a"); a.text((3.5, .2), "exponential", "c", "c"); a.text((-3.5, .2), "exponential", "c", "c"); F.save(S)

# ---------- hds-cov-1: one maximal separated set is a net and a packing
K = [(.3, 1.3), (1.7, .2), (4.3, .4), (5.5, 2.0), (4.4, 3.7), (1.5, 3.6)]; c0 = np.mean(K, axis=0); X, Y = np.meshgrid(np.linspace(0, 6, 121), np.linspace(0, 4, 81)); G = np.c_[X.ravel(), Y.ravel()]
ins = lambda P: np.all([(q[0] - p[0]) * (P[:, 1] - p[1]) - (q[1] - p[1]) * (P[:, 0] - p[0]) >= -1e-9 for p, q in zip(K, K[1:] + K[:1])], axis=0); G = np.vstack([G[ins(G)], [(p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])) for p, q in zip(K, K[1:] + K[:1]) for t in np.linspace(0, 1, 60)]]); eps = 1.72; rng = np.random.default_rng(0); best = None
for _ in range(3000):                      # the greedy algorithm of the lesson from random starts; keep the best spread set of six
    N = []; o = G[rng.permutation(len(G))]
    while len(o): N.append(o[0]); o = o[np.linalg.norm(o - o[0], axis=1) > eps * 1.02]
    if len(N) == 6: N = np.array(N); cov = np.linalg.norm(G[:, None] - N, axis=2).min(1).max(); best = min(best or (9, None), (cov, N), key=lambda t: t[0])
cov, N = best; D = np.linalg.norm(N[:, None] - N, axis=2)[np.triu_indices(6, 1)]; print("cov-1", cov, D.min()); eps = 1.4; assert cov < eps < D.min()      # any eps between the two numbers works
F = Fig("hds-cov-1-nets", 720, 320, "A polygon covered by six discs, and the same six points with disjoint discs of half the radius", "Six ε-separated points that form a maximal set. First: the discs of radius ε around them cover the polygon K, so they are an ε-net. Second: the discs of radius ε/2 are disjoint.", (0, 360))
for x0, q, col in ((0, eps, "b"), (360, eps / 2, "g")):
    a = F.ax((x0 + 8, 8, 344, 304), (-1.2, 7.0), (-1.6, 5.5)); a.poly(K, "a", w=2); [a.ellipse(tuple(map(float, p)), ((q, 0), (0, q)), col, True, 1.3, n=60) for p in N]; [a.dot(tuple(p)) for p in N]; k = N[np.argmax(N[:, 0])]; a.line([tuple(k), (k[0] + q * .8, k[1] + q * .6)], "ink", 1.4); a.math((k[0] + q * .8, k[1] + q * .6), "ε" if q == eps else "ε/2", "ne")
F.save(S)

# ---------- hds-eb-3: tail numerator against denominator
F0, F1 = norm.sf, lambda z: norm.sf((z - 2.5) / 2 ** .5); num, den = (lambda z: .9 * F0(z)), (lambda z: .9 * F0(z) + .1 * F1(z)); z0 = 2.0; q = (float(den(z0)), float(num(z0))); fd = float(.9 * norm.pdf(z0) / (.9 * norm.pdf(z0) + .1 * norm.pdf((z0 - 2.5) / 2 ** .5) / 2 ** .5)); assert abs(q[1] / q[0] - .24) < .005 and abs(fd - .65) < .005
F = Fig("hds-eb-3-slopes", 460, 300, "The curve of the null tail against the total tail, with a secant from the origin and a tangent", "The curve for the library example of this section, with the point z = 2: the line from the origin has slope Fdr = 0.24, the tangent (dashed) has slope fdr = 0.65.")
a = plot(F, (44, 14, 400, 256), (0, .2), (0, .11), "F̄(z)", "π_0F̄_0(z)", [.05, .1, .15], [.05, .1]); zz = np.linspace(6, 1.36, 90); P = [p for p in Z(den(zz), num(zz)) if p[1] < .104]; a.line([(0, 0), (q[0] * 1.9, q[1] * 1.9)], "g", 1.8); a.line([(q[0] + s, q[1] + s * fd) for s in (-.03, .075)], "c", 1.8, True); a.line([(0, 0)] + P, "a", 2.4); a.dot(q); a.dot((0, 0), "ink", 3); a.math(q, "z = 2", "nw", dx=-4)
a.text((q[0] * 1.9, q[1] * 1.9), "slope Fdr", "s", "g", dx=-4, dy=10); a.text((q[0] + .075, q[1] + .075 * fd), "slope fdr", "ne", "c", dx=-4, dy=6); F.save(S)

# ---------- hds-mult-2: Benjamini-Hochberg on the five p-values worked out in the lesson
p = [.004, .021, .028, .039, .20]; R = max(k for k in range(1, 6) if p[k - 1] <= .01 * k); assert R == 4 and p[1] > .02
F = Fig("hds-mult-2-bh", 460, 280, "Sorted p-values against rank with the BH line", "The five p-values of the example below, α = 0.05. The last point on or below the line is k = 4, so ranks 1 to 4 (filled) are rejected, also rank 2, which lies above the line."); a = plot(F, (46, 14, 396, 236), (0, 5.6), (0, .062), "k", "p_{(k)}", [1, 2, 3, 4, 5], [.01, .02, .03, .04, .05]); a.poly([(0, 0), (4.25, 0), (4.25, .06), (0, .06)], "mute", edge=False); a.line([(0, 0), (4.65, .0465)], "b", 2)
[a.dot((k, v), "a", 5) for k, v in enumerate(p[:4], 1)]; a.arrow((5, .0555), (5, .0615), "mute", 1.4); a.text((5, .0555), "0.20", "s", "mute"); a.math((4.65, .0465), "αk/n", "se", "b", dx=-8); a.text((1.0, .055), "rejected", "c", "mute"); F.save(S)

# ---------- hds-pca-2: Marchenko-Pastur density
def mp(x, g): l, u = (1 - g ** .5) ** 2, (1 + g ** .5) ** 2; return np.sqrt(np.maximum((u - x) * (x - l), 0)) / (2 * np.pi * g * x)


F = Fig("hds-pca-2-density", 460, 280, "Marchenko-Pastur densities for three values of gamma", "The density (7) for γ = 1/4, for γ = 0.02 (nearly a semicircle around 1) and for γ = 1 (dashed), which grows without bound at 0."); a = plot(F, (30, 14, 414, 236), (0, 4.3), (0, 2.45), "x", "ρ_γ(x)", [.25, 1, 2.25, 4], [1, 2], )
for g, c, dash in ((.25, "a", False), (.02, "g", False), (1, "c", True)):
    l, u = (1 - g ** .5) ** 2, (1 + g ** .5) ** 2; t = np.linspace(1e-3, np.pi, 121); x = (l + u) / 2 - (u - l) / 2 * np.cos(t); y = mp(x, g); assert abs(np.trapezoid(y * (u - l) / 2 * np.sin(t), t) - 1) < .01; a.line([v for v in Z(x, y) if v[1] < 2.35], c, 2.2, dash)
a.math((1.22, 1.75), "γ = 0.02", "e", "g"); a.math((1.6, .42), "γ = 1/4", "ne", "a"); a.math((3.1, .1), "γ = 1", "ne", "c"); F.save(S)

# ---------- hds-ridge-1 and hds-ridge-2: limiting risks
def risk(g, r2, miss=0.0): return miss * r2 + (((miss * r2 + 1) * g / (1 - g)) if g < 1 else ((1 - miss) * r2 * (1 - 1 / g) + (miss * r2 + 1) / (g - 1)))


def riskplot(name, alt, cap, curves, top, null):
    F = Fig(name, 460, 300, alt, cap); lx = np.log10; a = plot(F, (32, 14, 412, 256), (-1.05, 1.45), (0, top), "γ", "risk", [(lx(t), l) for t, l in ((.1, "0.1"), (.2, "0.2"), (.5, "0.5"), (1, "1"), (2, "2"), (5, "5"), (10, "10"))], list(range(2, int(top), 2)), origin=(-1.05, 0)); a.line([(0, 0), (0, top * .96)], "mute", 1, True)
    if null: a.line([(-1.05, null), (1.3, null)], "mute", 1.1)
    for (f, c, dash, lab, at) in curves:
        for lo, hi in ((-1, -.005), (.005, 1.05)): L = [(float(t), float(f(10 ** t))) for t in (np.linspace(abs(lo) ** .5, abs(hi) ** .5, 130) ** 2 * np.sign(hi))]; a.line([p for p in L if p[1] < top * .96], c, 2, dash)
        if lab: a.text((1.05, float(f(10 ** 1.05))) if at is None else at, lab, "e", c, 12, dx=-2)
    return F, a


g = np.linspace(1.01, 30, 200000); v = 5 * (1 - 1 / g) + 1 / (g - 1); assert abs(v.min() - 3.47) < .005 and abs(g[v.argmin()] - 1.81) < .01 and np.all(np.diff(1 - 1 / g + 1 / (g - 1)) < 0)
F, a = riskplot("hds-ridge-1-risk", "Limiting risk of min-norm least squares against gamma for four signal-to-noise ratios", "Limiting risk (9) with σ² = 1 for SNR = 1, 2, 3 and 5, logarithmic γ axis. For γ < 1 the curves coincide. Dot: the dip to 3.47 at γ = 1.81 for SNR 5.", [(lambda t, s=s: risk(t, s), c, d_, f"SNR {s}", None) for s, c, d_ in ((1, "c", False), (2, "g", True), (3, "b", False), (5, "a", False))], 10, None); a.dot((float(np.log10(1.809)), 3.472), "a"); F.save(S)
Ra = lambda t, e: risk(t, 5, (1 + t) ** -e); chk = {}
for e, w in ((1, (None, 4.62, 5.3)), (2, (4.59, 4.09, 2.8)), (5, (2.22, 3.52, 1.9))): lo, hi = [Ra(t, e) for t in np.linspace(.001, .99, 2000)], [(Ra(t, e), t) for t in np.linspace(1.01, 20, 20000)]; m = min(hi); assert abs(m[0] - w[1]) < .006 and abs(m[1] - w[2]) < .06 and (w[0] is None or abs(min(lo) - w[0]) < .006)
F, a = riskplot("hds-ridge-2-arrival", "Limiting risk against gamma when the signal arrives at three speeds", "The risk Rₐ(γ) for r² = 5, σ² = 1 and a = 1, 2, 5, logarithmic γ axis. Horizontal line: the null risk 5. For a = 1 and 2 the lowest point is beyond γ = 1, for a = 5 it is before.", [(lambda t, e=e: Ra(t, e), c, d_, "", None) for e, c, d_ in ((1, "c", False), (2, "b", True), (5, "a", False))], 12, 5)
a.math((-.6, Ra(10 ** -.6, 1)), "a = 1", "nw", "c", 12, dx=6); a.math((-.42, 4.0), "a = 2", "c", "b", 12); a.math((-.62, 2.1), "a = 5", "c", "a", 12); F.save(S)

# ---------- hds-rmt-3: two bumps, linear shrinkage and the oracle
g, tau, w = 4000 / 18000, np.array([.8, 2.0]), np.array([.625, .375])
def mlow(x):
    """companion Stieltjes transform at x + i0: the root of the Silverstein equation in the upper half plane, or None outside the support"""
    q = np.poly1d; e = [q([t, 1]) for t in tau]; m = q([1, 0]); R = (m * e[0] * e[1] * -float(x) - e[0] * e[1] + m * (e[1] * float(g * w[0] * tau[0]) + e[0] * float(g * w[1] * tau[1]))).roots; r = R[np.argmax(R.imag)]; return r if r.imag > 1e-7 else None


xs = np.linspace(.2, 3.8, 3601); M = [mlow(x) for x in xs]; den = np.array([0 if m is None else m.imag / np.pi / g for m in M]); xi = np.array([np.nan if m is None else 1 / (x * abs(m) ** 2) for x, m in zip(xs, M)]); assert abs(np.trapezoid(den, xs) - 1) < .002
on = den > 0; ed = np.flatnonzero(np.diff(on.astype(int))); assert len(ed) == 2     # the support is one interval: the bumps are not separate
lo, hi = float(xs[ed[0]]), float(xs[ed[1]]); mu = 1.25; rho = .3375 / (.3375 + g * mu ** 2); lin = lambda x: mu + rho * (x - mu); mid = (xs > 1) & (xs < 1.6); dip = float(xs[mid][den[mid].argmin()]); print("rmt-3 support", lo, hi, "dip", dip, den[mid].min(), "rho", rho)
rng = np.random.default_rng(0); pp, nn = 800, 3600; sd = np.sqrt(np.repeat(tau, [500, 300])); A = rng.normal(size=(nn, pp)) * sd; la, U = np.linalg.eigh(A.T @ A / nn); emp = (U ** 2 * sd[:, None] ** 2).sum(0); assert np.mean(abs(emp - np.interp(la, xs[on], xi[on]))) < .06
at = lambda x: float(np.interp(x, xs[on], xi[on])); assert all(at(x) > x > lin(x) for x in (1.4, 1.5, 1.6)) and at(1.1) < 1 and at(1.5) > 1.6
F = Fig("hds-rmt-3-bumps", 840, 300, "Limiting density of the sample eigenvalues with two bumps, and three shrinkage rules", "Limits for the population of the text, from the Marchenko–Pastur equation. First: density of the sample eigenvalues; crosses mark the true values 0.8 and 2. Second: the oracle ξ (solid), linear shrinkage (dashed), no shrinkage (thin).", (0, 420)); top = float(den.max()) * 1.18
P = np.r_[np.arange(ed[0] + 1, ed[0] + 60, 6), np.arange(ed[0] + 60, ed[1] - 60, 20), np.arange(ed[1] - 60, ed[1] + 1, 6)]
a = plot(F, (34, 14, 370, 256), (0, 3.7), (0, top), "x", "ρ(x)", [0, 1, 2, 3], [.5, 1]); a.poly([(lo, 0)] + Z(xs[P], den[P]) + [(hi, 0)], "a", w=2)
for t in tau: h = .045; k = h * a.sx / a.sy; a.line([(t - h, .06 - k), (t + h, .06 + k)], "c", 2); a.line([(t - h, .06 + k), (t + h, .06 - k)], "c", 2)
a = plot(F, (456, 14, 370, 256), (0, 3.7), (0, 3.4), "x", "ξ(x)", [0, 1, 2, 3], [(.8, "0.8"), (1.25, "1.25"), (2, "2"), (3, "3")]); a.line([(.15, .15), (3.3, 3.3)], "mute", 1.1); a.line([(x, lin(x)) for x in (lo, hi)], "b", 2, True); a.line(Z(xs[P], xi[P]), "a", 2.6)
a.dot((mu, mu), "ink", 3); a.math((3.25, at(3.25)), "ξ", "s", "a", 16, dy=3); a.text((2.3, lin(2.3)), "linear", "se", "b"); a.text((2.72, 2.95), "no shrinkage", "w", "mute"); F.save(S)

# ---------- hds-sparse-1: synthetic digits, 16 x 16 pixels
yy, xx = np.mgrid[0:16, 0:16]; pix = np.c_[xx.ravel(), 15 - yy.ravel()] / 15.0; arc = lambda cx, cy, rx, ry, s, t, n=14: [(cx + rx * np.cos(u), cy + ry * np.sin(u)) for u in np.linspace(np.radians(s), np.radians(t), n)]
DG = {0: [arc(.5, .5, .26, .38, 0, 360)], 1: [[(.35, .7), (.55, .9), (.55, .1)]], 2: [arc(.5, .67, .24, .22, 160, -40) + [(.25, .12), (.78, .12)]], 3: [arc(.46, .7, .24, .19, 150, -80) + arc(.46, .31, .27, .21, 80, -150)], 4: [[(.62, .1), (.62, .9), (.2, .38), (.82, .38)]], 5: [[(.75, .88), (.33, .88), (.3, .54)] + arc(.48, .34, .25, .23, 110, -150)], 6: [[(.68, .9), (.42, .7)] + arc(.5, .33, .24, .22, 170, 530, 20)], 7: [[(.22, .88), (.78, .88), (.42, .1)]], 8: [arc(.5, .7, .19, .18, 0, 360), arc(.5, .31, .24, .21, 0, 360)], 9: [arc(.48, .67, .22, .21, 0, 360) + [(.66, .1)]]}


def img(k, rng):
    th, sh = rng.normal() * .05, rng.normal() * .07; B = np.array([[np.cos(th), sh - np.sin(th)], [np.sin(th), np.cos(th)]]) * rng.uniform(.93, 1.05, 2); c = rng.normal(size=2) * .012; wd = rng.uniform(.055, .08); D = np.full(256, 9.0)
    for st in DG[k]:
        Q = (np.array(st) - .5) @ B.T + .5 + c + rng.normal(size=(len(st), 2)) * .006
        for p, q in zip(Q, Q[1:]): v = q - p; t = np.clip(((pix - p) @ v) / (v @ v + 1e-12), 0, 1); D = np.minimum(D, np.linalg.norm(pix - p - t[:, None] * v, axis=1))
    return np.exp(-(D / wd) ** 2 / 2)


rng = np.random.default_rng(4); mu6 = img(6, rng); s = .3; Y = mu6 + s * rng.normal(size=256); p = 30; X = np.array([img(k % 10, rng) for k in range(p)]).T; assert np.linalg.matrix_rank(X) == p; fit = X @ np.linalg.lstsq(X, Y, rcond=None)[0]; mse = lambda v: float(np.mean((v - mu6) ** 2)); print("sparse-1 mse noisy", mse(Y), "fit", mse(fit), "s2 p/n", s * s * p / 256); assert mse(fit) < mse(Y) / 2
F = Fig("hds-sparse-1-digit", 660, 230, "A digit six with 256 pixels, a noisy copy and a reconstruction from other digit images", f"Synthetic 16×16 digits, our own. The true μ*, the noisy Y (σ = 0.3, MSE {mse(Y):.2f}) and the least squares fit on {p} other synthetic digits of all ten kinds (MSE {mse(fit):.2f}).", (0, 220, 440))
for k, (v, tt) in enumerate(((mu6, "μ*"), (Y, "Y"), (fit, ""))):
    F.title(220 * k + 110, 17, tt) if tt else F.items.append((2, '<text class="t-ink" font-weight="600" text-anchor="end" x="550" y="18">X</text><text class="t-ink" font-weight="600" text-anchor="middle" x="555.5" y="18">θ</text><path class="s-ink" stroke-width="1.4" d="M552.5 5.5L555.8 2.5L559 5.5"/>')); a = F.ax((220 * k + 14, 26, 192, 192), (0, 16), (0, 16)); lv = np.round(np.clip(v, 0, 1) * 8).astype(int)
    for q in range(1, 9): d_ = "".join(f"M{r1(a.X + 12 * (i % 16))} {r1(a.Y + 12 * (i // 16))}h12v12h-12z" for i in np.flatnonzero(lv == q)); d_ and a._add(f'<path class="d-ink" style="fill-opacity:{q / 8:.2f}" d="{d_}"/>')
    a.line([(0, 0), (16, 0), (16, 16), (0, 16), (0, 0)], "mute", 1)
F.save(S)

# ---------- hds-sparse-2: hard and soft thresholding
F = Fig("hds-sparse-2-maps", 380, 360, "Hard and soft thresholding with threshold one", "Thresholding with u = 1. The hard rule (solid) jumps to the diagonal at ±1, the soft rule (dashed) is continuous and stays at distance 1 from the diagonal."); a = F.ax((10, 10, 360, 340), (-3, 3), (-2.9, 2.9)); a.axes("y_j", "", [-2, -1, 1, 2], [-2, -1, 1, 2], origin=(0, 0)); a.line([(-1, -1), (1, 1)], "mute", 1)
a.line([(-1, 0), (1, 0)], "a", 2.6)
for t in (-1, 1): a.line([(t, t), (2.6 * t, 2.6 * t)], "a", 2.6); a.line([(0, 0), (t, 0), (2.8 * t, 1.8 * t)], "c", 2.2, True); a.dot((t, 0), "a", 3.8); a.dot((t, t), "a", 3.8, True)
a.text((1.95, 2.3), "hard", "w", "a"); a.text((2.2, 1.1), "soft", "se", "c"); F.save(S)
