"""Figures for the lesson mt-dist-2.   python tools/figs/mt_dist_2.py"""
import math
from figlib import *
S = "mt"
x, p, q = [-2, 0, 1], [.2, .5, .3], [.3, .3, .4]
def cdf(w): return [(-3, 0), (-2, 0), (-2, w[0]), (0, w[0]), (0, w[0] + w[1]), (1, w[0] + w[1]), (1, 1), (2, 1)]
assert abs(.1 * 2 + .1 * 1 - .3) < 1e-12
F = Fig("mt-dist-2-cdf", 440, 250, "Distribution functions F and G of two laws on the points minus 2, 0 and 1. The area between them is two rectangles of area 0.2 and 0.1, total 0.3.",
        "The two laws of the example. The shaded area between F and G is W₁ = 0.2 + 0.1 = 0.3 percentage points.")
A = F.ax((40, 16, 385, 195), (-3, 2), (0, 1.08), equal=False)
A.poly([(-2, .2), (0, .2), (0, .3), (-2, .3)], "a", False); A.poly([(0, .6), (1, .6), (1, .7), (0, .7)], "a", False)
A.axes("return, %", "", [-2, -1, 0, 1], [(.5, "0.5"), (1, "1")]); A.line(cdf(p), "ink", 2.2); A.line(cdf(q), "b", 2.2, True)
A.math((.5, .7), "F", "n", "ink"); A.math((.5, .6), "G", "s", "b"); A.text((-1, .3), "area 0.2", "n", "a"); A.text((1, .65), "area 0.1", "e", "a"); F.save(S)

# weights proportional to (mean - nu)+ with the norm of the excess equal to eps; sample means of 49 US industries, 2015 to 2024 (output of the lab): effective number and number held
EPS = [.005, .01, .02, .05, .1, .2, .3, .5]; NEFF = [1.0, 1.7, 1.9, 3.5, 12.5, 28.9, 38.5, 45.2]; HELD = [1, 2, 2, 6, 22, 43, 49, 49]
assert all(a <= b for a, b in zip(NEFF, NEFF[1:])) and all(n <= h + .05 for n, h in zip(NEFF, HELD))
F = Fig("mt-dist-2-breadth", 440, 250, "Effective number of holdings of the robust long-only portfolio against the radius: one industry at a radius of 0.005 percent a day, 12 at 0.1 percent, 45 at 0.5 percent.",
        "Robust long-only portfolio of 49 US industries, sample means of 2015 to 2024, Euclidean transport cost. Solid: effective number of holdings; dashed: industries held. A larger radius spreads the book; the weights keep the order of the means.")
A = F.ax((40, 16, 385, 195), (0, .55), (0, 53), equal=False); A.axes("radius ε, % a day", "", [(.1, "0.1"), (.2, "0.2"), (.3, "0.3"), (.4, "0.4")], [10, 20, 30, 40, 49])
A.line(list(zip(EPS, HELD)), "mute", 1.8, True); A.line(list(zip(EPS, NEFF)), "a", 2.4)
for t in zip(EPS, NEFF): A.dot(t, "a", 3)
A.text((.2, 43), "held", "nw", "mute"); A.text((.21, 28), "effective number", "se", "a"); F.save(S)
