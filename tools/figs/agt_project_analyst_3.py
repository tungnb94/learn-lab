"""Figure for the lesson agt-project-analyst-3 (measuring two versions).   python tools/figs/agt_project_analyst_3.py"""
from figlib import *
from statistics import mean, stdev
S = "ai-agents"
A = [[13, 15, 14], [11, 10, 12], [16, 17, 15], [9, 8, 10], [14, 13, 12], [12, 12, 15]]; B = [[15, 16, 17], [12, 13, 11], [16, 18, 17], [10, 9, 8], [16, 15, 17], [13, 16, 13]]
a_, b_ = [mean(r) for r in A], [mean(r) for r in B]; d = [y - x for x, y in zip(a_, b_)]; D = mean(d); se = stdev(d) / 6 ** .5; T5, T10 = 2.5706, 2.2281
un = (stdev(a_) ** 2 / 6 + stdev(b_) ** 2 / 6) ** .5; assert d == [2, 1, 1, 0, 3, 1] and abs(D - T5 * se - .249) < .002 and abs(T10 * un - 3.531) < .002
F = Fig("agt-project-analyst-3-paired", 760, 260, "Mean scores of two agent versions on six cases, and the 95 percent interval of the mean difference with and without pairing", "Invented scores. First panel: mean of three runs for versions A (open) and B (filled) on each case; the cases differ much more than the versions. Second panel: 95% interval for B − A, from the per-case differences and from two unpaired averages.", (0, 380))
F.title(190, 16, "Six cases, two versions"); a = F.ax((44, 28, 320, 182), (.4, 6.6), (6, 19), equal=False); a.axes("", "", [(i, str(i)) for i in range(1, 7)], [8, 12, 16], arrows=False)
for i, (x, y) in enumerate(zip(a_, b_), 1):
    if y > x: a.line([(i, x), (i, y)], "a", 2)
    a.dot((i, x), "b", 5 if x == y else 4.2, open=True); a.dot((i, y), "a", 3 if x == y else 4.2)
a.text((1, 14), "A", "s", "b", 13); a.text((1, 16), "B", "n", "a", 13); a.text((3.5, 6), "case", "s", "mute", 12, dy=18)
F.title(570, 16, "95% interval for B − A"); a = F.ax((400, 28, 340, 182), (-3, 6), (0, 3), equal=False); a.axes("", "", [(v, f"{v}".replace("-", "−")) for v in (-2, 0, 2, 4)], arrows=False); a.line([(0, 0), (0, 3)], "ink", 1.4, True)
for y, h, c, t in ((2, T5 * se, "a", "paired by case"), (.9, T10 * un, "c", "two separate averages")): a.line([(D - h, y), (D + h, y)], c, 2.6); a.dot((D, y), c, 4.6); a.text((.25, y), t, "ne", c, 12.5, dy=-3)
a.text((1.5, 0), "rubric points", "s", "mute", 12, dy=18); F.save(S)
