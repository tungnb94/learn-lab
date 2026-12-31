"""Figures for the lesson mt-spec-5.   python tools/figs/mt_spec_5.py"""
import numpy as np
from figlib import *
S = "mt"; Z = lambda x, y: list(zip(map(float, x), map(float, y)))
q = 1 / 21**2; K = (np.sqrt(q * q + 4 * q) - q) / 2; b = 1 - K

# ---------- weights of the filter and of the smoother, checked against an exact finite Gaussian projection
N = 401; t = np.arange(N) + 1.; C = q * np.minimum.outer(t, t) + 1e6; M = np.linalg.solve(C + np.eye(N), C)
k = np.arange(-60, 101); two = K / (2 - K) * b ** np.abs(k); one = np.where(k >= 0, K * b ** np.maximum(k, 0), 0)
assert np.allclose(M[200 - k, 200], two, atol=2e-5) and np.allclose(M[400 - k[k >= 0], 400], one[k >= 0], atol=2e-5)
F = Fig("mt-spec-5-weights", 460, 260, "Weights on past and future observations: the filter has a one-sided exponential, the smoother a two-sided exponential of half the height", "Steady-state weights for a signal-to-noise ratio q = 1/21². Solid: the filter uses today and the past. Dashed: the smoother puts 49% of its weight on days that have not happened yet.")
a = F.ax((46, 14, 398, 206), (-100, 60), (0, .052), equal=False); a.poly([(0, 0)] + [(float(-j), float(v)) for j, v in zip(k, two) if j <= 0][::-1] + [(60, 0)], "b", False)
a.axes("", "weight", [(-100, "−100"), (-50, "−50"), 0, 50], [.01, .02, .03, .04, .05]); P = Z(-k[k >= 0], one[k >= 0]); a.line(P[::-1] + [(0, 0)], "a", 2.2); a.line(Z(-k, two), "b", 2, True); a.line([(0, 0), (0, .052)], "mute", 1)
a.text((-27, .034), "filter", "w", "a"); a.text((14, .0185), "smoother", "e", "b"); a.text((36, .0095), "future", "c", "mute"); a.text((60, .049), "days from today", "w", "mute", dx=8); F.save(S)

# ---------- concentrated likelihood of the memory m = 1/sqrt(q), one simulated path (numpy default_rng(3)), three sample sizes
rng = np.random.default_rng(3); y = (rng.standard_normal((1, 2500)) * np.sqrt(q)).cumsum(1)[0] + rng.standard_normal((1, 2500))[0]
def loglik(y, qq):
    a, p, s2, ld = y[0], 1 + qq, 0., 0.
    for x in y[1:]:
        f = 1 + p; v = x - a; s2 += v * v / f; ld += np.log(f); g = p / f; a += g * v; p = p * (1 - g) + qq
    return -.5 * (len(y) - 1) * np.log(s2 / (len(y) - 1)) - .5 * ld
g = np.geomspace(4, 1000, 49); l10 = np.log10; F = Fig("mt-spec-5-profile", 460, 270, "Log-likelihood of the memory for 250, 1000 and 2500 observations: nearly flat to the right for 250, a sharp peak near 21 for 2500", "Log-likelihood minus its maximum against the memory m = 1/√q, logarithmic axis; our own simulated path with true m = 21. Values above the dashed line are inside a 95% likelihood set. With 250 days, m = 1000 is still inside.")
a = F.ax((44, 14, 400, 218), (l10(4), 3.02), (-8, .4), equal=False); sets = {}
a.axes("m", "", [(l10(v), str(v)) for v in (5, 10, 21, 50, 100, 250, 1000)], [0, -2, -4, -6, -8]); a.clip()
for n, col, d in ((250, "g", False), (1000, "b", False), (2500, "a", False)):
    L = np.array([loglik(y[:n], m**-2.) for m in g]); L -= max(L.max(), loglik(y[:n], 0.)); sets[n] = g[L > -1.92]; a.line(Z(l10(g), np.maximum(L, -12)), col, 2.1)
a.line([(l10(4), -1.92), (3, -1.92)], "ink", 1.2, True); a.clip(False)
assert sets[250].max() > 990 and 15 < sets[1000].min() < 17 and 30 < sets[1000].max() < 33 and sets[2500].max() < 26; print({n: (s.min().round(1), s.max().round(1)) for n, s in sets.items()})
a.text((l10(330), -1.25), "250 days", "c", "g"); a.text((l10(52), -5.3), "1,000 days", "e", "b"); a.text((l10(21.2), -6.9), "2,500", "c", "a"); F.save(S)
