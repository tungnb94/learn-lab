"""Figures for the lesson gpu-patterns-1.   python tools/figs/gpu_patterns_1.py
Measured numbers: our own runs on an RTX 3060, 2026-12-31 (table in the lesson)."""
from figlib import *
from math import log10
S = "gpu"

# loop against tree, eight numbers
x = [3, 1, 7, 0, 4, 1, 6, 3]
F = Fig("gpu-patterns-1-tree", 460, 330, "Eight numbers added by a chain of seven dependent additions and by a balanced tree with three rounds", "Seven additions each time. The loop needs seven rounds, because every addition waits for the one before. The tree needs three. Amber: the longest path, 7 additions in the loop and 3 in the tree.", (0, 240))
def scheme(a, pos, joins, long):
    for p, c in joins:
        for q in c: a.line([pos[q], pos[p]], "b" if (q, p) in long else "mute", 2.2 if (q, p) in long else 1.2)
a = F.ax((0, 26, 232, 290), (-.6, 8), (-.7, 7.6), equal=False); F.title(116, 18, "Loop")
pos = {("x", i): (i, 0) for i in range(8)}; s = x[0]; val = {("x", i): x[i] for i in range(8)}; J = []; prev = ("x", 0)
for i in range(1, 8): k = ("s", i); pos[k] = (i, i); s += x[i]; val[k] = s; J.append((k, (prev, ("x", i)))); prev = k
assert s == 25; L = {(("x", 0), ("s", 1))} | {(("s", i), ("s", i + 1)) for i in range(1, 7)}; scheme(a, pos, J, L); PL = (pos, val)
b = F.ax((240, 26, 220, 290), (-.6, 7.6), (-.7, 7.6), equal=False); F.title(350, 18, "Tree")
pos2 = {("x", i): (i, 0) for i in range(8)}; val2 = {("x", i): x[i] for i in range(8)}; J2 = []; lev = [("x", i) for i in range(8)]; r = 0
while len(lev) > 1:
    r += 1; new = []
    for i in range(0, len(lev), 2):
        k = (r, i); pos2[k] = ((pos2[lev[i]][0] + pos2[lev[i + 1]][0]) / 2, r * 1.6); val2[k] = val2[lev[i]] + val2[lev[i + 1]]; J2.append((k, (lev[i], lev[i + 1]))); new.append(k)
    lev = new
assert r == 3 and val2[lev[0]] == 25 and len(J) == len(J2) == 7
L2 = {(("x", 0), (1, 0)), ((1, 0), (2, 0)), ((2, 0), (3, 0))}; scheme(b, pos2, J2, L2)
for A, P, V in ((a, pos, val), (b, pos2, val2)):
    for k in P:
        A.dot(P[k], "a" if k[0] != "x" else "mute", 3.4)
        if k[0] == "x": A.text(P[k], str(V[k]), "s", "ink", dy=6)
        else: A.text(P[k], str(V[k]), "n" if A is b else "w", "ink", dy=-3 if A is b else -4, dx=0 if A is b else -3)
F.save(S)

# measured error and the bounds
u = 2.0 ** -24; g = lambda h: h * u / (1 - h * u)
K = [12, 16, 20, 24, 26]; inorder = [3.65e-7, 7.45e-7, 6.20e-6, 1.17e-4, .50]; ours = [1.04e-8, 3.32e-8, 5.34e-9, 1.29e-8, 1.01e-8]; h = [23, 79, 79, 82, 94]
assert all(e < g(2 ** k - 1) for e, k in zip(inorder[:3], K)) and all(e < g(j) for e, j in zip(ours, h)); assert abs(g(94) - 5.6e-6) < 5e-8
F = Fig("gpu-patterns-1-error", 440, 310, "Relative error of a float32 sum against the number of terms, in order and by the kernel, with the two bounds", "Sum of uniform numbers in float32, both axes logarithmic. Dots: measured error divided by the sum of |x|. Dashed: the bounds γ with h = n − 1 and with the kernel’s longest path.")
a = F.ax((58, 14, 365, 250), (11, 27), (-9, .4), equal=False); a.axes("", "", [(k, m) for k, m in ((12, "2¹²"), (16, "2¹⁶"), (20, "2²⁰"), (24, "2²⁴"))], [(-8, "10⁻⁸"), (-6, "10⁻⁶"), (-4, "10⁻⁴"), (-2, "10⁻²"), (0, "1")], arrows=False)
a.line([(k / 4, log10(g(2 ** (k / 4) - 1))) for k in range(46, 93)], "b", 1.4, True); a.line([(k, log10(g(j))) for k, j in zip(K, h)], "a", 1.4, True)
a.line([(k, log10(e)) for k, e in zip(K, inorder)], "b", 1); a.line([(k, log10(e)) for k, e in zip(K, ours)], "a", 1)
for k, e, o in zip(K, inorder, ours): a.dot((k, log10(e)), "b", 4); a.dot((k, log10(o)), "a", 4)
a.text((17.6, -1.6), "bound, in order", "w", "b", dx=-6); a.text((24.9, -2.4), "in order", "w", "b", dx=-4); a.text((13.4, -5.3), "bound, kernel", "n", "a", dx=4, dy=-2); a.text((22, -8.05), "kernel", "s", "a", dy=4); a.text((19, -9), "number of terms n", "s", "ink", dy=20); F.save(S)
