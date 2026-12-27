"""Figures of the lesson asd-deploy-monitor-4 (drift).   python tools/figs/asd_deploy_monitor_4.py"""
import math
import numpy as np
from figlib import *
S = "ai-system-design"

# PSI of two samples from the same distribution: 10 equal bins, both samples of size n
rng = np.random.default_rng(3); p = np.full(10, .1); H = {}
for n in (200, 3000):
    a, e = rng.multinomial(n, p, 40000) / n, rng.multinomial(n, p, 40000) / n; k = (a > 0).all(1) & (e > 0).all(1)
    H[n] = ((a - e) * np.log(np.where(k[:, None], a / np.where(e > 0, e, 1), 1)))[k].sum(1)
assert abs(H[200].mean() - .09) < .004 and abs(H[3000].mean() - .006) < .0003 and .36 < (H[200] > .1).mean() < .38 and (H[3000] > .1).mean() == 0
F = Fig("asd-deploy-monitor-4-psi", 760, 270, "First: histogram of PSI for two identical samples of 200 students, centered near 0.09 with much mass above 0.1. Second: the same with 3,000 students, all below 0.02.",
        "Our own run: PSI between two samples from the same distribution, 10 bins, 40,000 repetitions. First: 200 students per sample; 37% of the values pass the usual line at 0.1 (dashed) although nothing changed. Second: 3,000 per sample.", (0, 380))
for i, n in enumerate((200, 3000)):
    h, ed = np.histogram(H[n], bins=np.linspace(0, .3, 61) if n == 200 else np.linspace(0, .3, 151)); h = h / h.max()
    a = F.ax((24 + 380 * i, 34, 330, 200), (0, .3), (0, 1.12), equal=False); F.title(190 + 380 * i, 20, f"{n:,} students per sample")
    for j, v in enumerate(h):
        if v > .002: a.poly([(ed[j], 0), (ed[j], v), (ed[j + 1], v), (ed[j + 1], 0)], "a", edge=False)
    a.axes("", "", [0, .1, .2, .3], []); a.line([(.1, 0), (.1, 1.08)], "c", 1.8, True); a.text((.1, 1.02), "0.1 line", "e", "c"); a.text((.3, 0), "PSI", "nw", "mute")
F.save(S)

# weights for a mean shift, and the share of the sample that is left
phi = lambda x: math.exp(-x * x / 2) / math.sqrt(2 * math.pi)
f = lambda m: math.exp(-m * m); assert abs(f(1) - .368) < 1e-3 and abs(f(2) - .0183) < 1e-4
F = Fig("asd-deploy-monitor-4-weights", 760, 280, "First: two bell curves one and a half standard deviations apart, with the weight curve rising steeply to the right. Second: effective share of the sample falling from 1 to almost 0 as the shift grows to 2.5.",
        "First: old cohort (blue), new cohort shifted by μ = 1.5 (amber), and the weight w = new/old divided by 10 (dashed red): the few old students on the right carry almost everything. Second: the share of the old sample that is left, exp(−μ²).", (0, 380))
a = F.ax((20, 16, 340, 226), (-3, 4.6), (0, .56), equal=False); a.axes("", "", [-2, 0, 2, 4], [])
a.poly([(-3, 0)] + [(x, phi(x)) for x in np.linspace(-3, 4.6, 90)] + [(4.6, 0)], "a"); a.curve(lambda x: phi(x - 1.5), -3, 4.6, "b", 2.2)
w = lambda x: math.exp(1.5 * x - 1.125); x1 = (math.log(5.4) + 1.125) / 1.5; a.curve(lambda x: w(x) / 10, -3, x1, "c", 2, True)
a.text((-1.15, .23), "old", "nw", "a"); a.text((3.0, .14), "new", "e", "b"); a.text((x1, .52), "weight / 10", "e", "c")
b = F.ax((424, 16, 320, 226), (0, 2.6), (0, 1.1), equal=False); b.axes("", "", [0, .5, 1, 1.5, 2, 2.5], [.25, .5, .75, 1]); b.curve(f, 0, 2.5, "a", 2.2)
b.math((.62, 1.0), "n_{eff} / n", "e"); b.text((2.55, .16), "shift μ", "nw", "mute")
for m, t in ((1, "0.37"), (1.5, "0.11"), (2, "0.02")): b.dot((m, f(m)), "a"); b.text((m, f(m)), t, "ne", "a")
F.save(S)
