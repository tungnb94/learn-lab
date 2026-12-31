"""Figures for the lesson gpu-patterns-2.   python tools/figs/gpu_patterns_2.py
Measured numbers: our own runs on an RTX 3060, 2026-12-31."""
from figlib import *
import math
S = "gpu"; x = [3, 1, 7, 0, 4, 1, 6, 3]; W = 46; H = 26
def cell(a, i, y, v, col, x0=62):
    a.poly([(x0 + i * W, y), (x0 + (i + 1) * W - 4, y), (x0 + (i + 1) * W - 4, y + H), (x0 + i * W, y + H)], col, True, 1); a.math((x0 + i * W + W / 2 - 2, y + H / 2), str(v), "c")

# Hillis-Steele
F = Fig("gpu-patterns-2-hs", 450, 290, "Three rounds of the Hillis-Steele scan on eight numbers with distances 1, 2 and 4", "Hillis-Steele. Each arrow adds the value from d places to the left. Green: finished, because the sum already reaches back to the first element.")
a = F.ax((0, 0, 450, 290), (0, 450), (0, 290), equal=False); y = [246, 168, 90, 12]; v = x[:]; cx = lambda i: 62 + i * W + W / 2 - 2
for r in range(4):
    d = 2 ** (r - 1) if r else 0
    a.text((6, y[r] + H / 2), "x" if r == 0 else f"d = {d}", "e", "ink", dx=-4)
    if r:
        for i in range(d, 8): a.arrow((cx(i - d) + 3, y[r - 1] - 2), (cx(i) - 3, y[r] + H + 2), "a", 1.1)
        v = [v[i] + v[i - d] if i >= d else v[i] for i in range(8)]
    for i in range(8): cell(a, i, y[r], v[i], "g" if i < 2 ** r else "mute")
assert v == [3, 4, 11, 11, 15, 16, 22, 25]; F.save(S)

# Blelloch
F = Fig("gpu-patterns-2-blelloch", 450, 400, "Up-sweep and down-sweep of the Blelloch scan on eight numbers, the array after every round", "Blelloch. Blue cells change in the round. Up: the cell receives the sum of its subtree. Down: the left cell receives its parent’s value, the right cell that value plus the sum of the left subtree.")
a = F.ax((0, 0, 450, 400), (0, 450), (0, 400), equal=False); v = x[:]; rows = [("x", v[:], set())]; n = 8; d = 1
while d < n:
    ch = set()
    for k in range(0, n, 2 * d): v[k + 2 * d - 1] += v[k + d - 1]; ch.add(k + 2 * d - 1)
    rows.append((f"up {d}", v[:], ch)); d *= 2
v[7] = 0; rows.append(("clear", v[:], {7}))
while d > 1:
    d //= 2; ch = set()
    for k in range(0, n, 2 * d): t = v[k + d - 1]; v[k + d - 1] = v[k + 2 * d - 1]; v[k + 2 * d - 1] += t; ch |= {k + d - 1, k + 2 * d - 1}
    rows.append((f"down {d}", v[:], ch))
assert v == [0, 3, 4, 11, 11, 15, 16, 22] and rows[3][1] == [3, 4, 7, 11, 4, 5, 6, 25] and rows[5][1] == [3, 4, 7, 0, 4, 5, 6, 11] and rows[6][1] == [3, 0, 7, 4, 4, 11, 6, 16]
for r, (lab, val, ch) in enumerate(rows):
    yy = 366 - 50 * r; a.text((6, yy + H / 2), lab, "e", "ink", dx=-4)
    for i in range(8): cell(a, i, yy, val[i], "a" if i in ch else "mute")
F.save(S)

# measured passes
T = [1.64, 1.66, 1.69, 1.64, 1.66, 1.64, 1.66, 1.65, 1.66, 1.65, 1.65, 1.64, 1.64, 1.64, 1.63, 1.63, 1.62, 2.0, 2.42, 2.42, 2.39, 2.4, 2.36, 2.32, 2.23, 2.03]
p = 4 * 2 ** 26 / 334e6; assert abs(2 * p - 1.61) < .01 and len(T) == 26
F = Fig("gpu-patterns-2-passes", 440, 290, "Time of each Hillis-Steele round on the whole array against the distance d", "One round of Hillis-Steele on 2²⁶ floats against the distance d (logarithmic). Dots: measured. Dashed: two and three values moved per element at 334 GB/s.")
a = F.ax((46, 14, 375, 232), (-1, 26), (0, 2.8), equal=False); a.axes("", "", [(0, "1"), (5, "2⁵"), (10, "2¹⁰"), (15, "2¹⁵"), (20, "2²⁰"), (25, "2²⁵")], (0, 1, 2), arrows=False)
a.line([(-1, 2 * p), (26, 2 * p)], "mute", 1.2, True); a.line([(-1, 3 * p), (26, 3 * p)], "mute", 1.2, True)
for q, t in enumerate(T): a.dot((q, t), "a", 3.6)
a.text((0, 2 * p), "2 values", "s", dx=18, dy=4); a.text((0, 3 * p), "3 values", "s", dx=18, dy=4)
c = math.log2(2359296 / 8); a.line([(c, 0), (c, 1.95)], "b", 1.4); a.text((c, .5), "8d bytes = L2", "w", "b", dx=-4)
a.text((-1, 2.72), "ms", "e", "ink", dx=2); a.text((12.5, 0), "distance d", "s", "ink", dy=20); F.save(S)
