"""Figures for the module cvx-duality.   python tools/figs/cvx_duality.py"""
from figlib import *
from math import exp, sin, cos, sqrt, pi
S = "convex-opt"
lin = lambda a, b, n=120: [a + (b - a) * i / n for i in range(n + 1)]


# ---------- lesson 1
f0 = lambda x: 2.6 + .8 * sin(1.9 * x + .5) + .16 * x * x - .6 * x; f1 = lambda x: .7 * x * x - .7 + .3 * sin(3 * x); X = lin(-3, 4, 7000); feas = [x for x in X if f1(x) <= 0]; assert all(q - p < .0011 for p, q in zip(feas, feas[1:])); l, r = feas[0], feas[-1]
xs = min(feas, key=f0); ps = f0(xs); g = lambda la: min(f0(x) + la * f1(x) for x in X[::5]); LA = lin(0, 2.4, 60); G = [g(la) for la in LA]; l1, l2 = .3, 1.5
assert max(G) < ps - .3 and all(2 * G[i] >= G[i - 1] + G[i + 1] - 1e-9 for i in range(1, 60)); d2 = lambda f, x: f(x + .01) + f(x - .01) - 2 * f(x); assert min(d2(f0, x) for x in X) < 0 > min(d2(f1, x) for x in X)
F = Fig("cvx-duality-1-bound", 860, 330, "The objective and two Lagrangian curves over the feasible interval, and the dual function against lambda", f"Our own nonconvex example. First: f₀ (solid) and f₀ + λf₁ (dashed) for λ = {l1} and {l2}; the strip is the feasible interval, dots mark the lowest points. Second: the dual function g(λ) stays below p⋆.", (0, 440))
a = F.ax((35, 20, 385, 285), (-2.3, 3.5), (0, 5), False); a.poly([(l, 0), (r, 0), (r, 5), (l, 5)], "g", edge=False); a.axes("x", ""); a.clip(); a.curve(f0, -2.3, 3.4, "a", 2.4)
for la, c in ((l1, "b"), (l2, "c")): a.curve(lambda x: f0(x) + la * f1(x), -2.3, 3.4, c, 1.7, True)
a.clip(False); a.line([(-2.3, ps), (xs, ps)], "mute", 1, True); a.dot((xs, ps), "a", 4.4); a.math((-2.3, ps), "p^⋆", "w"); a.text(((l + r) / 2, 5), "feasible", "n", "g", dy=3)
for la, c in ((l1, "b"), (l2, "c")): xm = min(X, key=lambda x: f0(x) + la * f1(x)); a.dot((xm, f0(xm) + la * f1(xm)), c); a.math((xm, f0(xm) + la * f1(xm)), f"g({la})", "s" if la == l2 else "n", c)
a.math((3.2, f0(3.2)), "f_0", "s", "a", dy=2); a.math((3.0, f0(3.0) + l1 * f1(3.0)), "λ = 0.3", "nw", "b", dx=8); a.math((1.72, f0(1.72) + l2 * f1(1.72)), "λ = 1.5", "e", "c", dx=0)
a = F.ax((485, 20, 350, 285), (0, 2.6), (0, 5), False); a.axes("λ", "", [0, 1, 2], [1, 2, 3, 4]); a.line(list(zip(LA, G)), "a", 2.4); a.line([(0, ps), (2.4, ps)], "ink", 1.4, True); a.math((2.4, ps), "p^⋆", "n", dx=-4); a.math((1.9, g(1.9)), "g(λ)", "ne", "a")
for la, c in ((l1, "b"), (l2, "c")): a.dot((la, g(la)), c)
F.save(S); print("bound: p*", ps, "d*", max(G), "g", g(l1), g(l2))

# ---------- lesson 3
B = smooth([(-1.35, 2.15), (-1.85, 2.9), (-1.6, 3.8), (-.4, 4.55), (1.2, 4.4), (2.6, 3.3), (3.05, 1.8), (2.5, .7), (1.95, 1.2), (1.45, 2.4), (.6, 3.2), (-.35, 3.05), (-.9, 2.4)], n=14); HB = hull(B)
g = lambda la: min(la * u + t for u, t in B); at = lambda la: min(B, key=lambda p: la * p[0] + p[1]); lt = min((p for p in B if p[0] <= 0), key=lambda p: p[1]); rt = min(B, key=lambda p: p[1]); ps = lt[1]; las = max(lin(0, 3, 3000), key=g); ds = g(las)
assert lt[0] < -1 and rt[0] > 2 and rt[1] < lt[1] and ds < ps - .2 and all(g(la) <= ds for la in lin(0, 3, 300))
gap = lambda p: las * p[0] + p[1] - ds
assert min(gap(p) for p in B if p[0] < 0) < .01 and min(gap(p) for p in B if p[0] > 1) < .01
W = ((-2.6, 4.0), (-.65, 5.2))
def supp(a, la, col, u0, u1, w=1.8, dash=False): a.line([(u0, g(la) - la * u0), (u1, g(la) - la * u1)], col, w, dash)
l1 = .12; F = Fig("cvx-duality-3-supporting", 440, 350, "A bean-shaped set G, a horizontal line at p star and a supporting line touching the right tip", "The supporting line λu + t = g(λ), here for a small λ, crosses the t-axis at height g(λ), below p⋆.")
a = F.ax((10, 10, 420, 330), *W); a.poly(B, "a", w=2); a.axes("u", "t", origin=(0, 0)); a.line([lt, (0, ps)], "mute", 1.3, True); supp(a, l1, "b", -2.4, 3.9); a.dot(lt); a.dot((0, ps)); a.math((0, ps), "p^⋆", "e", dx=-1); a.dot((0, g(l1)), "b"); a.math((0, g(l1)), "g(λ)", "sw", "b", dx=2); a.dot(at(l1), "b"); a.math((-.85, 3.7), "𝒢", "c", size=18); a.math((-2.5, g(l1) + l1 * 2.5), "λu + t = g(λ)", "ne", "b", 13, dx=-4, dy=2); F.save(S)

lb = 2.1; assert at(lb)[0] < -1 and at(l1)[0] > 2 and g(lb) < g(l1) < ds
F = Fig("cvx-duality-3-gap", 440, 390, "Three supporting lines of the bean-shaped set and the duality gap on the t-axis", f"λ₁ < λ⋆ < λ₂. The line for λ⋆ touches both tips and crosses the t-axis highest, at d⋆; the heavy bar is the gap p⋆ − d⋆.")
a = F.ax((10, 10, 420, 370), (-2.6, 4.0), (-1.55, 5.0)); a.poly(B, "a", w=2); a.axes("u", "t", origin=(0, 0)); a.line([lt, (0, ps)], "mute", 1.3, True); supp(a, l1, "mute", -2.4, 3.9, 1.6); supp(a, las, "b", -2.4, 3.6, 2.2); supp(a, lb, "g", -2.45, .12, 1.6); a.line([(0, ds), (0, ps)], "c", 5); a.dot((0, ps)); a.dot((0, ds), "b"); a.dot((0, g(l1)), "mute"); a.dot((0, g(lb)), "g")
a.math((0, ps), "p^⋆", "e", dx=-1, dy=-4); a.math((0, ds), "d^⋆", "sw", "b", dx=2, dy=-2); a.math((-2.4, g(l1) + 2.4 * l1), "λ_1", "n", "mute", dx=6); a.math((-2.4, g(las) + 2.4 * las), "λ^⋆", "n", "b", dx=6); a.math((-2.45, g(lb) + 2.45 * lb), "λ_2", "n", "g") if g(lb) + 2.45 * lb < 5 else a.math((-1.9, g(lb) + 1.9 * lb), "λ_2", "w", "g"); a.math((-.85, 3.7), "𝒢", "c", size=18); F.save(S); print("bean: p*", ps, "d*", ds, "lam*", las)

um = min(p[0] for p in B); SG = [(p, q) if p[0] < q[0] else (q, p) for p, q in zip(B, B[1:] + B[:1]) if p[0] != q[0]]
def low(u): return min([p[1] for p in B if p[0] <= u] + [p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]) for p, q in SG if p[0] <= u <= q[0]])
T, Rr = 5.0, 4.0; E = [(um, T)] + [(u, low(u)) for u in lin(um, 3.2, 170)] + [(Rr, rt[1])]; assert all(p[1] >= low(p[0]) - 1e-9 for p in B)
E = [p for i, p in enumerate(E) if i in (0, len(E) - 1) or not (abs(p[1] - E[i - 1][1]) < 1e-9 and abs(p[1] - E[i + 1][1]) < 1e-9)]; assert abs(low(0) - ps) < 1e-9 and rt[1] == low(3.2)
F = Fig("cvx-duality-3-epigraph", 440, 350, "The set A, the bean together with everything above it and to its right, and a supporting line", "𝒜 goes on without end upwards and to the right. The dashed curve is 𝒢. The supporting line passes below (0, p⋆), which lies on a flat piece of the boundary.")
a = F.ax((10, 10, 420, 330), *W); a.poly(E + [(Rr, T)], "a", edge=False); a.line(E, "a", 2.4); a.line(B + B[:1], "a", 1.2, True); a.axes("u", "t", origin=(0, 0)); supp(a, l1, "b", -2.4, 3.9); a.dot((0, ps)); a.dot((0, g(l1)), "b"); a.dot(at(l1), "b"); a.math((0, ps), "(0, p^⋆)", "ne"); a.math((0, g(l1)), "(0, g(λ))", "sw", "b", dx=2); a.math((2.9, 4.3), "𝒜", "c", size=18); a.math((-2.5, g(l1) + l1 * 2.5), "λu + t = g(λ)", "ne", "b", 13, dx=-4, dy=2); F.save(S)

phi = lambda u: 1.9 / (u + 2.35) + .55 - .06 * u; p0 = phi(0); la = 1.9 / 2.35 ** 2 + .06; U = lin(-1.55, 3.2); assert all(phi(u) >= p0 - la * u - 1e-9 for u in U) and all(phi(p) > phi(q) for p, q in zip(U, U[1:]) if q < 2.6); sl = (-1.0, phi(-1.0) + .35); assert sl[1] > phi(sl[0])
F = Fig("cvx-duality-3-slater", 760, 330, "A convex set A with a Slater point and a sloping separating line, and a set A with a vertical tangent", "First: the Slater point (ũ, t̃), left of the t-axis, forces the line separating 𝒜 from ℬ to be nonvertical. Second: no Slater point; here only the t-axis itself supports 𝒜 at (0, p⋆).", (0, 400))
a = F.ax((10, 28, 375, 290), (-2.1, 3.3), (-.55, 3.6), False); C = [(-1.55, 3.3)] + [(u, phi(u)) for u in U]; a.poly(C + [(3.2, 3.3)], "a", edge=False); a.line(C, "a", 2.4); a.arrow((-2.1, 0), (3.3, 0), "mute", 1.1); a.arrow((0, p0), (0, 3.6), "mute", 1.1); a.math((3.3, 0), "u", "s", "mute", dx=-6); a.math((0, 3.6), "t", "se", "mute", dy=-4)
a.line([(0, -.55), (0, p0)], "c", 4.5); a.line([(-1.9, p0 + 1.9 * la), (3.1, p0 - 3.1 * la)], "b", 1.9); a.dot((0, p0), "c", 4.4, open=True); a.math((0, p0), "(0, p^⋆)", "ne", dx=4); a.math((0, -.3), "ℬ", "e", "c", dx=2); a.dot(sl); a.math(sl, "(ũ, t̃)", "n", dx=2); a.math((1.9, 2.2), "𝒜", "c", size=18); F.title(195, 18, "with a Slater point")
a = F.ax((415, 28, 330, 290), (-1.5, 3.3), (-.55, 3.6), False); q = lambda u: 2.2 - .95 * sqrt(u); C = [(0, 3.3), (0, 2.2)] + [(3 * (i / 80) ** 2, q(3 * (i / 80) ** 2)) for i in range(81)]; a.poly(C + [(3, 3.3)], "a", edge=False); a.line(C, "a", 2.4); a.arrow((-1.5, 0), (3.3, 0), "mute", 1.1); a.math((3.3, 0), "u", "s", "mute", dx=-6); a.arrow((0, 3.3), (0, 3.6), "mute", 1.1); a.math((0, 3.6), "t", "se", "mute", dy=-4)
a.line([(0, -.55), (0, 2.2)], "c", 4.5); a.dot((0, 2.2), "c", 4.4, open=True); a.math((0, 2.2), "(0, p^⋆)", "w"); a.math((0, -.3), "ℬ", "e", "c", dx=2); a.math((1.8, 2.3), "𝒜", "c", size=18); F.title(580, 18, "without one"); F.save(S)

# ---------- lesson 4
al = [.35, .15, .72, .28, .43, .2]; tot = lambda L: sum(max(0, L - x) for x in al); lo, hi = 0, 3
for _ in range(80): m = (lo + hi) / 2; lo, hi = (m, hi) if tot(m) < 1 else (lo, m)
L = lo; assert abs(tot(L) - 1) < 1e-9 and max(al) > L > sorted(al)[-2] - .01; print("water", L, [round(max(0, L - x), 3) for x in al])
F = Fig("cvx-duality-4-waterfilling", 460, 270, "Six patches of ground of different heights flooded to a common level", f"Ground heights αᵢ and water up to the level 1/ν⋆ = {L:.2f}, the level at which the depths xᵢ⋆ add up to one. Patch 3 stays dry.")
a = F.ax((45, 10, 400, 235), (0, 6.15), (0, .85), False)
for i, x in enumerate(al):
    a.poly([(i, 0), (i + 1, 0), (i + 1, x), (i, x)], "mute", w=1.3)
    if x < L: a.poly([(i, x), (i + 1, x), (i + 1, L), (i, L)], "a", edge=False); a.math((i + .5, (x + L) / 2), f"x_{i + 1}^⋆", "c", "a") if L - x > .1 else None
    a.math((i + .5, x / 2), f"α_{i + 1}", "c", "mute")
for s in ((0, 2), (3, 6)): a.line([(s[0], L), (s[1], L)], "a", 2.4)
a.axes("", "", (), [0, (L, "1/ν^⋆")]); a.text((3.07, 0), "patch 1 to 6", "s"); F.save(S)

F = Fig("cvx-duality-4-forces", 460, 330, "Two blocks shown separately with four horizontal arrows each", "For each block, the upper arrows are the contact forces and the lower arrows the spring forces.")
for y0, lab, tl, bl, tr_, br in ((10, "left block", "λ_1", "k_1x_1", "λ_2", "k_2(x_2 − x_1)"), (170, "right block", "λ_2", "k_2(x_2 − x_1)", "λ_3", "k_3(l − x_2)")):
    a = F.ax((10, y0, 440, 150), (-2.2, 2.2), (-.75, .75), False); a.poly([(-.6, -.55), (.6, -.55), (.6, .55), (-.6, .55)], "a", w=2); a.text((0, 0), lab, "c", "ink")
    a.arrow((-1.6, .3), (-.6, .3), "b", 2.4); a.math((-1.1, .3), tl, "n", "b"); a.arrow((1.6, .3), (.6, .3), "b", 2.4); a.math((1.1, .3), tr_, "n", "b"); a.arrow((-.6, -.3), (-1.6, -.3), "g", 2.4); a.math((-1.1, -.3), bl, "s", "g", dx=-6); a.arrow((.6, -.3), (1.6, -.3), "g", 2.4); a.math((1.1, -.3), br, "s", "g", dx=6)
F.save(S)

# ---------- lesson 5: the small example min x^2 s.t. 1 - x <= u
pst = lambda u: (1 - u) ** 2 if u <= 1 else 0.0; assert all(abs(pst(u) - min(x * x for x in lin(1 - u, 1 - u + 6, 6000) + [0] if x >= 1 - u - 1e-12)) < 1e-6 for u in lin(-1, 2.5, 20)) and all(pst(u) >= 1 - 2 * u - 1e-12 for u in lin(-2, 3))
F = Fig("cvx-duality-5-sensitivity", 440, 340, "The optimal value as a decreasing convex function of u with its tangent line at u equal to zero", "Drawn for the small example below: p⋆(u) = (1 − u)² up to u = 1, then 0, and λ⋆ = 2. The line touches the curve at u = 0 and is below it elsewhere.")
a = F.ax((20, 10, 400, 320), (-1.15, 2.4), (-1.6, 4.3), False); a.arrow((-1.15, 0), (2.4, 0), "mute", 1.1); a.math((2.4, 0), "u", "nw", "mute", dx=4); a.line([(0, -1.5), (0, 4.2)], "mute", 1.2, True); a.math((0, 4.05), "u = 0", "e", "mute"); a.curve(pst, -1.05, 2.25, "a", 2.6); a.line([(-1.05, 3.1), (1.28, 1 - 2.56)], "b", 2); a.dot((0, 1)); a.math((0, 1), "(0, p^⋆(0))", "ne", dx=2, dy=-2); a.math((-.62, pst(-.62)), "p^⋆(u)", "ne", "a"); a.math((1.1, 1 - 2.2), "p^⋆(0) − λ^⋆u", "e", "b", dx=10, dy=-3); F.save(S)
