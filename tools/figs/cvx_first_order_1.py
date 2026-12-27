"""Figures for the lesson cvx-first-order-1 (subgradients).   python tools/figs/cvx_first_order_1.py"""
from cvx_first_order_lib import *
from math import cos, sin, pi, hypot, sqrt
from scipy.optimize import minimize, brentq
N = "cvx-first-order-1-"
dot2 = lambda a, b: a[0] * b[0] + a[1] * b[1]
def level(f, c, ctr=(0, 0), n=90, R=20): return [(ctr[0] + r * cos(t), ctr[1] + r * sin(t)) for t in (2 * pi * i / n for i in range(n)) for r in [brentq(lambda r: f((ctr[0] + r * cos(t), ctr[1] + r * sin(t))) - c, 0, R)]]
def across(a, p, n, L, col="mute", w=1.2, dash=True): k = L / hypot(*n); a.line([(p[0] - k * n[1], p[1] + k * n[0]), (p[0] + k * n[1], p[1] - k * n[0])], col, w, dash)


# a convex function with a kink at x2
X2 = 3.0; fl, fr = (lambda x: .3 * (x - 2.1) ** 2 + 1.0), (lambda x: .3 * .81 + 1.0 + 1.25 * (x - X2) + .12 * (x - X2) ** 2); f = lambda x: fl(x) if x <= X2 else fr(x)
X1 = .7; g1 = .6 * (X1 - 2.1); L, R = .54, 1.25; g2, g3 = 1.05, .68; grid = np.linspace(-.4, 5, 541)
for x, g in ((X1, g1), (X2, g2), (X2, g3)): assert all(f(z) >= f(x) + g * (z - x) - 1e-12 for z in grid)
assert L < g3 < g2 < R
F = Fig(N + "kink", 760, 270, "Lines below a convex graph at a smooth point and at a kink, and the vector (g, −1) normal to the epigraph", "First: one line at x₁, a fan of lines at x₂ (two are drawn). Second: (g, −1) is normal to the line that supports epi f at (x, f(x)).", (0, 400))
a = F.ax((15, 15, 370, 220), (-.5, 5.2), (-.7, 4.2), equal=False); a.axes("", "", [(X1, "x_1"), (X2, "x_2")], [], arrows=True); a.clip(); a.curve(f, -.4, X2, "a", 2.4); a.curve(f, X2, 5, "a", 2.4)
a.line([(z, f(X1) + g1 * (z - X1)) for z in (-.5, 2.6)], "b", 1.5); a.line([(z, f(X2) + g2 * (z - X2)) for z in (1.9, 4.9)], "c", 1.5, True); a.line([(z, f(X2) + g3 * (z - X2)) for z in (1.7, 5.1)], "g", 1.5, True); a.clip(False)
for x in (X1, X2): a.line([(x, -.7), (x, f(x))], "mute", .9, True); a.dot((x, f(x)))
a.math((4.35, f(4.35)), "f", "nw", "a"); a.math((-.42, f(X1) - g1 * .5), "slope g_1", "se", "b", 12.5, dx=-6, dy=2); a.math((1.9, f(X2) + g2 * (1.9 - X2)), "slope g_2", "se", "c", 12.5, dx=2, dy=2); a.math((4.7, f(X2) + g3 * (4.7 - X2)), "slope g_3", "s", "g", 12.5, dx=6, dy=8)
q = lambda x: .22 * (x - 2) ** 2 + .9; x0 = 3.6; g = .44 * (x0 - 2); p = (x0, q(x0))
a = F.ax((420, 15, 325, 220), (-.6, 5.6), (-.4, 3.8)); a.poly([(z, q(z)) for z in np.linspace(-.6, 5.6, 60)] + [(5.6, 3.8), (-.6, 3.8)], "a", edge=False); a.axes(); a.clip(); a.curve(q, -.6, 5.6, "a", 2.4); a.line([(z, p[1] + g * (z - x0)) for z in (1.0, 5.5)], "mute", 1.5, True); a.clip(False)
e = (p[0] + 1.1 * g, p[1] - 1.1); a.arrow(p, e, "b", 2.2); a.right(p, (g, -1), (-1, -g)); a.dot(p); a.math(p, "(x, f(x))", "nw"); a.math(e, "(g, −1)", "e", "b"); a.math((1.9, 2.7), "epi f", "c", "a"); F.save(S)

F = Fig(N + "abs", 640, 230, "The graph of the absolute value and the graph of its subdifferential", "|x| (first) and its subdifferential (second). The jump of the derivative is filled by a vertical segment.", (0, 320))
a = F.ax((20, 10, 280, 205), (-2, 2), (-.45, 2.3)); a.axes("x", "", [], [], origin=(0, 0)); a.line([(-1.9, 1.9), (0, 0), (1.9, 1.9)], "a", 2.6); a.math((1.35, 1.35), "f(x) = |x|", "nw", "a", dx=-6); a.math((0, 0), "0", "se", "mute", 11.5, dx=-2)
a = F.ax((340, 10, 280, 205), (-2, 2), (-1.5, 1.6)); a.axes("x", "g", [], [], origin=(0, 0)); a.line([(-1.9, -1), (0, -1), (0, 1), (1.9, 1)], "a", 2.8); a.math((0, 1), "1", "w", "mute", 12); a.math((0, -1), "−1", "e", "mute", 12); a.math((1.2, 1), "∂ f(x) = {1}", "s", "a", 12.5); a.math((-1.05, -1), "∂ f(x) = {−1}", "n", "a", 12.5); a.math((0, .35), "∂ f(0) = [−1, 1]", "w", "a", 12.5); F.save(S)

f1, f2 = (lambda x: .35 * (x + .6) ** 2 + .3), (lambda x: .5 * (x - 2.7) ** 2 + .2); xc = brentq(lambda x: f1(x) - f2(x), 0, 2.5); s1, s2 = .7 * (xc + .6), xc - 2.7; h = lambda x: max(f1(x), f2(x)); m = f1(xc)
F = Fig(N + "max2", 440, 270, "Two crossing convex curves, their maximum, and lines through the corner that stay below it", "The heavy curve is f = max{f₁, f₂}. Dashed: the tangents to f₁ and f₂ at x₀; solid thin: lines with slopes in between.")
a = F.ax((20, 15, 400, 230), (-1.1, 4), (-.5, 3.7), equal=False); a.axes("", "", [(xc, "x_0")]); a.clip(); a.curve(f1, -1.1, xc, "a", 1.3); a.curve(f2, xc, 4, "b", 1.3); a.curve(f2, -1.1, xc, "ink", 3); a.curve(f1, xc, 4, "ink", 3)
for t in (0, .25, .5, .75, 1):
    s = t * s1 + (1 - t) * s2; assert all(h(z) >= m + s * (z - xc) - 1e-12 for z in np.linspace(-1.1, 4, 300)); a.line([(z, m + s * (z - xc)) for z in (-1.1, 4)], "g" if 0 < t < 1 else "mute", 1.2, not 0 < t < 1)
a.clip(False); a.line([(xc, -.5), (xc, m)], "mute", .9, True); a.dot((xc, m), "c", 4.4); a.math((-1.0, f1(-1.0)), "f_1", "se", "a", dy=6); a.math((3.6, f2(3.6)), "f_2", "se", "b", dy=2); a.math((.25, f2(.25)), "f", "ne"); F.save(S)

F = Fig(N + "minkink", 400, 230, "A convex function with its minimum at a kink and a horizontal line touching it there", "Slope 0 is a subgradient at x₀, although f has no derivative there.")
u = lambda x: (.25 * (x - 2) ** 2 - .55 * (x - 2) if x < 2 else .14 * (x - 2) ** 2 + .8 * (x - 2)) + 1; a = F.ax((20, 10, 360, 195), (-.3, 4.6), (0, 3.8), equal=False); a.axes("", "", [(2, "x_0")]); assert all(u(z) >= 1 for z in grid); a.clip(); a.curve(u, -.3, 2, "a", 2.6); a.curve(u, 2, 4.6, "a", 2.6); a.clip(False)
a.line([(-.2, 1), (4.4, 1)], "b", 1.6, True); a.line([(2, 0), (2, 1)], "mute", .9, True); a.dot((2, 1)); a.math((3.7, u(3.7)), "f", "nw", "a"); a.math((.3, 1), "slope 0", "s", "b", 12.5); F.save(S)

# support function of the subdifferential
P = [(-.7, .2), (.6, -.7), (2.0, -.1), (2.4, 1.1), (1.2, 1.9), (-.2, 1.4)]; d = (1.5, 1.05); v = max(P, key=lambda p: dot2(p, d)); k = dot2(v, d) / dot2(d, d); foot = (k * d[0], k * d[1])
F = Fig(N + "support", 420, 300, "A polygon, a direction, and the line perpendicular to the direction that touches the polygon", "The dashed line is the last one perpendicular to δx that meets ∂ f(x). It touches at the vertex g that attains the supremum.")
a = F.ax((10, 10, 400, 280), (-1.4, 3.7), (-1.0, 2.6)); a.poly(P); a.line([(0, 0), foot], "mute", 1.2, True); a.arrow((0, 0), d, "b", 2.4); across(a, foot, d, 1.75, "ink", 1.5); a.right(foot, (-d[0], -d[1]), (d[1], -d[0])); a.dot((0, 0)); a.dot(v, "c", 4.4); a.math((0, 0), "0", "n", dx=-5); a.math(v, "g", "ne", "c", dx=4, dy=4); a.math((.75, .52), "δx", "nw", "b"); a.math((.6, -.25), "∂ f(x)", "c", "a"); F.save(S)

# |x1| + 2|x2|
fd = lambda p: abs(p[0]) + 2 * abs(p[1]); xx = (1.5, 0); F = Fig(N + "descent", 460, 330, "Diamond level curves of f, a point at a vertex, the subgradient g and its negative", "Moving from x along −g leaves the level curve through x (heavy dashes): f goes up at once.")
a = F.ax((10, 10, 440, 310), (-4.1, 4.1), (-2.35, 2.35)); a.axes("", "x_2", origin=(0, 0)); a.math((4.0, 0), "x_1", "s", "mute"); a.clip()
for c in (.75, 1.5, 2.25, 3, 3.75): a.poly([(c, 0), (0, c / 2), (-c, 0), (0, -c / 2)], "a", edge=False) if c == 1.5 else None; a.line([(c, 0), (0, c / 2), (-c, 0), (0, -c / 2), (c, 0)], "a", 2.4 if c == 1.5 else 1.1, True)
a.clip(False); assert fd((1.4, -.2)) > fd(xx) and fd((.5, -2)) == 4.5 and all(fd(z) >= fd(xx) + 1 * (z[0] - 1.5) + 2 * z[1] - 1e-12 for z in np.random.default_rng(0).normal(size=(500, 2)) * 3)
a.arrow(xx, (2.5, 2), "b", 2.4); a.arrow(xx, (.5, -2), "c", 2.4); a.dot(xx, r=4.4); a.math(xx, "x", "se", dx=3); a.math((2.5, 2), "g = (1, 2)", "nw", "b", dx=-6, dy=10); a.math((.5, -2), "−g", "s", "c", dy=2); F.save(S)

Q = [(1.0, 1.5), (2.0, .35), (3.1, .5), (3.4, 1.6), (2.2, 2.4)]; e = (Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]); t = -dot2(Q[0], e) / dot2(e, e); z = (Q[0][0] + t * e[0], Q[0][1] + t * e[1]); assert 0 < t < 1 and all(dot2(q, z) >= dot2(z, z) - 1e-12 for q in Q)
F = Fig(N + "steepest", 440, 320, "The shortest vector from the origin to a polygon and the opposite direction", "z* is the point of ∂ f(x) nearest to 0; the steepest descent direction is −z*.")
a = F.ax((10, 10, 420, 300), (-2, 3.8), (-1.5, 2.65)); a.poly(Q); a.clip(); across(a, (0, 0), z, 4); a.clip(False); a.right(z, (-z[0], -z[1]), e); a.arrow((0, 0), z, "b", 2.4); a.arrow((0, 0), (-z[0], -z[1]), "c", 2.4); a.dot((0, 0)); a.dot(z, "b"); a.math((0, 0), "0", "s", dx=1, dy=5); a.math((z[0], z[1]), "z*", "ne", "b"); a.math((-z[0], -z[1]), "δx_{sd} = −z*", "s", "c", dx=16); a.math((2.4, 1.4), "∂ f(x)", "c", "a"); F.save(S)

# constrained minimizer: f a quadratic, X an ellipse-like convex set
qf = lambda p: .55 * (p[0] - 3.1) ** 2 + (p[1] - 1.7) ** 2 + .35 * (p[0] - 3.1) * (p[1] - 1.7); hX = lambda p: 1 - abs((p[0] + .3) / 1.7) ** 2.6 - abs((p[1] + .1) / 1.35) ** 2.6
xs = minimize(qf, (.5, .5), constraints={"type": "ineq", "fun": hX}, tol=1e-12).x; g = (1.1 * (xs[0] - 3.1) + .35 * (xs[1] - 1.7), 2 * (xs[1] - 1.7) + .35 * (xs[0] - 3.1)); XS = level(lambda p: -hX(p), 0, (-.3, -.1)); assert all(dot2(g, (y[0] - xs[0], y[1] - xs[1])) >= -1e-3 for y in XS)
F = Fig(N + "constrained", 460, 310, "Level curves of f around a point outside a convex set X, and the vector −g at the constrained minimizer", "X lies entirely on the side gᵀ(y − x*) ≥ 0 of the dashed line; −g points out of X.")
a = F.ax((10, 10, 440, 290), (-2.4, 5), (-2, 2.9)); a.clip(); [a.line((lambda Z: Z + Z[:1])(level(qf, c, (3.1, 1.7))), "mute", 1.7 if c == qf(xs) else 1) for c in (.25, 1, 2.1, qf(xs), 6, 9)]; across(a, xs, g, 3.2, "ink", 1.6); a.clip(False); a.poly(XS); k = 1.15 / hypot(*g); e = (xs[0] - k * g[0], xs[1] - k * g[1]); a.arrow(xs, e, "b", 2.4); a.dot(xs); a.dot((3.1, 1.7), "mute", 3); a.math(xs, "x*", "w", dx=-2, dy=3); a.math(e, "−g", "se", "b"); a.math((-.6, -.4), "X", "c", "a", 17); F.save(S)

F = Fig(N + "l1", 690, 250, "The subdifferential of the l1 norm at the origin, on an axis and at a point with two positive coordinates", "∂ f(x) for f = ‖·‖₁ at three kinds of points: a square, a segment, a single point. The dashed square is [−1, 1]² each time.", (0, 230, 460))
for i, t in enumerate(("(a) x = (0, 0)", "(b) x₁ > 0, x₂ = 0", "(c) x₁ > 0, x₂ > 0")):
    F.title(115 + 230 * i, 18, t); a = F.ax((15 + 230 * i, 30, 200, 210), (-1.6, 1.6), (-1.65, 1.65)); sq = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; a.poly(sq, "a", w=2.2) if i == 0 else a.line(sq + sq[:1], "mute", 1, True); a.axes("", "g_2", origin=(0, 0)); a.math((1.55, 0), "g_1", "s", "mute")
    if i == 1: a.line([(1, -1), (1, 1)], "a", 4)
    if i == 2: a.dot((1, 1), "a", 5)
    a.math((1, 0), "1", "sw" if i != 0 else "sw", "mute", 11.5); a.math((0, 1), "1", "nw" if i else "nw", "mute", 11.5)
F.save(S)

# a sublevel set with a corner
c1, c2, r = (-.9, .1), (.75, -.55), 2.05; sf = lambda p: max(hypot(p[0] - c[0], p[1] - c[1]) for c in (c1, c2)); SL = level(sf, r, (0, -.2), 180)
D = hypot(c2[0] - c1[0], c2[1] - c1[1]); hh = sqrt(r * r - D * D / 4); w = ((c2[0] - c1[0]) / D, (c2[1] - c1[1]) / D); pc = ((c1[0] + c2[0]) / 2 - w[1] * hh, (c1[1] + c2[1]) / 2 + w[0] * hh); th = -.15; p1 = (c1[0] + r * cos(th), c1[1] + r * sin(th)); assert abs(sf(pc) - r) < 1e-9 and abs(sf(p1) - r) < 1e-9
F = Fig(N + "sublevel", 440, 350, "A sublevel set with a smooth boundary point x1 and a corner x2 with several outward normals", "At x₁ the gradient gives the only supporting line (dashed). At the corner x₂ each of the three vectors g gives a different one.")
a = F.ax((10, 10, 420, 330), (-2.6, 3.4), (-2.7, 3.0)); a.poly(SL); n1, na, nb = (cos(th), sin(th)), *(((pc[0] - c[0]) / r, (pc[1] - c[1]) / r) for c in (c1, c2)); nm = ((na[0] + nb[0]) / 2, (na[1] + nb[1]) / 2)
across(a, p1, n1, 1.35); a.arrow(p1, (p1[0] + n1[0], p1[1] + n1[1]), "b", 2.2); a.right(p1, n1, (-n1[1], n1[0])); a.dot(p1); a.math(p1, "x_1", "w"); a.math((p1[0] + n1[0], p1[1] + n1[1]), "∇f(x_1)", "s", "b", dy=3)
for q, col in ((na, "c"), (nm, "g"), (nb, "b")): assert all(dot2(q, (y[0] - pc[0], y[1] - pc[1])) <= 1e-9 for y in SL); across(a, pc, q, 1.5, col, 1.2); a.arrow(pc, (pc[0] + q[0], pc[1] + q[1]), col, 2.2)
a.dot(pc); a.math(pc, "x_2", "s", dy=2); a.math((pc[0] + nm[0], pc[1] + nm[1]), "g", "n", dy=-4); a.math((-.1, -.6), "{x | f(x) ≤ f(x_0)}", "c", "a"); F.save(S)

nf = lambda p: (abs(p[0] / 1.5) ** 2.5 + abs(p[1] + .25 * p[0]) ** 2.5) ** .4; th = .75; x = level(nf, 1.15, n=360)[43]; eps = 1e-6; g = tuple((nf((x[0] + eps * (j == 0), x[1] + eps * (j == 1))) - nf(x)) / eps for j in (0, 1)); k = .85 / hypot(*g)
F = Fig(N + "quasi", 440, 300, "Nested convex sublevel sets, a boundary point x and the vector g pointing outward", "Every strictly better point lies behind the dashed line, on the side gᵀ(y − x) < 0.")
a = F.ax((10, 10, 420, 280), (-3, 3), (-2.0, 2.2)); a.clip(); [a.line((lambda Z: Z + Z[:1])(level(nf, c)), "mute", 1.1) for c in (.4, .78, 1.55)]; Z = level(nf, 1.15, n=120); a.poly(Z); assert all(dot2(g, (y[0] - x[0], y[1] - x[1])) <= 1e-4 for y in Z); across(a, x, g, 2.6); a.clip(False); a.arrow(x, (x[0] + k * g[0], x[1] + k * g[1]), "b", 2.4); a.dot(x); a.math(x, "x", "sw"); a.math((x[0] + k * g[0], x[1] + k * g[1]), "g", "e", "b"); a.math((0, -.02), "S", "c", "a", 17); F.save(S)

F = Fig(N + "clarke", 690, 240, "The hinge, the reversed hinge and their sum, with the Clarke subdifferential of each at 0", "The two hinges each have [0, 1] at 0, their sum only {1}.", (0, 230, 460))
for i, (t, fn, l) in enumerate((("f₁(x) = max{x, 0}", lambda x: max(x, 0), "∂_C f_1(0) = [0, 1]"), ("f₂(x) = min{x, 0}", lambda x: min(x, 0), "∂_C f_2(0) = [0, 1]"), ("f(x) = x", lambda x: x, "∂_C f(0) = {1}"))):
    F.title(115 + 230 * i, 18, t); a = F.ax((15 + 230 * i, 30, 200, 175), (-1.6, 1.6), (-1.4, 1.4)); a.axes("x", "", origin=(0, 0)); a.line([(-1.35, fn(-1.35)), (0, 0), (1.35, fn(1.35))], "a", 2.8); a.dot((0, 0)); a.math((0, -1.4), l, "s", "ink", dy=6)
F.save(S)
