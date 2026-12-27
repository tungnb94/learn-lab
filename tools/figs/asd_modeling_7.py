"""Figures of the lesson asd-modeling-7 (reliability diagram; ECE of a calibrated model).   python tools/figs/asd_modeling_7.py"""
from figlib import *
import numpy as np
S = "ai-system-design"; n = np.array([800, 600, 300, 180, 120]); p = np.array([.04, .13, .28, .48, .72]); f = np.array([56, 90, 84, 80, 70]); o = f / n; assert f.sum() == 380 and n.sum() == 2000
h = 1.96 * np.sqrt(p * (1 - p) / n); out = abs(o - p) > h; assert out.tolist() == [True, False, False, False, True]
rng = np.random.default_rng(0)
def ece(s, y, K): b = np.minimum((s * K).astype(int), K - 1); return abs(np.bincount(b, s, K) - np.bincount(b, y, K)).sum() / len(s)
NS = [100, 200, 400, 800, 1600, 3200, 6400, 12800]; M = {K: [] for K in (10, 20)}
for m in NS:
    s = rng.beta(.95, 4.05, (600, m)); y = rng.random(s.shape) < s
    for K in M: M[K].append(float(np.mean([ece(a, b, K) for a, b in zip(s, y)])))
print(M); assert all(a > b for K in M for a, b in zip(M[K], M[K][1:])) and all(b > a for a, b in zip(M[10], M[20]))
F = Fig("asd-modeling-7-reliability", 800, 300, "First panel: observed against predicted failure rate for five groups with noise bands around the diagonal. Second panel: average ECE of a perfectly calibrated model falls as the test set grows, with 10 and with 20 bins.",
        "First: the invented intake of the text. Bars: where 95% of the observed rates would lie if the predictions were right; filled dots lie outside. Second, our own simulation: average ECE of a perfectly calibrated model, true value zero (mean risk 0.19, 600 test sets per point).", (0, 400))
F.title(212, 18, "reliability diagram"); a = F.ax((46, 32, 330, 220), (0, .9), (0, .9), equal=False); a.axes("", "observed rate", [0, .2, .4, .6, .8], [.2, .4, .6, .8]); a.text((.45, 0), "predicted risk", "s", "mute", 12.5, dy=18)
a.line([(0, 0), (.88, .88)], "mute", 1.3, True)
for q, r, e, u in zip(p, o, h, out):
    a.line([(q, q - e), (q, q + e)], "b", 5); a.dot((q, r), "a", 4.6, not u)
a.text((.72, .583), "too high", "s", "a", dy=20); a.text((.03, .25), "too low", "e", "a", dx=-4)
F.title(612, 18, "ECE of a perfect model"); a = F.ax((450, 32, 326, 220), (2, 4.2), (0, .11), equal=False); a.axes("", "", [(math.log10(v), l) for v, l in ((100, "100"), (400, "400"), (1600, "1,600"), (6400, "6,400"))], [(.02, "0.02"), (.05, "0.05"), (.1, "0.10")]); a.text((3.1, 0), "students in the test set", "s", "mute", 12.5, dy=18)
for K, c, d in ((20, "c", True), (10, "a", False)): a.line([(math.log10(m), v) for m, v in zip(NS, M[K])], c, 2.4, d)
a.text((2.62, .065), "20 bins", "e", "c", 13); a.text((2.42, .031), "10 bins", "w", "a", 13); F.save(S)
