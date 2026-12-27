"""Figures for cvx-algorithms-4 (self-concordance).   python tools/figs/cvx_algorithms_4.py"""
from cvx_algorithms import *

h = lambda l: -(l + math.log1p(-l)) if l < 1 else math.inf; lc = exact(lambda l: h(l) - l * l if l > .1 else -1, .9); assert .68 < lc < .69 and all(h(l) <= l * l for l in np.linspace(0, .68, 200))
F = Fig("cvx-algorithms-4-selfconc", 420, 290, "The function minus lambda minus log of one minus lambda stays below lambda squared up to 0.68", "Up to λ = 0.68 the solid curve is below the dashed parabola λ²; after that it runs off to infinity at λ = 1.")
a = plot(F, (40, 14, 360, 232), (0, 1), (0, 2), (0, .2, .4, .6, .8, 1), (0, 1, 2), "λ"); end = exact(lambda l: h(l) - 2, .5); a.line([(lc, 0), (lc, lc * lc)], "g", 1.2, True); a.curve(lambda l: l * l, 0, 1, "b", 2, True); a.curve(h, 0, end, "a", 2.4); a.dot((lc, lc * lc), "g"); a.math((.7, 1.45), "−(λ + log(1 − λ))", "c", "a", dx=-28) ; a.math((.9, .81), "λ^2", "se", "b"); a.math((lc, 0), "0.68", "ne", "g", 12); F.save(S)

def instance(r, m, n):
    """a bounded instance: Newton from 0 converges, and then d = 1/(b - Ax) > 0 has A'd = 0"""
    while True:
        A = r.standard_normal((m, n)); b = r.uniform(0, 1, m); x = np.zeros(n)
        for k in range(60):
            d = 1 / (b - A @ x); g = A.T @ d; B = A * d[:, None]; dx = -np.linalg.solve(B.T @ B, g); l2 = -g @ dx
            if l2 < 1e-16: return A, b - A @ x
            q = -d * (A @ dx); x = x + backtrack(lambda s: logsum(s * q), g @ dx, .1, .8) * dx


def count(A, z, r, gap):
    """Newton steps from a point with f - p* = gap on a random ray from x*; z = b - A x*"""
    u = A @ r.standard_normal(A.shape[1]) / z; s = exact(lambda s: logsum(-s * u) - gap, .01); z = z * (1 - s * u)
    for k in range(200):
        J = z < 1e-3; d = 1 / z[~J]; R = A[~J]; B = R * d[:, None]   # tiny slacks stay in an augmented system: B'B alone would lose all digits
        dx = np.linalg.solve(np.block([[B.T @ B, A[J].T], [A[J], -np.diag(z[J] ** 2)]]), np.r_[-R.T @ d, -z[J]])[:A.shape[1]]; q = -(A @ dx) / z; l2 = q @ q
        if l2 <= 1e-10: return k
        z = z * (1 + backtrack(lambda s: logsum(s * q), -l2, .1, .8) * q)


r = np.random.default_rng(1); D = {}
for m, n in ((100, 50), (1000, 500), (1000, 50)):
    D[m, n] = []; J = None
    for i in range(50):
        if m == 100 or i % (5 if n == 500 else 1) == 0: J = instance(r, m, n)
        gap = r.uniform(.05, 35); D[m, n].append((gap, count(*J, r, gap)))
al = [p for v in D.values() for p in v]; print({k: (min(c for _, c in v), max(c for _, c in v)) for k, v in D.items()}, "slope", max((c - 6) / g for g, c in al if g > 3), np.polyfit(*zip(*al), 1)); assert all(c <= 1.5 * g + 6 < 375 * g + 6 for g, c in al)
F = Fig("cvx-algorithms-4-scatter", 440, 330, "Number of Newton iterations against the initial gap for 150 instances", "")
F.cap = "Our own 150 runs, 50 per size: circles m = 100, n = 50; squares m = 1000, n = 500 (10 problems, 5 starts each); diamonds m = 1000, n = 50. Dashed: 1.5(f(x⁽⁰⁾) − p⋆) + 6. The counts in the text are the source’s; ours go up to " + f"{max(c for _, c in al)}."
a = plot(F, (40, 26, 388, 260), (0, 36), (0, 60), range(0, 36, 5), range(0, 61, 10), "f(x^{(0)}) − p^⋆", "iterations"); a.line([(0, 6), (36, 60)], "mute", 1.2, True)
for (k, v), c in zip(D.items(), ("a", "b", "c")):
    for p in v:
        if k == (100, 50): a.dot(p, c, 3, True); continue
        x, y = a.px(p); w = 2.9 if c == "b" else 3.9; P = [(x - w, y - w), (x + w, y - w), (x + w, y + w), (x - w, y + w)] if c == "b" else [(x, y - w), (x + w, y), (x, y + w), (x - w, y)]
        a._add(f'<path class="o-{c}" d="M' + "L".join(f"{r1(s)} {r1(t)}" for s, t in P) + 'Z"/>')
F.save(S)
