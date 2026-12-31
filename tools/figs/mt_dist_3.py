"""Figures for the lesson mt-dist-3.   python tools/figs/mt_dist_3.py"""
import math
from figlib import *
S = "mt"
relu = lambda u: max(u, 0.0)
hat = lambda x: 4 * (relu(x - .25) - 2 * relu(x - .5) + relu(x - .75)); assert hat(.5) == 1 and hat(.25) == hat(.75) == hat(.9) == 0
f = lambda x: math.sin(2 * math.pi * x) * .8; n = 8; k = [i / n for i in range(n + 1)]; s = [(f(b) - f(a)) * n for a, b in zip(k, k[1:])]; c = [s[0]] + [b - a for a, b in zip(s, s[1:])]
g = lambda x: f(0) + sum(cj * relu(x - kj) for cj, kj in zip(c, k)); assert all(abs(g(t) - f(t)) < 1e-12 for t in k)
assert max(abs(g(i / 999) - f(i / 999)) for i in range(1000)) <= .8 * 2 * math.pi / (2 * n)
F = Fig("mt-dist-3-relu", 700, 230, "First panel: a hat function on the interval from 0.25 to 0.75 and the three ReLU pieces that add up to it. Second panel: a sine curve and its piecewise linear interpolant with eight units.",
        "First panel: a hat (solid) as the sum of three ReLUs (dashed). Second panel: a sine curve (dashed) and the network with 8 units that agrees with it at 9 knots.", panels=(0, 350))
A = F.ax((30, 16, 300, 175), (0, 1.05), (-1.1, 1.5), equal=False); A.axes("x", "", [(.25, "¼"), (.75, "¾")], [(1, "1")], origin=(0, 0)); A.clip()
A.line([(0, 0), (.25, 0), (1, 3)], "a", 1.6, True); A.line([(0, 0), (.5, 0), (1, -4)], "b", 1.6, True); A.line([(0, 0), (.75, 0), (1, 1)], "g", 1.6, True); A.clip(False); A.line([(0, 0), (.25, 0), (.5, 1), (.75, 0), (1, 0)], "ink", 2.4)
B = F.ax((390, 16, 300, 175), (0, 1.05), (-1, 1), equal=False); B.axes("x", "", [], [], origin=(0, 0)); B.curve(f, 0, 1, "b", 1.8, True); B.line([(t, g(t)) for t in k], "a", 2.2)
for t in k: B.dot((t, f(t)), "a", 3)
F.save(S)

# error of ridge on random features against exact kernel ridge, average of 5 draws, 2,000 noise-free test points (output of the lab): variance of the error over variance of the target
N = [500, 1000, 2000, 4000]; HI = {"KRR": [.308, .250, .166, .127], 100: [.469, .339, .317, .266], 300: [.374, .314, .246, .163], 1000: [.335, .268, .198, .154]}; LO = {"KRR": [.898, .820, .690, .654], 100: [.926, .867, .765, .706], 300: [.907, .841, .765, .670], 1000: [.905, .826, .695, .667]}
F = Fig("mt-dist-3-lab", 700, 250, "Relative test error against sample size for exact kernel ridge and ridge on 100, 300 and 1000 random features. With a strong signal more features help; with a weak signal 300 features are close to the exact solution.",
        "Our own run: relative error against sample size (doubling steps). First panel: signal share 50% of the variance. Second panel: 2%. Dashed: 1,000 features; the solid line just above it: 300. With a weak signal few features are enough.", panels=(0, 350))
for x0, D, lo, hi, t in ((0, HI, .08, .5, "R² = 50%"), (350, LO, .6, .95, "R² = 2%")):
    A = F.ax((x0 + 44, 26, 262, 180), (-.15, 3.2), (lo, hi), equal=False); A.axes("n", "", [(i, f"{v:,}") for i, v in enumerate(N)], [(v, f"{v:g}") for v in ((.1, .2, .3, .4) if x0 == 0 else (.6, .7, .8, .9))]); F.title(x0 + 175, 16, t)
    for key, col, d in ((100, "c", False), (300, "b", False), (1000, "g", True), ("KRR", "ink", False)): A.line(list(enumerate(D[key])), col, 2.2, d)
    if x0 == 0:
        A.text((1.5, .328), "100", "n", "c", dy=-3); A.text((1.5, .28), "300", "n", "b", dy=2); A.text((1.2, .22), "exact", "sw", "ink")
    else:
        A.text((2.4, .742), "100", "ne", "c", dy=-6); A.text((1.4, .75), "exact", "sw", "ink", dy=4)
F.save(S)
