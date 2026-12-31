"""Figures for the lesson gpu-patterns-3.   python tools/figs/gpu_patterns_3.py
Measured numbers: our own runs on an RTX 3060, 2026-12-31."""
from figlib import *
from math import log10
S = "gpu"

# windows from two scans, w = 4
w, T = 4, 12; X0, C = 34, 34
F = Fig("gpu-patterns-3-blocks", 450, 200, "Twelve dates in blocks of four; a window of four dates is the end of one block and the beginning of the next", "Window of w = 4 dates ending at t = 6. It starts at s = 3, the last date of block 0, and consists of the end of block 0 (green, h) and the beginning of block 1 (blue, g).")
a = F.ax((0, 0, 450, 200), (0, 450), (0, 200), equal=False); t, s = 6, 3; assert s == t - w + 1
for j in range(T):
    x = X0 + j * C; col = "g" if s <= j < 4 else "a" if 4 <= j <= t else "mute"
    a.poly([(x, 100), (x + C - 3, 100), (x + C - 3, 130), (x, 130)], col, True, 1); a.math((x + C / 2 - 1.5, 115), str(j), "c")
for b in range(3):
    x = X0 + b * w * C; a.line([(x, 146), (x + w * C - 3, 146)], "mute", 1.4); a.text((x + w * C / 2, 160), f"block {b}", "c", "ink")
for b in (1, 2): a.line([(X0 + b * w * C - 1.5, 88), (X0 + b * w * C - 1.5, 172)], "mute", 1.2, True)
a.arrow((X0 + 4 * C - 6, 84), (X0 + 3 * C, 84), "g", 2); a.arrow((X0 + 4 * C + 2, 84), (X0 + 7 * C - 4, 84), "a", 2)
a.math((X0 + 3.5 * C - 2, 66), "h_{3}", "c", "g"); a.math((X0 + 5.5 * C, 66), "g_{6}", "c", "a")
a.math((X0 + 5 * C, 28), "x_{3} + x_{4} + x_{5} + x_{6} = h_{3} + g_{6}", "c"); F.save(S)

# error against history, volumes
t = [300, 1000, 2520, 10000, 100000]; D = {"direct": [7.5e-8, 7.5e-8, 7.5e-8, 7.6e-8, 7.5e-8], "running": [8.3e-7, 1.8e-6, 3.0e-6, 6.0e-6, 1.9e-5], "prefix": [1.7e-6, 7.2e-6, 1.6e-5, 5.9e-5, 9.3e-4]}; R = ([300, 2520, 100000], [6.6e-7, 6.8e-7, 5.9e-7])
F = Fig("gpu-patterns-3-error", 440, 310, "Relative error of a rolling mean of volumes against the length of the history for four methods", "Rolling mean of 20 volumes in float32: root mean square error, relative to the window mean, against the date t. Both axes logarithmic. Dashed: 0.4 ut/√w.")
a = F.ax((58, 14, 365, 250), (2.35, 5.15), (-7.6, -2.6), equal=False); a.axes("", "", [(log10(v), f"{v:,}") for v in (300, 2520, 10000, 100000)], [(-7, "10⁻⁷"), (-6, "10⁻⁶"), (-5, "10⁻⁵"), (-4, "10⁻⁴"), (-3, "10⁻³")], arrows=False)
f = lambda v: .4 * 2 ** -24 * v / 20 ** .5; assert abs(f(2520) - 1.34e-5) < 1e-7; a.line([(log10(v), log10(f(v))) for v in (300, 100000)], "mute", 1.3, True)
for k, c in (("direct", "g"), ("running", "a"), ("prefix", "b")):
    P = [(log10(v), log10(e)) for v, e in zip(t, D[k])]; a.line(P, c, 1.6); [a.dot(p, c, 3.6) for p in P]
P = [(log10(v), log10(e)) for v, e in zip(*R)]; a.line(P, "c", 1.6); [a.dot(p, "c", 3.6) for p in P]
a.text((3.95, -4.1), "prefix, difference", "w", "b", dx=-6); a.text((4.45, -5.15), "running", "n", "a", dx=0, dy=-6); a.text((4.45, -6.2), "restart, L = 252", "n", "c", dy=-2); a.text((4.45, -7.12), "direct", "n", "g", dy=-3); a.text((3.75, -7.6), "date t", "s", "ink", dy=20); F.save(S)
