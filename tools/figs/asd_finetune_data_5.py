"""Figures of the lesson asd-finetune-data-5 (cheap and biased against careful labels; forecasts from three points of a learning curve).   python tools/figs/asd_finetune_data_5.py"""
import numpy as np
from figlib import *
from math import log10, sqrt, log2
S = "ai-system-design"; s2, c1, c2 = .25, 6, .5
star = lambda b: s2 * (c1 - c2) / b ** 2
careful = lambda B: sqrt(s2 * c1 / B); cheap = lambda B, b: sqrt(b * b + s2 * c2 / B)
for b in (.1, .02): assert abs(careful(star(b)) - cheap(star(b), b)) < 1e-12
assert all(abs(star(b) - v) < 1e-6 for b, v in ((.1, 137.5), (.05, 550), (.02, 3437.5))) and abs(careful(2000) - .0274) < 1e-4 and abs(cheap(2000, .1) - .1003) < 1e-4
F = Fig("asd-finetune-data-5-bias", 440, 300, "Typical error against budget on a logarithmic axis. The careful source falls steadily. The cheap source with ten points of bias flattens at 10 and is overtaken at 138 dollars, the one with two points of bias at 3438 dollars.",
        "Root mean square error of an average of labels against the budget, for one kind of question. Careful labels cost USD 6, cheap ones 0.50, variance 0.25 for both. Left of a dot the cheap source is better.")
a = F.ax((52, 24, 360, 222), (1.7, 4), (0, .2), equal=False)
a.axes("", "typical error, points", [(2, "100"), (3, "1,000"), (4, "10,000")], [(.05, "5"), (.1, "10"), (.15, "15")]); a.text((2.85, 0), "budget, USD", "s", "mute", 12.5, dy=18)
a.curve(lambda u: careful(10 ** u), 1.7, 3.97, "a", 2.3); a.curve(lambda u: cheap(10 ** u, .1), 1.7, 3.97, "c", 2.2); a.curve(lambda u: cheap(10 ** u, .02), 1.7, 3.97, "b", 2.2, True)
for b, c in ((.1, "c"), (.02, "b")): a.dot((log10(star(b)), careful(star(b))), c, 4.4)
a.text((3.3, .1), "cheap, bias 10 points", "n", "c", 13); a.text((2.42, careful(10 ** 2.42)), "careful", "ne", "a", 13); a.text((2.5, .013), "cheap, bias 2 points", "c", "b", 13); F.save(S)

e = lambda n: .15 + .15 * sqrt(500 / n); N = [500, 1000, 2000]
rng = np.random.default_rng(0); R = rng.normal(size=(200000, 3)) * sqrt(.12 / 2 / 400) + np.array([e(n) for n in N])
d1, d2 = R[:, 0] - R[:, 1], R[:, 1] - R[:, 2]; ok = (d1 > 0) & (d2 > 0) & (d1 > d2); assert abs(ok.mean() - .63) < .005
q = d2[ok] / d1[ok]; f4 = R[ok, 2] - d2[ok] * q; f8 = f4 - d2[ok] * q * q
co = R @ np.linalg.pinv(np.array([[1, n ** -.5] for n in N])).T; g4, g8 = (co[:, 0] + co[:, 1] * n ** -.5 for n in (4000, 8000))
al = np.quantile(-np.log2(q), [.1, .9]); assert abs(al[0] - .19) < .01 and abs(al[1] - 2.69) < .03
lim = np.quantile(R[ok, 2] - d2[ok] / (1 / q - 1), [.1, .9]); assert lim[0] < 0 and abs(lim[1] - .235) < .003
gain = co[:, 1] * (2000 ** -.5 - 4000 ** -.5); assert abs(gain.mean() - .022) < 2e-4 and abs(gain.std() - .005) < 2e-4
Q = lambda v: np.quantile(v, [.1, .9]); W = [(12, Q(f4), Q(g4)), (13, Q(f8), Q(g8))]
F = Fig("asd-finetune-data-5-curve", 440, 300, "Learning curve with three measured sizes, 500, 1000 and 2000 examples, and forecasts for 4000 and 8000. The bars for a free exponent are wider than those for a fixed exponent, most of all at 8000.",
        "Our own simulation of the text (200,000 repetitions, seed 0). Line: true curve. Dots: its values at the three measured sizes. Bars: middle 80% of the forecasts, with the exponent estimated (thin, long) and fixed at one half (thick, short). The long ones leave out the 37% of repetitions without a usable estimate.")
a = F.ax((48, 24, 370, 222), (8.6, 13.6), (.12, .33), equal=False); x0 = log2(500) - 9
a.axes("", "error", [(9, "500"), (10, "1,000"), (11, "2,000"), (12, "4,000"), (13, "8,000")], [(.15, "15%"), (.2, "20%"), (.25, "25%"), (.3, "30%")]); a.text((11, .12), "training examples", "s", "mute", 12.5, dy=18)
a.curve(lambda u: e(500 * 2 ** (u - 9)), 8.75, 13.45, "ink", 1.7)
for i, n in enumerate(N): a.dot((9 + i, e(n)), "ink", 4.4)
for u, (l, h), (l2, h2) in W:
    for x, lo, hi, c, w in ((u - .1, l, h, "c", 2.2), (u + .1, l2, h2, "a", 4)):
        a.line([(x, lo), (x, hi)], c, w)
        for y in (lo, hi): a.line([(x - .06, y), (x + .06, y)], c, 2)
a.text((12, .262), "exponent estimated", "c", "c", 13, dx=20); a.text((11.75, .155), "exponent fixed", "c", "a", 13); F.save(S)
