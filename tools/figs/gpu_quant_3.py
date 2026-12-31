"""Figures for the lesson gpu-quant-3.   python tools/figs/gpu_quant_3.py
Measured numbers: our own runs on an RTX 3060 and an i5-14500, 2026-12-31 (tables in the lesson)."""
from figlib import *
from math import log2, log10
S = "gpu"
rows = [("NumPy", 19.0, "mute"), ("CPU, path by path", 3.5, "b"), ("64 lanes, Philox", .68, "b"), ("64 lanes, xoshiro", .375, "b"), ("GPU", .0265, "a")]
F = Fig("gpu-quant-3-baseline", 460, 230, "Times for the same simulation on five versions, from 19 seconds in NumPy to 0.027 seconds on the GPU, logarithmic axis", "Time for 2²⁰ paths of 2,520 days, logarithmic axis. The GPU is 700 or 14 times faster, depending on which bar it is compared with.")
a = F.ax((160, 10, 285, 185), (-2, 1.75), (-.6, 4.6), equal=False)
a.axes("", "", [(-2, "10 ms"), (-1, "0.1 s"), (0, "1 s"), (1, "10 s")], [], arrows=False)
for j, (nm, t, c) in enumerate(rows):
    y = 4 - j; x = log10(t); a.poly([(-2, y - .3), (x, y - .3), (x, y + .3), (-2, y + .3)], c)
    a.text((-2, y), nm, "w", "ink", dx=-6); a.text((x, y), f"{t:.0f} s" if t > 10 else f"{t:.2g} s" if t > .05 else "0.026 s", "e", "ink", dx=5)
assert 690 < rows[0][1] / rows[4][1] < 730 and 14 < rows[3][1] / rows[4][1] < 14.5; F.save(S)

k = [10, 12, 14, 16, 18, 20, 22]; t = [.26, .256, .60, 1.86, 6.73, 26.6, 105.8]
F = Fig("gpu-quant-3-paths", 440, 290, "Time of one launch against the number of paths, flat up to about ten thousand paths and proportional afterwards", "Time of one launch against its number of paths, both axes logarithmic. Dashed: the time of a small launch (1,024 paths), 0.26 ms, and 25 ns per path. Below about 10,000 paths the card is not full.")
a = F.ax((58, 14, 365, 230), (9.3, 22.7), (-1.1, 2.4), equal=False)
a.axes("", "", [(j, m) for j, m in ((10, "2¹⁰"), (12, "2¹²"), (14, "2¹⁴"), (16, "2¹⁶"), (18, "2¹⁸"), (20, "2²⁰"), (22, "2²²"))], [(-1, "0.1 ms"), (0, "1 ms"), (1, "10 ms"), (2, "100 ms")], arrows=False)
lin = lambda x: log10(2 ** x * 25.3e-6); a.line([(9.3, log10(.26)), (16.2, log10(.26))], "mute", 1.3, True); a.line([(11.6, lin(11.6)), (22.6, lin(22.6))], "mute", 1.3, True)
a.line([(x, log10(y)) for x, y in zip(k, t)], "a", 1.6)
for x, y in zip(k, t): a.dot((x, log10(y)), "a", 4)
assert abs(2 ** 13.33 * 25.3e-6 - .26) < .01
a.text((11, log10(.26)), "latency", "n", "ink", dy=-4); a.text((19, lin(19)), "work", "nw", "ink", dx=-4, dy=-4); a.text((16, -1.1), "paths in one launch", "s", "ink", dy=20); F.save(S)
