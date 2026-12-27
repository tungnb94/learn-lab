"""Figures of the lesson asd-foundations-3.   python tools/figs/asd_foundations_3.py"""
from figlib import *
import numpy as np
from scipy.stats import norm
from scipy.optimize import brentq
S = "ai-system-design"

# ---------- two models, one capacity: 3,000 students, 450 failing, 120 calls
pi, n, k = .15, 3000, 120
tpr = lambda t, m, s: norm.sf((t - m) / s)
hits = lambda m, s: n * pi * tpr(brentq(lambda t: pi * tpr(t, m, s) + (1 - pi) * norm.sf(t) - k / n, -5, 9), m, s)
auc = lambda m, s: norm.cdf(m / (1 + s * s) ** .5)
A = (brentq(lambda m: hits(m, 1.4) - 72, 0, 3), 1.4); B = (brentq(lambda m: hits(m, .7) - 60, 0, 3), .7)
print("A", A, auc(*A), hits(*A), "B", B, auc(*B), hits(*B)); assert auc(*A) < auc(*B) and hits(*A) > hits(*B)
T = [4.5 - 7.5 * i / 140 for i in range(141)]; roc = lambda M: [(float(norm.sf(t)), float(tpr(t, *M))) for t in T]
F = Fig("asd-foundations-3-roc", 800, 300, "Two ROC curves. Over the whole square, model B lies above model A most of the way. Enlarged near the origin, the line of 120 calls meets the curve of A at 72 hits and the curve of B at 60 hits.",
        "First: B wins on average. Second: the corner that 120 calls can reach; every point of the dashed line is a list of 120 students, higher is better.", (0, 400))
F.title(212, 18, "the whole ranking"); q = F.ax((50, 34, 320, 220), (0, 1.03), (0, 1.05), equal=False); q.axes("", "failing found", [.5, 1], [.5, 1])
q.text((.5, 0), "share of passing students called", "s", dy=17); q.line([(0, 0), (1, 1)], "mute", 1, True); q.line(roc(A), "b", 2.4); q.line(roc(B), "a", 2.4)
q.text((.64, .875), f"A: AUC {auc(*A):.2f}", "c", "b"); q.text((.235, .755), f"B: AUC {auc(*B):.2f}", "e", "a")
F.title(612, 18, "the part that is acted on"); q = F.ax((450, 34, 320, 220), (0, .05), (0, .3), equal=False); q.axes("", "", [.02, .04], [.1, .2, .3]); q.text((.025, 0), "share of passing students called", "s", dy=17)
L = lambda f: (k / n - (1 - pi) * f) / pi
q.clip(); q.line([(0, L(0)), (.047, L(.047))], "ink", 1.5, True); [q.line([p for p in roc(M) if p[0] < .07], c, 2.4) for M, c in ((A, "b"), (B, "a"))]; q.clip(False)
for M, c, l in ((A, "b", "A: 72 hits"), (B, "a", "B: 60 hits")): h = hits(*M); p = ((k - h) / (n * (1 - pi)), h / (n * pi)); assert abs(L(p[0]) - p[1]) < 1e-6; q.dot(p, c, 4.5); q.text((p[0], p[1] + (.05 if c == "b" else 0)), l, "e", c, dx=-6 if c == "b" else 10, dy=0 if c == "b" else 2)
q.text((.006, L(.006)), "120 calls", "ne", "ink"); F.save(S)

# ---------- a proxy that was good until it was optimized
rg = np.random.default_rng(4); e1, e2 = rg.normal(5, 3, 60).clip(0, 10), rg.normal(1.5, .5, 60).clip(0)
M, G = e1 + 3 * e2, e1 - e2; r = np.corrcoef(M, G)[0, 1]; print("corr sample", r); assert r > .7
F = Fig("asd-foundations-3-proxy", 420, 300, "Scatter of proxy against goal for past releases, rising together, and a line of possible releases with a fixed budget that falls from (10, 10) to (30, -10).",
        "Dots: 60 simulated past releases (synthetic). Line: every way to spend ten days of work. The best proxy on it has the worst goal.")
q = F.ax((44, 20, 350, 250), (-1, 33), (-12, 12), equal=False); q.axes("proxy M", "goal G", [10, 20, 30], [-10, 10], origin=(0, 0))
for a, b in zip(M, G): q.dot((a, b), "mute", 2.6)
q.line([(10, 10), (30, -10)], "c", 2.2); q.dot((10, 10), "g", 5); q.dot((30, -10), "c", 5); q.text((10, 10), "all on explanations", "ne", "g"); q.text((30, -10), "all on ready solutions", "w", "c"); F.save(S)
