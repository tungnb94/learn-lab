"""Figures for asd-deploy-monitor-7.   python tools/figs/asd_deploy_monitor_7.py"""
from scipy.optimize import brentq
from scipy.stats import norm
from figlib import *
S = "ai-system-design"
z2 = (norm.ppf(.975) + norm.ppf(.8)) ** 2
size = lambda d, p=.6: z2 * (p * (1 - p) + (p + d) * (1 - p - d)) / d ** 2
lift = lambda n, de=1: 100 * brentq(lambda d: size(d) - n / de, .002, .399)
assert abs(lift(1000) - 6.0) < .05 and abs(lift(1000, 3.4) - 10.9) < .05 and abs(size(.1) - 353) < 1
F = Fig("asd-deploy-monitor-7-lift", 460, 290, "Smallest detectable lift against students per group, for individual and class assignment", "Smallest lift from 60% that is found with 80% power, in points, against students per group. Solid: students assigned one by one. Dashed: classes of 25 with ρ = 0.1.")
a = F.ax((44, 16, 400, 234), (0, 4300), (0, 20), equal=False); a.axes("", "lift (points)", [1000, 2000, 3000, 4000], [3, 6, 11, 15]); a.text((4300, 0), "students per group", "nw", "mute", dx=4)
R = range(400, 4201, 50); a.line([(n, lift(n)) for n in R], "a", 2.4); a.line([(n, lift(n, 3.4)) for n in R], "b", 2.4, True)
a.dot((1000, lift(1000)), "a"); a.dot((1000, lift(1000, 3.4)), "b"); a.text((1000, lift(1000, 3.4)), "10.9 with 40 classes", "ne", "b"); a.text((1000, lift(1000)), "6.0", "sw", "a", dx=4)
a.text((2300, lift(2300)), "assigned one by one", "ne", "a"); a.text((2900, lift(2900, 3.4)), "assigned by class", "ne", "b"); F.save(S)

# ---------- one tutor, 20 hours, 20 students
h = {"without alert": .5, "with alert": 1.5, "everyone": 1.0}; assert 10 * .5 + 10 * 1.5 == 20 == 20 * 1.0
F = Fig("asd-deploy-monitor-7-shared", 460, 270, "Tutor hours per student in the experiment and after release to everyone", "Hours of help per student and week when one tutor has 20 hours for 20 students. The experiment compares 1.5 with 0.5. Before the experiment and after the release to everyone it is 1 hour.")
a = F.ax((40, 16, 410, 214), (0, 8.4), (0, 1.95), equal=False); a.axes("", "hours per student", [], [.5, 1, 1.5], arrows=False)
for x, v, col, l in ((.5, 1, "mute", "before"), (2.6, .5, "mute", "no alert"), (4, 1.5, "a", "alert"), (6.5, 1, "a", "all alert")):
    a.poly([(x, 0), (x + 1.2, 0), (x + 1.2, v), (x, v)], col); a.text((x + .6, 0), l, "s", "ink")
a.line([(0, 1), (8.3, 1)], "mute", 1.1, True)
a.text((3.9, 1.72), "experiment: 8 points", "c", "ink"); a.text((7.1, 1.24), "released: 0 points", "c", "ink"); F.save(S)
