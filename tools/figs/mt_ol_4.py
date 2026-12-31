"""Figures for the lesson mt-ol-4.   python tools/figs/mt_ol_4.py"""
import numpy as np
from figlib import *
S = "mt"
# 1. one path: log-odds of the new expert under Hedge and under fixed share
rng = np.random.default_rng(0); T, sw, d, al = 2520, 1260, .2, 1 / 1000
y = rng.normal(size=T) + d * (np.arange(T) >= sw); llr = d * y - d * d / 2
def odds(a):
    x, out = 0., [0.]
    for l in llr: w = 1 / (1 + np.exp(-(x + l))); w = (1 - a) * w + a * (1 - w); x = np.log(w / (1 - w)) if a else x + l; out.append(x)
    return np.array(out)
h, f = odds(0.), odds(al); fl = np.log(al / (1 - al))
assert f.min() >= fl - 1e-9 and h[sw:].max() < 0 and np.argmax(f[sw:] > 0) == 60 and -36 < h.min() < -34 and abs(h[sw] + 34.3) < .1
F = Fig("mt-ol-4-memory", 460, 280, "Log-odds of the new expert over 2,520 days for Hedge and fixed share; Hedge falls to about minus 35 at the switch and is still below zero at the end, fixed share never goes below minus 6.9 and crosses zero 60 days after the switch", "Our own run, two forecasters 0.2 standard deviations apart, the truth switches on day 1,260. Log-odds of the forecaster that is right after the switch. Dashed: the floor ln(α/(1 − α)) for α = 1/1000.")
A = F.ax((44, 12, 400, 226), (0, 2620), (-36, 12), equal=False); A.axes("day", "", [(1260, "1,260"), (2520, "2,520")], [-30, -20, -10, 0, 10])
A.line([(0, 0), (2520, 0)], "mute", 1); A.line([(0, fl), (2520, fl)], "g", 1.3, True); A.line([(sw, -36), (sw, 12)], "mute", 1, True)
I = range(0, T + 1, 18); A.line([(i, h[i]) for i in I], "b", 2); A.line([(i, f[i]) for i in I], "a", 2)
A.text((640, -27), "Hedge", "c", "b"); A.text((700, 6), "fixed share", "c", "a"); A.text((sw, 10), "switch", "w", "mute"); F.save(S)
# 2. regret of a book of ten signals against the oracle (numbers of the lab in the lesson: slow book, 300 books per point;
#    hold all is the exact expectation, 50 * sum(rho^2) * expected days after death = 59.52 * share of dead days)
L = [1, 2.5, 5, 10, 20, 40]; assert abs(59.5233 - 50 * 2520 * (np.linspace(.003, .01, 10) ** 2).sum()) < 1e-3; H = [59.5233 * (1 - (1 - np.exp(-10 / l)) / (10 / l)) for l in [1, 2.5, 5, 10, 20, 40]]; X = [12.3, 10.7, 9.2, 7.3, 5.7, 4.8]; C = [14.8, 13.9, 13.1, 12.0, 11.4, 11.4]; G = np.log2
F = Fig("mt-ol-4-life", 460, 280, "Regret in nats over ten years against the mean life of a signal; holding everything costs 54 nats at one year and 7 at 40 years, fixed share between 12 and 5, CUSUM retirement between 15 and 11", "Our own simulation, slow book (annual information ratio 0.5 to 1.6 a signal): nats lost in ten years against a trader who knows the dates of death. Fixed share with α = 1/2520 from a weight of 0.95; CUSUM with 20 years to a false alarm, retirement final. Mean life on a logarithmic scale.")
A = F.ax((44, 12, 330, 226), (0, G(44)), (0, 56), equal=False); A.axes("mean life, years", "nats", [(G(v), f"{v:g}") for v in L], [10, 20, 30, 40, 50])
for Y, c, n, yy in ((H, "c", "hold all", 30), (C, "b", "CUSUM", 15.5), (X, "a", "fixed share", 2.2)):
    A.line([(G(l), v) for l, v in zip(L, Y)], c, 2.2); [A.dot((G(l), v), c, 3) for l, v in zip(L, Y)]
A.text((G(6.2), 33.5), "hold all", "e", "c"); A.text((G(30), 15.5), "CUSUM", "c", "b"); A.text((G(3.4), 5), "fixed share", "c", "a"); F.save(S)
