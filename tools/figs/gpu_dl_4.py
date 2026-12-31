"""Figures of the lesson gpu-dl-4 (FlashAttention).   python tools/figs/gpu_dl_4.py"""
from figlib import *
import math
S = "gpu"
def rect(a, x, y, w, h, col): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col)
F = Fig("gpu-dl-4-tiles", 460, 306, "The score matrix cut into six by six tiles. One row of tiles belongs to one tile of queries. Tiles already processed are shaded, the current one is dark, and below it lie the matching tiles of keys and values.",
        "One tile of queries stays on the chip and meets the tiles of keys and values one after another. Only the state (m, l, o) survives a step; the scores are never written to graphics memory.")
a = F.ax((6, 6, 448, 294), (0, 448), (0, 294)); x0, y0, c = 74, 78, 32; n = 6; r = 3; t = 3
for i in range(n):
    for j in range(n):
        x, y = x0 + j * c, y0 + (n - 1 - i) * c
        if i == r and j < t: rect(a, x, y, c, c, "mute")
        elif i == r and j == t: rect(a, x, y, c, c, "a")
        else: a.line([(x, y), (x + c, y), (x + c, y + c), (x, y + c), (x, y)], "mute", .8)
yq = y0 + (n - 1 - r) * c
a.line([(34, y0), (58, y0), (58, y0 + n * c), (34, y0 + n * c), (34, y0)], "mute", 1); rect(a, 34, yq, 24, c, "b")
for y, nm in ((36, "K"), (4, "V")):
    a.line([(x0, y), (x0 + n * c, y), (x0 + n * c, y + 24), (x0, y + 24), (x0, y)], "mute", 1); rect(a, x0 + t * c, y, c, 24, "c"); a.math((x0 - 8, y + 12), nm, "w", "ink", 14)
a.math((46, y0 + n * c + 4), "Q", "n", "ink", 14); a.text((x0 + n * c / 2, y0 + n * c + 4), "scores, never stored as a whole", "n", "ink", 12)
a.arrow((x0 + n * c + 4, yq + c / 2), (x0 + n * c + 34, yq + c / 2), "ink", 1.8)
rect(a, 304, yq - 34, 134, 100, "g"); 
for k, s in enumerate(("state per query:", "m  largest score so far", "l  sum of exponentials", "o  weighted sum of v")): a.text((310, yq + 52 - 23 * k), s, "e", "ink", 11.5)
F.save(S)

N = [512, 1024, 2048, 4096, 8192, 16384]                              # our run (first of three)
ma, ef, cu = [.45, 1.37, 4.85, 18.98, 75.49], [.06, .16, .53, 1.75, 6.85, 26.95], [.07, .20, .52, 1.56, 6.12, 23.13]; mm = [21.5, 79, 302, 1180, 4664]
assert all(3.4 < q / p < 4.1 for p, q in zip(mm, mm[1:])) and 3.8 < ma[4] / ma[3] < 4.1 and 3.8 < ef[4] / ef[3] < 4.1
F = Fig("gpu-dl-4-length", 740, 286, "Two log-log plots against the length N. Left, time: three parallel lines of slope two, the math backend about eleven times higher. Right, extra memory: a rising line for the math backend and zero for the others.",
        "Our own run, FP16, 8 heads of size 64. All backends take quadratic time. Only the math backend takes quadratic memory; the extra memory of the fused ones in inference was 0.0 MB.", panels=(0, 370))
lg = math.log10; X = [math.log2(v) for v in N]
a = F.ax((48, 30, 310, 216), (8.8, 14.3), (-1.5, 2.2), equal=False); F.title(200, 18, "time, ms")
a.axes("", "", [(x, f"{v:,}") for x, v in list(zip(X, N))[::1] if v in (512, 2048, 8192)], [(-1, "0.1"), (0, "1"), (1, "10"), (2, "100")], arrows=False)
for ys, col in ((ma, "b"), (ef, "a"), (cu, "c")):
    p = [(x, lg(y)) for x, y in zip(X, ys)]; a.line(p, col, 2); [a.dot(q, col) for q in p]
a.text((11.4, 1.25), "math", "w", "b", 12.5); a.text((12.6, .42), "memory-efficient,", "e", "a", 12); a.text((12.6, .12), "cuDNN just below", "e", "c", 12); a.text((11.5, -1.5), "length N", "s", "mute", 12, dy=17)
b = F.ax((418, 30, 310, 216), (8.8, 14.3), (.9, 4.2), equal=False); F.title(572, 18, "extra memory, MB")
b.axes("", "", [(x, f"{v:,}") for x, v in zip(X, N) if v in (512, 2048, 8192)], [(1, "10"), (2, "100"), (3, "1,000"), (4, "10,000")], arrows=False)
p = [(x, lg(y)) for x, y in zip(X, mm)]; b.line(p, "b", 2); [b.dot(q, "b") for q in p]
b.text((11.4, 3.1), "math", "w", "b", 12.5); b.text((11.4, 1.3), "fused backends: 0.0", "e", "a", 12); b.text((11.5, .9), "length N", "s", "mute", 12, dy=17)
F.save(S)
