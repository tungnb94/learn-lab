"""Figures of the lesson asd-foundations-5.   python tools/figs/asd_foundations_5.py"""
from figlib import *
from scipy.stats import norm
S = "ai-system-design"

# ---------- expected points against risk; survival with students who joined late
A, B = (54, 4), (58, 16); pa, pb = (norm.cdf((50 - m) / s) for m, s in (A, B)); assert A[0] < B[0] and abs(pa - .1587) < 1e-3 and abs(pb - .3085) < 1e-3
risk, out = [10, 8, 5, 3], [1, 1, 1, 0]; s, sv = 1, [1]
for r, d in zip(risk, out): s *= 1 - d / r; sv.append(s)
assert abs(s - .63) < 1e-9
F = Fig("asd-foundations-5-frames", 800, 290, "First panel: two bell curves of predicted exam points, a narrow one around 54 and a wide one around 58, with the pass mark at 50. Second panel: the estimated share of students still active falls in steps from 1 to 0.63 over four weeks.",
        "First: B has the higher expected result and the higher risk (shaded areas below 50). Second: weekly data of ten students; four are lost from view, and each still counts for the weeks in which they were seen.", (0, 400))
F.title(210, 18, "points or risk"); q = F.ax((30, 34, 350, 212), (10, 106), (0, .112), equal=False)
for (m, sd), c in ((B, "a"), (A, "b")):
    lo = m - 3.2 * sd; q.poly([(lo, 0)] + [(lo + (50 - lo) * i / 50, norm.pdf(lo + (50 - lo) * i / 50, m, sd)) for i in range(51)] + [(50, 0)], c, False); q.curve(lambda x: norm.pdf(x, m, sd), lo, min(m + 3.2 * sd, 104), c, 2.2)
q.axes("", "", [30, 50, 70, 90]); q.line([(50, 0), (50, .104)], "ink", 1.5, True); q.text((50, .104), "pass mark", "w", "ink", dy=2); q.text((58, .086), "A: mean 54, risk 0.16", "e", "b"); q.text((72, .022), "B: mean 58,", "e", "a", dy=-14); q.text((72, .022), "risk 0.31", "e", "a", dy=2); q.text((58, 0), "exam points", "s", dy=17)
F.title(612, 18, "share still active"); q = F.ax((446, 34, 330, 212), (0, 4.3), (0, 1.1), equal=False); q.axes("", "", [1, 2, 3, 4], [.5, 1]); q.text((2.1, 0), "week", "s", dy=17)
P = [(0, 1)]
for i in range(1, 5): P += [(i, sv[i - 1]), (i, sv[i])]
q.line(P, "a", 2.4)
for i, l in ((1, "0.90"), (2, "0.79"), (3, "0.63")): assert f"{sv[i]:.2f}" == l; q.dot((i, sv[i]), "a", 3.6); q.text((i, sv[i]), l, "sw", "a", dx=2)
F.save(S)
