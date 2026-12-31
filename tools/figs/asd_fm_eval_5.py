"""Figures of the lesson asd-fm-eval-5 (ratings and gaps with intervals; position effect and both orders).   python tools/figs/asd_fm_eval_5.py"""
from figlib import *
from math import exp, log, sinh, cosh
import numpy as np
S = "ai-system-design"; sg = lambda x: 1 / (1 + exp(-x))
W = {(1, 0): (116, 84), (2, 0): (124, 76), (2, 1): (108, 92), (3, 2): (26, 14)}; th = np.zeros(4)
for _ in range(50):
    g, L = np.zeros(4), np.zeros((4, 4))
    for (i, j), (w, l) in W.items():
        n = w + l; p = sg(th[i] - th[j]); d = np.zeros(4); d[i], d[j] = 1, -1; g += (w - n * p) * d; L += n * p * (1 - p) * np.outer(d, d)
    C = np.linalg.pinv(L); th = th + C @ g
assert abs(g).max() < 1e-9; se = np.sqrt(np.diag(C)); gap = lambda i, j: (th[i] - th[j], (C[i, i] + C[j, j] - 2 * C[i, j]) ** .5)
assert abs(gap(3, 0)[0] - 1.106) < 1e-3 and abs(gap(3, 0)[1] - .352) < 1e-3 and abs(gap(2, 0)[0] - .487) < 1e-3
assert th[0] + 1.96 * se[0] > th[1] - 1.96 * se[1] and gap(1, 0)[0] - 2.638 * gap(1, 0)[1] > 0   # single intervals overlap, the gap is significant
F = Fig("asd-fm-eval-5-rank", 860, 290, "First panel: ratings of versions D, C, B, A with 95 percent intervals, D highest with the widest interval, A and B overlapping. Second panel: six gaps with intervals; the gaps to A lie clear of zero, C over B and D over C include zero.",
        "First panel: ratings with mean zero and 95% intervals. Second panel: gaps between two versions, 95% intervals (thick) and intervals corrected for six comparisons (thin). Computed from the invented votes of the text.", panels=(0, 430))
def bar(a, y, m, s, col, name, zs):
    for z, w in zs: a.line([(m - z * s, y), (m + z * s, y)], col, w)
    a.dot((m, y), col, 4.5); a.text((a.x[0], y), name, "w", "ink", 12.5)
a = F.ax((40, 40, 370, 200), (-1, 1.5), (0, 4), equal=False); F.title(225, 22, "ratings"); a.axes("", "", [(-1, "−1"), (-.5, "−0.5"), (0, "0"), (.5, "0.5"), (1, "1"), (1.5, "1.5")], []); a.line([(0, 0), (0, 4)], "mute", 1, True)
for r, i in enumerate((3, 2, 1, 0)): bar(a, 3.5 - r, th[i], se[i], "a", "ABCD"[i], ((1.96, 3),))
a.text((.25, 0), "rating θ", "s", "mute", 12.5, dy=18)
a = F.ax((510, 40, 330, 200), (-.5, 2.2), (0, 6), equal=False); F.title(675, 22, "gaps"); a.axes("", "", [(-.5, "−0.5"), (0, "0"), (.5, "0.5"), (1, "1"), (1.5, "1.5"), (2, "2")], []); a.line([(0, 0), (0, 6)], "mute", 1, True)
for r, (i, j) in enumerate(((1, 0), (2, 0), (3, 0), (2, 1), (3, 1), (3, 2))): m, s = gap(i, j); bar(a, 5.5 - r, m, s, "b" if m - 2.638 * s <= 0 else "g", f"{'ABCD'[i]} over {'ABCD'[j]}", ((2.638, 1.2), (1.96, 3.6)))
a.text((.85, 0), "gap", "s", "mute", 12.5, dy=18); F.save(S)

D = log(1.5); both = lambda t: .5 + .5 * sinh(D) / (cosh(D) + cosh(t))
for t in (0, .5, 1, 2): assert abs(both(t) - (sg(D + t) + sg(D - t)) / 2) < 1e-12
assert both(0) > both(1) > both(3) > .5
F = Fig("asd-fm-eval-5-position", 440, 300, "Measured win rate of the better system against the advantage of the first place. Always first: rises from 60 to 97 percent. Always second: falls from 60 to 7 percent, crossing 50 early. Both orders: falls slowly from 60 toward 50 percent.",
        "Measured win rate of a system whose true win rate is 60%, by the advantage α of the first place. Using both orders keeps it above 50% and shrinks it.")
a = F.ax((52, 24, 360, 222), (0, 3), (0, 1), equal=False)
a.axes("", "win rate", [(i, str(i)) for i in range(4)], [(.25, "25%"), (.5, "50%"), (.75, "75%"), (1, "100%")]); a.text((1.5, 0), "advantage of the first place, α", "s", "mute", 12.5, dy=18)
a.line([(0, .5), (3, .5)], "mute", 1, True)
a.curve(lambda t: sg(D + t), 0, 3, "b", 2.2); a.curve(lambda t: sg(D - t), 0, 3, "c", 2.2, True); a.curve(both, 0, 3, "a", 2.6)
a.text((1.35, sg(D + 1.35)), "always first", "se", "b", 13); a.text((1.45, sg(D - 1.45)), "always second", "ne", "c", 13); a.text((2.3, both(2.3)), "both orders", "ne", "a", 13); F.save(S)
