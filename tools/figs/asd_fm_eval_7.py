"""Figures of the lesson asd-fm-eval-7 (break-even of own servers; reuse of a test set).   python tools/figs/asd_fm_eval_7.py"""
from figlib import *
from math import ceil, log10
import numpy as np
S = "ai-system-design"; G, R, FIX, H = 2.89, 2, 2000, 730
closed = 2000 * .1e-6 + 3500 * 2e-6 + 350 * 10e-6; opened = 2000 * .04e-6 + 3500 * .35e-6 + 350 * 1.5e-6
assert abs(closed - .0107) < 1e-9 and abs(opened - .00183) < 1e-9
own = lambda Q, f: ((ceil(Q / (H * 3600) * f / R) + 1) * G * H + FIX) / Q
assert [round(own(q, f) * q) for q in (120000, 1e6, 1e7) for f in (3, 5)] == [6219, 6219, 6219, 6219, 16768, 25207]
assert all(own(q, 5) > opened for q in np.logspace(5, 9, 2000)) and all(own(q, 3) < opened for q in np.logspace(7, 9, 500))
F = Fig("asd-fm-eval-7-breakeven", 440, 300, "Cost per question against questions per month, logarithmic axes. Two flat lines for the hosted closed and the hosted open model. Two falling curves for own servers: with a peak of three times the average the curve ends below the open model, with five times it stays above.",
        "Cost per question in US cents. Prices of 30 December 2026; 2 requests per second per server are assumed. Whole servers, one spare, USD 2,000 a month for people.")
a = F.ax((54, 24, 356, 222), (5, 8), (-1.1, 1), equal=False); L = lambda v: log10(100 * v)
a.axes("", "cents per question", [(5, "0.1M"), (6, "1M"), (7, "10M"), (8, "100M")], [(-1, "0.1"), (0, "1"), (1, "10")]); a.text((6.5, -1.1), "questions a month", "s", "mute", 12.5, dy=18)
a.line([(5, L(closed)), (7.95, L(closed))], "ink", 1.8, True); a.line([(5, L(opened)), (7.95, L(opened))], "g", 1.8, True)
for f, c in ((5, "c"), (3, "a")): a.line([(u, L(own(10 ** u, f))) for u in np.linspace(5, 7.95, 140)], c, 2.1)
a.text((7.9, L(closed)), "closed, hosted", "nw", "ink", 12.5); a.text((5.03, L(opened)), "open, hosted", "ne", "g", 12.5, dx=-4)
a.text((7.0, L(own(1e7, 5))), "own, peak 5 ×", "ne", "c", 12.5, dy=-4); a.text((7.95, L(own(10 ** 7.95, 3))), "own, peak 3 ×", "sw", "a", 12.5, dx=6); F.save(S)

def run(n, K, rule, reps=4000, p=.8, share=.3, seed=7):
    g = np.random.default_rng(seed); V = g.random((reps, n)) < p; out = [V.mean()]
    for _ in range(K):
        W = np.where(g.random((reps, n)) < share, g.random((reps, n)) < p, V); d = W.astype(int) - V; up, dn = (d > 0).sum(1), (d < 0).sum(1)
        ok = up > dn if rule == 1 else (up - dn) > 1.645 * np.sqrt(np.maximum(up + dn, 1)); V = np.where(ok[:, None], W, V); out.append(V.mean())
    return [100 * v for v in out]
s = {(n, r): run(n, 40, r) for n in (150, 600) for r in (1, 2)}
assert [round(s[k][j], 1) for k in s for j in (5, 10, 20, 40)] == [83.8, 85.8, 88.0, 90.1, 81.2, 82.1, 83.3, 84.8, 81.9, 83.0, 84.1, 85.4, 80.6, 81.0, 81.6, 82.4]
F = Fig("asd-fm-eval-7-reuse", 440, 300, "Test score of the accepted version against the number of changes tried. All changes are worthless. With 150 questions and any gain accepted the score climbs from 80 to 90; with 600 questions to 85; with a significance rule to 85 and 82. The truth stays at 80.",
        "Our own simulation (4,000 repetitions, seed 7). Solid: any gain is accepted. Broken: only a significant gain. The number is the size of the test set.")
a = F.ax((46, 24, 336, 222), (0, 40), (78, 92), equal=False)
a.axes("", "score of the accepted version, %", [10, 20, 30, 40], [80, 85, 90]); a.text((20, 78), "changes tried", "s", "mute", 12.5, dy=18)
a.line([(0, 80), (40, 80)], "ink", 1.5); a.text((40, 80), "truth", "e", "ink", 12.5)
for (n, r), v in s.items(): c = "c" if n == 150 else "a"; a.line(list(enumerate(v)), c, 2.1, r == 2); a.text((40, v[-1]), str(n), "e", c, 13, dy=(5 if (n, r) == (150, 2) else -4 if (n, r) == (600, 1) else 0))
F.save(S)
