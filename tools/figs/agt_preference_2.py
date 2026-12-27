"""Figures of the lesson agt-preference-2.   python tools/figs/agt_preference_2.py"""
import math
import numpy as np
from scipy.stats import norm
from figlib import *
S = "ai-agents"

# ---------- the model problem: gold g = q + l - l^2/2, proxy 0.869 q + 0.889 l (fitted on 2,000 pairs, seed 0)
a0, b0, k = .869, .889, .5; c = math.hypot(a0, b0); A, B = 2 ** .5 * (a0 + b0) / c, 2 * k * b0 * b0 / c ** 2; ds = A / 2 / B
z = np.linspace(-8, 12, 40001); h = z[1] - z[0]
def bon(n):  # exact: moments of the maximum of n standard normals
    f = n * np.exp(norm.logpdf(z) + (n - 1) * norm.logcdf(z)); m1, m2 = (f * z).sum() * h, (f * z * z).sum() * h
    return math.sqrt(math.log(n) - (n - 1) / n), c * m1, (a0 + b0) / c * m1 - k * (b0 ** 2 / c ** 2 * m2 + a0 ** 2 / c ** 2) + k
P = [bon(2 ** (i / 2)) for i in range(0, 33)]; pk = max(P, key=lambda p: p[2]); assert abs(ds ** 2 - 3.82) < .01 and abs(A * A / 4 / B - 1.955) < .002 and abs(pk[2] - 2.17) < .005
gold = lambda d: d * (A - B * d); assert abs(bon(16)[2] - 1.88) < .005 and gold(4.2) < 0
F = Fig("agt-preference-2-overopt", 760, 320, "Two plots of reward gain against the square root of KL. In both the proxy keeps rising while the gold reward rises, peaks and falls.",
        "Our own run, the model problem of this section: gain of the proxy (dashed) and of the gold reward (solid) against d = √KL. First: the optimum (5) as β decreases. Second: best-of-n for n from 1 to 65,536. Dots: the peaks of the gold reward.", (0, 380))
for x0, t in ((0, "optimum of J"), (380, "best-of-n")):
    q = F.ax((x0 + 34, 30, 330, 252), (0, 4.3), (-.8, 6.2), equal=False); q.axes("", "gain", [1, 2, 3, 4], [2, 4, 6], origin=(0, 0)); q.text((4.3, 0), "d", "ne", dx=-8); F.title(x0 + 200, 18, t); q.clip()
    if x0 == 0:
        q.line([(0, 0), (3.45, 3.45 * 2 ** .5 * c)], "c", 2.2, True); q.curve(gold, 0, 4.15, "a", 2.4); q.dot((ds, gold(ds)), "a", 4)
    else:
        q.line([(p[0], p[1]) for p in P], "c", 2.2, True); q.line([(p[0], p[2]) for p in P], "a", 2.4); q.dot((pk[0], pk[2]), "a", 4)
    q.clip(False); q.text((2.35, 4.4), "proxy", "nw", "c"); q.text((3.1, 1.75), "gold", "ne", "a")
F.save(S)

# ---------- the two fitted forms with illustrative coefficients
fb, fr = (lambda d: d * (1 - .25 * d)), (lambda d: d * (.6 - .25 * math.log(d)) if d else 0); dr = math.exp(1.4); assert abs(fr(dr) - .25 * dr) < 1e-9 and fr(dr) > max(fr(dr - .1), fr(dr + .1)) and abs(fr(math.e * dr)) < 1e-9
F = Fig("agt-preference-2-peaks", 460, 290, "The curves d(a − bd) and d(a − b log d) with their peaks and zeros marked",
        "The two forms of (8) with the illustrative coefficients of the example: a = 1, b = 0.25 for best-of-n and a = 0.6, b = 0.25 for RL. Dots: peaks at a/(2b) = 2 and e^(a/b − 1) = 4.06. Open circles: the gain is back to zero.")
q = F.ax((34, 14, 410, 238), (0, 11.8), (0, 1.25), equal=False); q.axes("", "gold gain", [2, 4, 6, 8, 10], [.5, 1]); q.text((11.8, 0), "d", "s", dx=-6)
q.curve(fb, 0, 4, "a", 2.3); q.curve(fr, 0, math.e * dr, "b", 2.3, True); q.dot((2, 1), "a", 4); q.dot((dr, fr(dr)), "b", 4); q.dot((4, 0), "a", 4, True); q.dot((math.e * dr, 0), "b", 4, True)
q.text((3.35, .5), "best-of-n", "e", "a"); q.text((7.6, .75), "RL", "ne", "b"); F.save(S)
