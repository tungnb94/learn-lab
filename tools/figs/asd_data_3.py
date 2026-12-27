"""Figures of the lesson asd-data-3.   python tools/figs/asd_data_3.py"""
from figlib import *
S = "ai-system-design"

# ---------- checking for a rare defect: share of the sample drawn from the flagged questions
p, f, n = (.05, .95), (.40, .01), 400; mu = p[0] * f[0] + p[1] * f[1]; v0 = mu * (1 - mu)
v = lambda q: p[0] ** 2 * f[0] / q + p[1] ** 2 * f[1] / (1 - q) - mu ** 2
se = lambda q: 100 * math.sqrt(v(q) / n); worth = lambda q: n * v0 / v(q); kish = lambda q: n / (p[0] ** 2 / q + p[1] ** 2 / (1 - q))
s0 = 100 * math.sqrt(v0 / n); best = p[0] * f[0] ** .5 / (p[0] * f[0] ** .5 + p[1] * f[1] ** .5)
assert abs(se(.05) - s0) < 1e-9 and abs(best - .25) < .001 and abs(se(.678) - s0) < .002 and abs(worth(best) - 755.2) < .1 and abs(kish(.5) - 221) < .1 and all(kish(q / 100) <= n + 1e-9 for q in range(1, 99))
F = Fig("asd-data-3-share", 800, 290, "First panel: standard error of the estimated defect rate against the share of the sample drawn from flagged questions, lowest at a quarter, with the level of simple random sampling. Second panel: number of random questions the 400 are worth, and the rule-of-thumb effective sample size, which only falls.",
        "First: standard error in percentage points; dashed is simple random sampling. Second: how many randomly drawn questions the 400 are worth for this defect rate, and the rule of thumb (Σw)²/Σw², which does not know what is being measured.", (0, 400))
F.title(210, 18, "standard error, points"); q = F.ax((44, 34, 330, 212), (0, 1), (0, 2), equal=False); q.axes("", "", [.05, .25, .5, .75], [.5, 1, 1.5]); q.text((.5, 0), "share from flagged questions", "s", dy=17)
q.line([(0, s0), (.97, s0)], "ink", 1.5, True); q.curve(se, .03, .935, "a", 2.4); q.dot((best, se(best)), "a", 4.5); q.dot((.05, s0), "a", 4.5, True)
q.text((best, se(best)), "best: 0.62", "s", "a", dy=3); q.text((.34, s0), "random: 0.85", "n", "ink")
F.title(610, 18, "worth how many random questions?"); q = F.ax((444, 34, 330, 212), (0, 1), (0, 850), equal=False); q.axes("", "", [.05, .25, .5, .75], [200, 400, 600, 800]); q.text((.5, 0), "share from flagged questions", "s", dy=17)
q.line([(0, n), (.97, n)], "ink", 1.5, True); q.curve(worth, .03, .97, "a", 2.4); q.curve(kish, .03, .97, "g", 2.4)
q.text((.60, 560), "this defect rate", "ne", "a"); q.text((.24, 215), "rule of thumb", "c", "g"); F.save(S)
