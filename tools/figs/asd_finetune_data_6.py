"""Figures of the lesson asd-finetune-data-6 (bad share after several checks; error over generations under two protocols).   python tools/figs/asd_finetune_data_6.py"""
import numpy as np
from figlib import *
from math import log10, sqrt, pi
S = "ai-system-design"
bad = lambda m, be: .2 * (be + (1 - be) * .1 ** m) / (.8 * .9 ** m + .2 * (be + (1 - be) * .1 ** m))
assert [round(100 * bad(m, .05), 2) for m in range(5)] == [20, 3.87, 1.8, 1.72, 1.87] and round(100 * bad(2, 0), 2) == .31
F = Fig("asd-finetune-data-6-filter", 440, 300, "Share of bad examples among the kept ones against the number of checks, logarithmic axis. Without a blind spot it falls by a constant factor. With a blind spot of 5 percent it stays near 1.8 percent from the second check on.",
        "Bad examples among the kept ones after 0 to 5 checks that each pass 90% of the good and 10% of the bad examples. Raw data: 20% bad. Solid line: 5% of the bad examples pass every check.")
a = F.ax((62, 24, 350, 222), (-.2, 5.4), (-3.3, -.5), equal=False)
a.axes("", "bad among the kept", [0, 1, 2, 3, 4, 5], [(-3, "0.1%"), (-2, "1%"), (-1, "10%")]); a.text((2.6, -3.3), "number of checks", "s", "mute", 12.5, dy=18)
a.line([(m, log10(bad(m, .05))) for m in range(6)], "c", 2.3); a.line([(m, log10(bad(m, 0))) for m in range(4)][:3] + [(2.82, log10(bad(2, 0)) + .82 * (log10(bad(3, 0)) - log10(bad(2, 0))))], "a", 2.2, True)
for m in range(6): a.dot((m, log10(bad(m, .05))), "c", 4)
for m in range(3): a.dot((m, log10(bad(m, 0))), "a", 4)
a.text((3.6, log10(bad(3, .05))), "5% blind spot", "n", "c", 13, dy=-3); a.text((1.75, -2.5), "no blind spot", "w", "a", 13); F.save(S)

n, T, R = 100, 50, 20000; rng = np.random.default_rng(3); mu = rng.normal(size=R) / 10; mm = mu.copy(); A, B = [], []
for t in range(1, T + 1):
    A.append(mu.std()); B.append(mm.std()); mu = mu + rng.normal(size=R) / 10; mm = (t * mm + mm + rng.normal(size=R) / 10) / (t + 1)
rep = lambda t: sqrt(t / n); acc = lambda t: sqrt(sum(1 / k ** 2 for k in range(1, t + 1)) / n)
for t in range(1, T + 1): assert abs(A[t - 1] / rep(t) - 1) < .02 and abs(B[t - 1] / acc(t) - 1) < .02 and acc(t) < sqrt(pi ** 2 / 6 / n)
assert abs(A[-1] - .705) < .001 and abs(B[-1] - .127) < .001
F = Fig("asd-finetune-data-6-loop", 440, 290, "Standard error of the fitted mean over 50 generations. With replacement it grows like the square root of the generation to 0.71. With accumulation it stays near 0.13.",
        "Standard error of the mean after repeated fitting to one's own samples, 100 per generation, σ = 1. Lines: formulas of the text. Dots: our own simulation, 20,000 repetitions, seed 3.")
a = F.ax((52, 24, 360, 212), (0, 53), (0, .8), equal=False)
a.axes("", "standard error", [1, 10, 20, 30, 40, 50], [.2, .4, .6]); a.text((26, 0), "generation", "s", "mute", 12.5, dy=18)
a.line([(t, rep(t)) for t in range(1, 51)], "c", 2.2); a.line([(t, acc(t)) for t in range(1, 51)], "a", 2.2)
for t in (1, 5, 10, 20, 30, 40, 50): a.dot((t, A[t - 1]), "c", 3.8); a.dot((t, B[t - 1]), "a", 3.8)
a.text((25, .52), "replace", "nw", "c", 13); a.text((35, .13), "accumulate", "n", "a", 13, dy=-4); F.save(S)
