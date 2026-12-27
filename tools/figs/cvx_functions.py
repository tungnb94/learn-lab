"""Figures for the module cvx-functions.   python tools/figs/cvx_functions.py"""
from figlib import *
from math import exp, log, sqrt, pi
S = "convex-opt"
lin = lambda a, b, n=120: [a + (b - a) * i / n for i in range(n + 1)]
def bisect(f, a, b):
    """root of f between a and b (one sign change)"""
    assert f(a) * f(b) <= 0
    for _ in range(80):
        m = (a + b) / 2; a, b = (m, b) if f(a) * f(m) > 0 else (a, m)
    return (a + b) / 2
def pchip(P):
    """monotone cubic interpolation: no wiggles between the given points"""
    from scipy.interpolate import PchipInterpolator
    g = PchipInterpolator(*zip(*P)); return lambda t: float(g(t))
def drop(a, p, y0=0, l=None, dx=0): a.line([p, (p[0], y0)], "mute", 1, True); l and a.math((p[0], y0), l, "s", dx=dx)


# ---------- lesson 1
f = lambda x: .16 * (x - 3) ** 2 + .012 * (x - 3) ** 4 + .55; df = lambda x: .32 * (x - 3) + .048 * (x - 3) ** 3
x, y, th = .9, 5.4, .4; assert all(f(t * x + (1 - t) * y) <= t * f(x) + (1 - t) * f(y) + 1e-12 for t in lin(0, 1))
F = Fig("cvx-functions-1-chord", 440, 260, "A bowl-shaped curve with a chord above it", "At z = θx + (1 − θ)y the open dot on the chord is θf(x) + (1 − θ)f(y); the dot below it is f(z).")
a = F.ax((20, 10, 400, 215), (0, 6.2), (0, 2.5), False); a.axes(); a.curve(f, .25, 5.85); a.line([(x, f(x)), (y, f(y))], "b", 2); z = th * x + (1 - th) * y; c = th * f(x) + (1 - th) * f(y)
drop(a, (x, f(x)), 0, "x"); drop(a, (y, f(y)), 0, "y"); a.line([(z, 0), (z, c)], "mute", 1, True); a.math((z, 0), "z", "s"); a.dot((x, f(x))); a.dot((y, f(y))); a.dot((z, c), "b", open=True); a.dot((z, f(z)), "a")
a.math((x, f(x)), "(x, f(x))", "ne", dy=-7); a.math((y, f(y)), "(y, f(y))", "nw", dy=-3); a.text((2.6, 1.5), "chord", "c", "b"); a.math((2.2, .33), "f", "c", "a"); F.save(S)

x = 1.7; T = lambda y: f(x) + df(x) * (y - x); assert all(f(t) >= T(t) for t in lin(-1, 7)); y = 4.6
F = Fig("cvx-functions-1-tangent", 440, 290, "A convex curve and its tangent line at one point", "The tangent touches the graph at (x, f(x)) and is below it at every other y.")
a = F.ax((20, 10, 400, 250), (0, 6.2), (-1.0, 2.3), False); a.axes(origin=(0, -1.0)); a.curve(f, .25, 5.75); a.line([(.1, T(.1)), (5.3, T(5.3))], "b", 2); a.dot((x, f(x))); a.math((x, f(x)), "(x, f(x))", "ne", dy=-2); drop(a, (x, f(x)), -1, "x"); drop(a, (y, f(y)), -1, "y"); a.dot((y, f(y)), "a"); a.dot((y, T(y)), "b")
a.math((y, f(y)), "f(y)", "nw"); a.math((y, T(y)), "f(x) + ∇f(x)^T(y − x)", "w", "b", dx=-4, dy=12); F.save(S)

def epi(a, f, x0, x1, top, col="a", w=2.6):
    P = [(t, f(t)) for t in lin(x0, x1, 150)]; assert P[0][1] >= top - 1e-9 and P[-1][1] >= top - 1e-9
    P = [p for p in P if p[1] <= top]; a.poly([(P[0][0], top)] + P + [(P[-1][0], top)], col, edge=False); a.line(P, col, w)
F = Fig("cvx-functions-1-epigraph", 440, 250, "The region above a convex curve is shaded", "The shaded region goes on upwards without end; its lower edge, the graph, belongs to it.")
a = F.ax((20, 10, 400, 230), (0, 6.2), (0, 2.6), False); a.axes("x", "t"); epi(a, f, -.4, 6.4, 2.3); a.math((3, 1.6), "epi f", "c", size=17); a.math((3.1, .53), "f", "s", "a"); F.save(S)

x = 4.3; n = (df(x), -1); assert all(n[0] * (y - x) + n[1] * (t - f(x)) <= 1e-12 for y in lin(0, 6.2) for t in (f(y), f(y) + 1)); T = lambda y: f(x) + df(x) * (y - x)
F = Fig("cvx-functions-1-support", 440, 330, "The epigraph with a supporting line and its normal vector", "The tangent supports epi f at (x, f(x)). Its normal (∇f(x), −1) points down, out of the set.")
a = F.ax((10, 10, 420, 310), (0, 6.4), (-1.3, 3.4)); a.clip(); epi(a, f, -1.2, 7.2, 3.4); a.clip(False); a.line([(.9, T(.9)), (6.3, T(6.3))], "b", 2); a.arrow((x, f(x)), (x + n[0], f(x) + n[1]), "c", 2.2); a.right((x, f(x)), n, (-1, -df(x)), col="mute"); a.dot((x, f(x)))
a.math((x, f(x)), "(x, f(x))", "nw", dy=-4); a.math((x + n[0], f(x) + n[1]), "(∇f(x), −1)", "e", "c", dy=6); a.math((2.9, 2.2), "epi f", "c", size=17); F.save(S)

# ---------- lesson 2
def surface(a, g, xs, ys, pr, col="a", w=.8):
    """grid quads painted from the far side to the near one, so nearer parts hide farther ones"""
    Q = [[(xs[i + p], ys[j + q], g(xs[i + p], ys[j + q])) for p, q in ((0, 0), (1, 0), (1, 1), (0, 1))] for i in range(len(xs) - 1) for j in range(len(ys) - 1)]; far = pr[1]
    for q in sorted(Q, key=lambda q: -sum(far(*p[:2]) for p in q)): a._add(f'<path style="fill:var(--bg)" d="{a._d([pr[0](*p) for p in q], True)}"/>'); a.poly([pr[0](*p) for p in q], col, w=w)
def persp(az, el, sz):
    """parallel projection seen from azimuth az and elevation el"""
    c, s, e, k = math.cos(az), math.sin(az), math.sin(el), math.cos(el) * sz
    return (lambda x, y, z: (-s * x + c * y, k * z - e * (c * x + s * y))), (lambda x, y: -(c * x + s * y))
F = Fig("cvx-functions-2-surfaces", 760, 300, "Two surfaces: x squared over y, and the log of e to the x plus e to the y", "First: x²/y, cut off at height 4; the straight lines through the origin (dot) lie over the rays x = cy. Second: log(eˣ + eʸ), with the diagonal x = y as a heavy line.", (0, 380))
pr = persp(1.2, .42, .8); P3 = pr[0]; a = F.ax((10, 30, 360, 262), (-2.75, 2.75), (-2.25, 3.4), False)
# x = c y, height c^2 y: patches between neighbouring rays, cut where y = 2, |x| = 2 or the height is 4
def ray(c): m = min(2, 2 / abs(c) if c else 9, 4 / c ** 2 if c else 9); assert abs((c * m) ** 2 / m - c * c * m) < 1e-9; return (c * m, m, c * c * m)
cs = sorted([s * c for c in (.2, .4, .6, .8, 1, 1.3, 1.6, 2, 2.7, 4, 8) for s in (1, -1)] + [0])
for p, q in (((-2, 0, 0), (2, 0, 0)), ((2, 0, 0), (2, 2, 0)), ((-2, 0, 0), (-2, 2, 0)), ((-2, 2, 0), (2, 2, 0))): a.line([P3(*p), P3(*q)], "mute", 1)
tri = [[(0, 0, 0)] + [ray(c0 + (c1 - c0) * k / 5) for k in range(6)] for c0, c1 in zip(cs, cs[1:])]
for T in sorted(tri, key=lambda T: -sum(pr[1](*p[:2]) for p in T[1:])): a._add(f'<path style="fill:var(--bg)" d="{a._d([P3(*p) for p in T], True)}"/>'); a.poly([P3(*p) for p in T], "a", w=.9)
a.math(P3(0, 2, 0), "x", "s", "mute"); a.math(P3(2, 1, 0), "y", "w", "mute"); a.math(P3(2, 2, 0), "(2, 2, 0)", "s", "mute", 11.5); a.math(P3(-2, 2, 0), "(−2, 2, 0)", "s", "mute", 11.5, dx=-12, dy=3); a.dot((0, 0), r=3); F.title(190, 20, "x²/y"); F.title(570, 20, "log(eˣ + eʸ)")
g = lambda x, y: log(exp(x) + exp(y)); assert all(0 < g(x, y) - max(x, y) <= log(2) + 1e-12 for x in lin(-2, 2, 40) for y in lin(-2, 2, 40)) and abs(g(1, 1) - 1 - log(2)) < 1e-12
pr = persp(3.62, .5, .62); P3 = pr[0]; a = F.ax((390, 30, 360, 262), (-3, 3), (-2.75, 2.75), False); surface(a, g, lin(-2, 2, 12), lin(-2, 2, 12), pr); a.line([P3(t, t, g(t, t)) for t in lin(-2, 2, 24)], "ink", 2.2)
b = [P3(*p) for p in ((-2, 2, -2), (-2, -2, -2), (2, -2, -2))]; a.line(b, "mute", 1); [a.line([P3(*p, -2), P3(*p, g(*p))], "mute", 1, True) for p in ((-2, 2), (-2, -2), (2, -2))]
a.math(P3(-2, 0, -2), "y", "sw", "mute"); a.math(P3(0, -2, -2), "x", "se", "mute"); a.math(P3(2, 2, g(2, 2)), "x = y", "w", dx=-2, dy=-4); a.math(b[1], "(−2, −2, −2)", "s", "mute", 11.5)
F.save(S)

mu, sg = 1.0, .42; pdf = lambda u: exp(-(u - mu) ** 2 / 2 / sg ** 2) / sg / sqrt(2 * pi); pY = lambda v: pdf(log(v)) / v; m1, m2 = exp(mu), exp(mu + sg ** 2 / 2)
N = 4000; nm = sum(exp(mu + sg * (-6 + 12 * (i + .5) / N)) * pdf(mu + sg * (-6 + 12 * (i + .5) / N)) * 12 * sg / N for i in range(N)); assert abs(nm - m2) < 1e-4 and m2 > m1
F = Fig("cvx-functions-2-jensen", 460, 400, "The exponential curve with the density of X below and the density of f(X) at the side", f"X normal with mean 1 and standard deviation {sg}. The dashed tangent touches the curve at u = E X; the mean of the image, E f(X), is a little higher than f(E X).")
a = F.ax((10, 10, 440, 380), (-1.45, 2.55), (-2.3, 7.4), False); a.arrow((-.35, 0), (2.55, 0), "mute", 1.1); a.arrow((-.35, 0), (-.35, 7.4), "mute", 1.1); a.math((2.55, 0), "u", "nw", "mute", dx=4); a.curve(exp, -.3, 1.97); a.curve(lambda u: m1 + m1 * (u - mu), .15, 2.4, "ink", 1.4, True)
D = [(u, -.5 - 1.55 * pdf(u) / pdf(mu)) for u in lin(mu - 3.1 * sg, mu + 3.1 * sg, 80)]; a.poly(D, "b"); a.math((mu + .5, -1.75), "p(X)", "e", "b")
pk = max(pY(v) for v in lin(.4, 7, 400)); D = [(-1.0 - .42 * pY(v) / pk, v) for v in lin(.45, 7.2, 100)]; a.poly(D, "g"); a.text((-1.28, 6.3), "density", "c", "g"); a.math((-1.28, 5.75), "of f(X)", "c", "g")
for v, l, c in ((m1, "f(E X)", "s"), (m2, "E f(X)", "n")): a.line([(-.35, v), (mu if v == m1 else log(v), v)], "mute", 1, True); a.dot((-.35, v), "a" if v == m1 else "c"); a.math((-.35, v), l, "w", dy=7 if v == m1 else -5)
a.line([(mu, 0), (mu, m1)], "mute", 1, True); a.dot((mu, m1), "a"); a.math((mu, 0), "E X", "s", dy=-3); a.math((1.75, 6.2), "e^u", "nw", "a"); F.save(S)

# ---------- lesson 3
F = Fig("cvx-functions-3-extension", 640, 290, "Epigraph of x squared on the nonnegative numbers, and of the square of the positive part on the whole line", "First: x² with domain x ≥ 0, whose epigraph ends in a wall at x = 0. Second: max{x, 0}² on all of R.", (0, 320))
for x0, k in ((20, 0), (340, 1)):
    a = F.ax((x0, 30, 280, 225), (-.5, 1.12), (0, 1.1), False); h = lambda x: max(x, 0) ** 2; L = lin(0, 1, 60); a.poly(([(-.5, 1), (-.5, 0)] if k else [(0, 1)]) + [(t, h(t)) for t in L], "a", edge=False); a.line(([(-.5, 0)] if k else [(0, 1)]) + [(t, h(t)) for t in L], "a", 2.8)
    a.axes("x", "", [-.5, (0, "0"), (.5, "0.5"), 1], (), origin=(-.5, 0), arrows=False); a.math((.38, .62), "epi h", "c", size=16)
    F.title(x0 + 140, 18, "max{x, 0}², domain R" if k else "x², domain R₊")
    if not k: a.math((-.25, .5), "h̃ = ∞", "c", "mute")
F.save(S)

# ---------- lesson 4
f = lambda x: .22 * (x - 1.2) ** 2 + .02 * (x - 1.2) ** 4 + .75; df = lambda x: .44 * (x - 1.2) + .08 * (x - 1.2) ** 3; y = .95; xs = bisect(lambda t: df(t) - y, 0, 5); fs = y * xs - f(xs); assert abs(fs - max(y * t - f(t) for t in lin(-1, 5, 3000))) < 1e-5 and fs > 0
F = Fig("cvx-functions-4-conjugate", 440, 330, "A convex curve, the line y x through the origin and the parallel line touching the curve", "The largest height of the line yx above the curve is f*(y). The dashed line is yx moved down by f*(y).")
a = F.ax((10, 10, 420, 310), (-1.1, 4.7), (-1.55, 4.1), False); a.axes("x", "", origin=(0, 0)); a.curve(f, -1.0, 4.15); a.line([(-1, -y), (4.2, 4.2 * y)], "b", 2); a.line([(-.35, -.35 * y - fs), (4.6, 4.6 * y - fs)], "b", 1.6, True); a.line([(xs, f(xs)), (xs, y * xs)], "c", 2.6); a.dot((xs, f(xs))); a.dot((xs, y * xs), "b"); a.dot((0, -fs)); drop(a, (xs, f(xs)), 0, "x")
a.math((xs, (f(xs) + y * xs) / 2), "f*(y)", "w", "c"); a.math((0, -fs), "(0, −f*(y))", "e", dy=8); a.math((-.75, f(-.75)), "f(x)", "e", "a", dx=6, dy=-10); a.math((4.0, 4.0 * y), "yx", "nw", "b"); F.save(S)

# ---------- lesson 5
f = pchip([(-1, 2.36), (0, 2.32), (1.2, 2.2), (2.3, 1.75), (3.4, .8), (4.1, .55), (4.8, .85), (5.7, 2.2), (6.4, 3.3), (7.2, 3.7)]); al, be = 1.35, 2.85
A, B, C = bisect(lambda t: f(t) - al, 0, 4), bisect(lambda t: f(t) - al, 4.2, 7), bisect(lambda t: f(t) - be, 4.2, 7); assert all((f(t) <= al) == (A <= t <= B) and (f(t) <= be) == (t <= C) for t in lin(-1, 7.2, 777)) and f(1.5) > (f(-.5) + f(3.5)) / 2
F = Fig("cvx-functions-5-sublevel", 460, 330, "A quasiconvex function that is not convex, with two sublevel sets marked on the axis", "Heavy bars under the axis: the sublevel sets {f ≤ α} = [a, b] and {f ≤ β} = (−∞, c].")
a = F.ax((30, 10, 410, 315), (0, 7.5), (-2.0, 4.05), False); a.axes("", "", (), [(al, "α"), (be, "β")], origin=(0, 0)); a.curve(f, 0, 7.2)
a.line([(0, al), (B, al)], "mute", 1, True); a.line([(0, be), (C, be)], "mute", 1, True)
for v, l, q in ((A, "a", al), (B, "b", al), (C, "c", be)): a.line([(v, q), (v, -.85 if l != "c" else -1.4)], "mute", 1, True); a.dot((v, q), "a", 3); a.math((v, 0), l, "se", dx=-2, dy=-1)
a.line([(A, -.85), (B, -.85)], "b", 5); a.line([(0, -1.4), (C, -1.4)], "g", 5); a.math((A, -.85), "S_α", "w", "b"); a.math((C, -1.4), "S_β", "e", "g", dx=2); F.save(S)

f = pchip([(0, 2.9), (.8, 2.2), (1.7, 1.0), (2.5, .65), (3.1, 1.1), (3.7, 2.3), (4.4, 2.62), (6, 2.75), (6.8, 3.4)]); x, y = 1.2, 5.6; M = max(f(x), f(y)); ch = lambda t: f(x) + (f(y) - f(x)) * (t - x) / (y - x); assert all(f(t) <= M + 1e-9 for t in lin(x, y)) and max(f(t) - ch(t) for t in lin(x, y)) > .1
F = Fig("cvx-functions-5-max", 440, 290, "A nonconvex function that stays below the larger of its two end values", "Between x and y the graph stays under the solid level line, although near y it rises above the dashed chord.")
a = F.ax((20, 10, 400, 250), (0, 7), (0, 3.7), False); a.axes(); a.curve(f, .1, 6.7); a.line([(.5, M), (6.6, M)], "b", 1.6); a.line([(x, f(x)), (y, f(y))], "mute", 1.4, True); drop(a, (x, f(x)), 0, "x"); drop(a, (y, f(y)), 0, "y"); a.dot((x, f(x))); a.dot((y, f(y)))
a.math((3.2, M), "max{f(x), f(y)}", "n", "b"); a.math((x, f(x)), "(x, f(x))", "w", dx=2, dy=9); a.math((y, f(y)), "(y, f(y))", "se"); F.save(S)

P = [(0, 3.1), (.7, 2.3), (1.3, 2.05), (2.0, 2.05), (2.9, .75), (3.6, .5), (4.3, .8), (4.9, 1.5), (5.7, 1.5), (6.5, 2.9)]; f = pchip(P); c = 3.6; assert all((f(s) >= f(t) - 1e-9) if t <= c else (f(s) <= f(t) + 1e-9) for s, t in zip(lin(0, 6.5), lin(0, 6.5)[1:]) if t <= c or s >= c)
F = Fig("cvx-functions-5-valley", 440, 250, "A curve that decreases up to c and increases after it, with two flat stretches", "Nonincreasing before c, nondecreasing after it; the flat stretches are allowed.")
a = F.ax((20, 10, 400, 210), (0, 7), (0, 3.4), False); a.axes("t", ""); a.curve(f, .05, 6.5); drop(a, (c, f(c)), 0, "c"); a.dot((c, f(c)), "a"); a.math((6.2, f(6.2)), "f", "nw", "a"); F.save(S)

import numpy as np
q = lambda u, v: (u * u + .35 * u * v + 1.7 * v * v + .22 * u ** 3 + .09 * u ** 4) ** .5     # sqrt of a convex function with minimum 0: quasiconvex
def lev(r, n=120):
    out = []
    for i in range(n): t = 2 * pi * i / n; k = bisect(lambda s: q(s * math.cos(t), s * math.sin(t)) - r, 0, 9); out.append((k * math.cos(t), k * math.sin(t)))
    return out
def grad(p, h=1e-6): return ((q(p[0] + h, p[1]) - q(p[0] - h, p[1])) / 2 / h, (q(p[0], p[1] + h) - q(p[0], p[1] - h)) / 2 / h)
L = [lev(r) for r in (.8, 1.6, 2.4)]
for l in L: assert len(hull(l)) == len(l)                                                        # each level curve is convex
x = L[1][17]; g = grad(x); k = 1.05 / math.hypot(*g); g = (g[0] * k, g[1] * k); assert all(g[0] * (p[0] - x[0]) + g[1] * (p[1] - x[1]) <= 1e-9 for p in L[1] + L[0])
F = Fig("cvx-functions-5-gradient", 440, 320, "Three nested convex level curves with the gradient at a point of the middle one", "The line through x normal to ∇f(x) supports the shaded sublevel set {y | f(y) ≤ f(x)}.")
a = F.ax((10, 10, 420, 300), (-3.3, 3.3), (-2.3, 2.5)); a.line(L[2] + L[2][:1], "mute", 1.4); a.poly(L[1], "a", w=2); a.line(L[0] + L[0][:1], "mute", 1.4); u = (-g[1], g[0]); a.line([(x[0] - 1.9 * u[0], x[1] - 1.9 * u[1]), (x[0] + 1.75 * u[0], x[1] + 1.75 * u[1])], "ink", 1.6, True); a.arrow(x, (x[0] + g[0], x[1] + g[1]), "b", 2.2); a.right(x, g, u); a.dot(x); a.math(x, "x", "sw"); a.math((x[0] + g[0], x[1] + g[1]), "∇f(x)", "e", "b"); F.save(S)
