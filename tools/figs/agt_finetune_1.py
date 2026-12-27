"""Figures for the lesson agt-finetune-1 (task, baselines, stop rule).   python tools/figs/agt_finetune_1.py"""
from figlib import *
from math import sqrt
from statistics import NormalDist
S = "ai-agents"; N = NormalDist(); Z = N.inv_cdf(.975)
se = lambda d, F, D=.3, rho=.3: sqrt((D - d * d) * (1 + rho) / (2 * F))      # F families of 2 items, share D discordant, correlation rho
power = lambda d, F: 1 - N.cdf(Z - d / se(d, F))
assert abs(power(.1207, 100) - .8) < .002 and .62 < power(.10, 100) < .65

F = Fig("agt-finetune-1-power", 440, 290, "Chance of detecting a gain against the true gain in points, for 50, 100 and 200 test families", "Chance that the paired 95% interval excludes zero, against the true gain, for 50, 100 and 200 families of two items (30% discordant, correlation 0.3). The dashed line is 80%; the dot is the smallest gain found with 80% power, 12 points.")
a = F.ax((48, 14, 376, 234), (0, 20), (0, 1), equal=False); a.axes("", "", [(v, str(v)) for v in (0, 5, 10, 15, 20)], [(v, f"{round(100 * v)}%") for v in (0, .2, .4, .6, .8, 1)], arrows=False)
a.line([(0, .8), (20, .8)], "mute", 1.2, True)
for n, c, w, at in ((200, "g", 1.8, (6.2, .72)), (100, "a", 2.6, (10.3, .6)), (50, "b", 1.8, (15.2, .55))): a.curve(lambda d: power(d / 100, n), 0, 20, c, w); a.text(at, str(n), "w" if n == 200 else "e", c, 12.5)
a.dot((12.07, .8), "a", 4.2); a.text((10, 0), "true gain in points", "s", "mute", 12, dy=18); F.save(S)

# decision rule: (gain over prompt + filter, 95%), and (difference to the strong model, 90%)
F = Fig("agt-finetune-1-rule", 760, 250, "Confidence intervals for the two comparisons of the stop rule, four invented outcomes each", "Invented outcomes. First panel: gain over the best cheap system with its 95% interval; it counts when the whole interval is right of 0. Second panel: difference to the strong model with its 90% interval; it is a tie when the whole interval is right of −10.", (0, 380))
def pan(x0, rows, lim, ttl, z):
    F.title(x0 + 190, 20, ttl); a = F.ax((x0 + 20, 34, 340, 178), (-34, 26), (0, 4), equal=False); a.axes("", "", [(v, f"{v:+d}".replace("-", "−") if v else "0") for v in (-20, -10, 0, 10, 20)], arrows=False)
    a.line([(lim, 0), (lim, 4)], "ink", 1.6, True)
    for i, d in enumerate(rows):
        h = 100 * z * se(d / 100, 100); y = 3.4 - .9 * i; ok = d - h > lim; c = "g" if ok else "c"; a.line([(d - h, y), (d + h, y)], c, 2.4); a.dot((d, y), c, 4.4); a.text((-34, y), "yes" if ok else "no", "e", c, 13)
    a.text((0, 0), "points", "s", "mute", 12, dy=18)
pan(0, (14, 9, 7, -3), 0, "Gain over prompt + filter", Z); pan(380, (3, -2, -4, -12), -10, "Tie with the strong model", N.inv_cdf(.95)); F.save(S)
