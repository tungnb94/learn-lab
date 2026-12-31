"""Figures for the lesson mt-spec-3.   python tools/figs/mt_spec_3.py"""
import numpy as np
from figlib import *
S = "mt"; Z = lambda x, y: list(zip(map(float, x), map(float, y))); l = np.log10
P = np.geomspace(400, 5, 150); w = 2 * np.pi / P; z = np.exp(-1j * w); E = .1 / (1 - .9 * z); M = np.exp(-1j * w[:, None] * np.arange(19)).mean(1); D = 2 * E - E * E
assert abs(np.abs(D).max() - 1.135) < .002

# ---------- gain and phase delay against period
F = Fig("mt-spec-3-response", 640, 280, "Gain and phase delay of an exponential average, a simple average and a double exponential average against the period of the cycle", "First panel: gain. Second panel: phase delay in days. EWMA with a = 0.1, SMA of 19 days (same mean lag of 9 days) and DEMA with a = 0.1, against the period of the cycle on a logarithmic axis. The SMA delay is drawn down to its first zero at 19 days.", panels=(0, 320))
F.title(170, 16, "gain"); F.title(490, 16, "phase delay, days")
X = lambda p: -l(p); T = [(X(p), str(p)) for p in (252, 63, 19, 5)]
a = F.ax((34, 26, 276, 206), (X(420), X(4.6)), (0, 1.22), equal=False); a.axes("", "", T, [.5, 1]); a.line([(X(400), 1), (X(5), 1)], "mute", 1)
a.line(Z(X(P), np.abs(M)), "b", 2, True); a.line(Z(X(P), np.abs(E)), "a", 2); a.line(Z(X(P), np.abs(D)), "c", 1.5); a.text((X(24), .8), "DEMA", "e", "c"); a.text((X(45), .5), "EWMA", "w", "a", dx=-2, dy=8); a.text((X(25), .1), "SMA", "w", "b"); a.text((X(40), 0), "period of the cycle, days", "s", dy=16)
b = F.ax((348, 26, 280, 206), (X(420), X(4.6)), (0, 10.4), equal=False); b.axes("", "", T, [3, 6, 9]); ph = lambda A: -np.unwrap(np.angle(A)) / w
b.line([(X(400), 9), (X(19.2), 9)], "b", 2, True); b.line(Z(X(P), ph(E)), "a", 2); b.line(Z(X(P), ph(D)), "c", 1.5); b.text((X(24), 9), "SMA", "n", "b", dy=1); b.text((X(38), 6), "EWMA", "ne", "a"); b.text((X(170), 1.55), "DEMA", "w", "c", dy=-8); b.text((X(40), 0), "period of the cycle, days", "s", dy=16)
F.save(S)

# ---------- noise against lag
def best(tau): L = round(3 * tau + 1); k = np.arange(L); q = (L - k) / (L * (L + 1) / 2); assert abs((k * q).sum() - tau) < 1e-9; return (q ** 2).sum()
tau = np.arange(3, 61) / 3; m = np.array([best(t) for t in tau]); assert np.allclose(m, 2 * (2 * tau + 1) / ((3 * tau + 1) * (3 * tau + 2))) and (m * (2 * tau + 1) > 8 / 9).all()
k = np.arange(3000); d = lambda a: ((2 * a * (1 - a) ** k - a * a * (k + 1) * (1 - a) ** k) ** 2).sum(); assert abs(d(.1) - .1261) < 1e-3
F = Fig("mt-spec-3-tradeoff", 460, 276, "Share of noise variance passed against mean lag: the curve of the EWMA and SMA lies just above the lower limit for positive weights, and the region below is shaded", "Share of white-noise variance passed against mean lag. Curve: EWMA and SMA. Edge of the shaded region: the best filter with non-negative weights; nothing positive lies inside. The circle is the EWMA with a = 0.1, the dot at lag zero is the DEMA with a = 0.1, which has negative weights.")
a = F.ax((44, 14, 402, 212), (0, 20.6), (0, .34), equal=False); a.axes("", "", [5, 10, 15, 20], [.1, .2, .3]); a.text((10, 0), "mean lag, days", "s", dy=16)
a.clip(); a.poly([(1, 0)] + Z(tau, m) + [(20, 0)], "g", edge=False); a.line(Z(tau, m), "g", 1.4); a.line(Z(tau, 1 / (2 * tau + 1)), "a", 2); a.clip(False)
a.dot((9, 1 / 19), "a", 4, open=True); a.dot((0, d(.1)), "c", 4); a.text((.5, .088), "DEMA", "e", "c"); a.text((4.4, .125), "EWMA, SMA", "e", "a"); F.save(S)

# ---------- the false Sharpe ratio
F = Fig("mt-spec-3-false", 460, 246, "Annual Sharpe ratio of trading a centred average of pure noise, falling from about 8 to about 1.4 as the half-window grows from 1 to 63 days, while the causal average has zero", "Annual Sharpe ratio on pure noise when the position is an average of returns, against the half-window m. Curve: √(252/(N+1)) with N = 2m+1. Dots: simulated, centred average. Circles: simulated, causal average of the same length.")
a = F.ax((36, 14, 410, 184), (l(.8), l(80)), (-.7, 8.6), equal=False); a.axes("", "", [(l(v), str(v)) for v in (1, 2, 5, 10, 21, 63)], [0, 2, 4, 6, 8]); a.text((l(8), -.7), "half-window m, days", "s", dy=16); a.line([(l(.8), 0), (l(75), 0)], "mute", 1); q = np.geomspace(1, 70, 60); a.line(Z(l(q), np.sqrt(252 / (2 * q + 2))), "c", 2)
for v, s, c in ((1, 7.93, -.03), (2, 6.47, -.02), (5, 4.57, 0), (10, 3.39, 0), (21, 2.41, -.01), (63, 1.41, 0)): a.dot((l(v), s), "c", 3.8); a.dot((l(v), c), "a", 3.8, open=True); assert abs(s - np.sqrt(252 / (2 * v + 2))) < .03
a.text((l(6), 4.9), "centred", "e", "c"); a.text((l(6.5), .35), "causal", "n", "a", dy=4); F.save(S)
