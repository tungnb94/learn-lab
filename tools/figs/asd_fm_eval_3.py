"""Figures of the lesson asd-fm-eval-3 (gain of best-of-n by scorer; masking tokens in two field orders).   python tools/figs/asd_fm_eval_3.py"""
from figlib import *
from math import log2
import numpy as np
from scipy.integrate import quad
from scipy.stats import norm
S = "ai-system-design"
def m(n): return quad(lambda x: x * n * norm.pdf(x) * norm.cdf(x) ** (n - 1), -9, 9)[0] if n > 1 else 0.
NS = [1, 2, 3, 4, 5, 6, 8, 11, 16, 22, 32, 45, 64]; MN = [m(n) for n in NS]
assert abs(MN[3] - 1.029) < .001 and abs(MN[8] - 1.766) < .001 and all(a < b for a, b in zip(MN, MN[1:]))
F = Fig("asd-fm-eval-3-gain", 440, 300, "Gain of best-of-n in within-question standard deviations against n on a doubling axis, for scorers with correlation 1, 0.5 and 0.2 with quality. All curves rise ever more slowly; the curve for 0.2 stays below 0.5 up to 64 samples.",
        "Expected gain of best-of-n, ρσmₙ, in units of the standard deviation σ of quality between answers to one question. The top curve is the ceiling: a scorer that sees quality itself. The gap to it does not close with n.")
a = F.ax((46, 24, 366, 222), (0, 6.4), (0, 2.5), equal=False)
a.axes("", "gain / σ", [(k, str(2 ** k)) for k in range(7)], [.5, 1, 1.5, 2]); a.text((3.2, 0), "n, number of answers sampled", "s", "mute", 12.5, dy=18)
for r, c, d, lab in ((1, "ink", True, "ρ = 1, ceiling"), (.5, "a", False, "ρ = 0.5"), (.2, "c", False, "ρ = 0.2")):
    P = [(log2(n), r * v) for n, v in zip(NS, MN)]; a.line(P, c, 2.2, d)
    for n in (2, 4, 16, 64): a.dot((log2(n), r * MN[NS.index(n)]), c, 3)
    a.text((4.6, r * m(24)), lab, "nw" if r > .3 else "n", c, 13, dy=-4)
F.save(S)

# two field orders, same joint law of (status, evidence)
J = {("full", "id"): .05, ("full", "x"): .45, ("none", "null"): .45, ("none", "x"): .05}
V = [("full", "id"), ("none", "null")]; PV = sum(J[k] for k in V); assert abs(PV - .5) < 1e-12
assert abs(J[V[0]] / PV - .1) < 1e-12                                            # conditional law
first = {s: sum(v for k, v in J.items() if k[0] == s) for s in ("full", "none")}; assert first == {"full": .5, "none": .5}   # masked, status first: both stay legal
F = Fig("asd-fm-eval-3-mask", 640, 300, "Two small trees. First: status before evidence; after full only one tenth of the probability is legal, after none nine tenths, and masking yields full in half of the outputs. Second: evidence before status; masking at the first step yields full in one tenth.",
        "The same answer distribution written in two field orders. Red dashed branches are illegal and masked. First panel: status first, masking gives “full” 50% of the time. Second panel: evidence first, 10%, which equals the model's own share among valid outputs.", panels=(0, 320))
def tree(x0, title, L1, L2, res):
    F.title(x0 + 160, 20, title); a = F.ax((x0 + 8, 32, 304, 250), (0, 304), (0, 250), equal=False)
    root = (20, 150); a.dot(root, "ink", 4)
    for (y, lab, p, ok), kids in zip(L1, L2):
        q = (118, y); a.line([root, q], "ink" if ok else "c", 1.8, not ok); a.dot(q, "ink" if ok else "c", 4, not ok)
        a.text(((root[0] + q[0]) / 2, (root[1] + y) / 2), p, "n" if y >= 150 else "s", "ink" if ok else "c", 12.5, dx=-6)
        a.text(q, lab, "n" if y > 100 else "s", "ink" if ok else "c", 13, dx=0 if y > 100 else -12, dy=-2 if y > 100 else 2)
        for y2, l2, p2, ok2 in kids:
            t = (212, y2); a.line([q, t], "ink" if ok2 else "c", 1.8, not ok2); a.dot(t, "ink" if ok2 else "c", 4, not ok2)
            a.text(((q[0] + t[0]) / 2 + 8, (y + y2) / 2), p2, "n" if y2 >= y else "s", "ink" if ok2 else "c", 12.5); a.text(t, l2, "e", "ink" if ok2 else "c", 13)
    a.text((152, 8), res, "c", "ink", 13)
tree(0, "Status first", [(200, "full", "0.5", True), (88, "none", "0.5", True)],
     [[(226, "passage", "0.1", True), (168, "other", "0.9", False)], [(116, "null", "0.9", True), (58, "other", "0.1", False)]], "masked: full 50%, none 50%")
tree(320, "Evidence first", [(214, "passage", "0.05", True), (142, "null", "0.45", True), (70, "other", "0.5", False)],
     [[(214, "full", "1", True)], [(142, "none", "1", True)], []], "masked: full 10%, none 90%")
F.save(S)
