"""Figures for the lesson mt-dist-1.   python tools/figs/mt_dist_1.py"""
import math
from figlib import *
S = "mt"
phi = lambda x, s: math.exp(-x * x / (2 * s * s)) / (s * math.sqrt(2 * math.pi))
P, Q = 1.0, 1.5                                             # standard deviations of the two laws, bandwidth 1
mu = lambda t, s: phi(t, math.sqrt(1 + s * s)) * math.sqrt(2 * math.pi)       # mean embedding of N(0, s^2), Gaussian kernel of width 1
xs = [-5 + .1 * i for i in range(101)]
wit = lambda t: mu(t, P) - mu(t, Q)
m2 = lambda v: 1 / math.sqrt(1 + v)
mmd2 = m2(2 * P * P) + m2(2 * Q * Q) - 2 * m2(P * P + Q * Q); assert abs(mmd2 - .0336) < 1e-4
E = lambda f, s: sum(f(-12 + .01 * i) * phi(-12 + .01 * i, s) * .01 for i in range(2401))
assert abs(E(wit, P) - E(wit, Q) - mmd2) < 1e-6 and wit(0) > 0 > wit(2.5)
F = Fig("mt-dist-1-witness", 700, 230, "First panel: a normal density with standard deviation 1 and one with 1.5. Second panel: the difference of their mean embeddings, positive in the centre where the narrow law has more mass and negative on both sides.",
        "Two laws with the same mean, standard deviations 1 and 1.5 (first panel), and the difference of their mean embeddings for a Gaussian kernel of width 1 (second panel). The average of the second curve under P minus its average under Q is MMD² = 0.034.", panels=(0, 350))
A = F.ax((20, 20, 310, 175), (-5, 5), (0, .44), equal=False); A.axes("x", "", [-4, -2, 0, 2, 4], [])
A.line([(x, phi(x, P)) for x in xs], "a", 2.2); A.line([(x, phi(x, Q)) for x in xs], "b", 2.2, True); A.math((.9, .3), "P", "ne", "a"); A.math((2.4, .09), "Q", "ne", "b")
B = F.ax((390, 20, 300, 175), (-5, 5), (-.09, .19), equal=False); B.axes("t", "", [-4, 0, 4], [(.1, "0.1")], origin=(-5, 0)); B.line([(x, wit(x)) for x in xs], "ink", 2.2)
B.math((.8, .13), "μ_P(t) − μ_Q(t)", "ne", "ink"); F.save(S)

# share of 1000 simulated pairs rejected at the 5% level, both samples from one GARCH(1,1) path without any change (output of the lab in the lesson)
R = [("KS, usual p-value", .275), ("MMD, single days", .490), ("MMD, blocks of 20", .308), ("MMD, blocks of 50", .173), ("MMD, blocks of 100", .083), ("MMD, days, returns", .049)]
F = Fig("mt-dist-1-size", 460, 236, "Share of false alarms at the 5 percent level on a GARCH path without change: 49 percent when single days are permuted, falling to 8 percent with blocks of 100 days and 5 percent after dividing by past volatility.",
        "False alarms at the 5% level when nothing changed: 1,000 simulated GARCH paths of 1,000 days, first half against second half. Dashed: the promised 5%.")
A = F.ax((158, 10, 290, 190), (0, .55), (0, 6), equal=False); A.axes("", "", [(0, "0"), (.1, "10%"), (.2, "20%"), (.3, "30%"), (.4, "40%"), (.5, "50%")], [], arrows=False)
for i, (n, v) in enumerate(R):
    y = 5.5 - i; c = "g" if i == 5 else "b" if i == 0 else "a"; A.poly([(0, y - .3), (v, y - .3), (v, y + .3), (0, y + .3)], c); A.text((0, y), n, "w", "ink", dy=-6 if i == 5 else 0)
    if i == 5: A.text((0, y), "scaled by past volatility", "w", "ink", size=11.5, dy=8)
A.line([(.05, 0), (.05, 6)], "c", 1.6, True); F.save(S)
