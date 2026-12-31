"""Figures for the lesson gpu-cuda-4.   python tools/figs/gpu_cuda_4.py"""
from figlib import *
S = "gpu"
def rect(a, x, y, w, h, col, edge=True): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col, edge, 1.1)

F = Fig("gpu-cuda-4-lost", 440, 235, "Two threads read 7, both write 8, one count is lost; with an atomic the second waits and writes 9", "Time runs to the right. First row: two overlapping updates of a bin that holds 7. Second row: the same updates as atomics.", (0,))
a = F.ax((0, 0, 440, 235), (0, 440), (0, 235), equal=False)
def step(x, y, w, t, col): rect(a, x, y, w, 24, col); a.text((x + w / 2, y + 12), t, "c", "ink", size=11.5)
h = 7; r1 = h; r2 = h; h = r1 + 1; h = r2 + 1; assert h == 8
a.text((12, 220), "h[k] = h[k] + 1", "e", "ink", dx=-8)
for y, x0, n in ((180, 80, "thread A"), (150, 125, "thread B")):
    a.text((8, y + 12), n, "e", dx=-4); step(x0, y, 62, "read 7", "a"); step(x0 + 62, y, 62, "7 + 1", "a"); step(x0 + 124, y, 66, "write 8", "c")
a.text((338, 178), "bin holds 8", "e", "c", dx=-4)
h = 7; h += 1; h += 1; assert h == 9
a.text((12, 110), "atomicAdd(&h[k], 1)", "e", "ink", dx=-8)
a.text((8, 82), "thread A", "e", dx=-4); step(80, 70, 116, "7 becomes 8", "g"); a.text((8, 52), "thread B", "e", dx=-4); step(196, 40, 130, "8 becomes 9", "g"); a.line([(125, 52), (194, 52)], "mute", 1.4, True); a.text((160, 34), "waits", "c")
a.text((338, 68), "bin holds 9", "e", "g", dx=-4); F.save(S)

import random
random.seed(4); blocks = [[random.randrange(5) for _ in range(12)] for _ in range(3)]; H = [[b.count(k) for k in range(5)] for b in blocks]; tot = [sum(h[k] for h in H) for k in range(5)]; assert sum(tot) == 36
F = Fig("gpu-cuda-4-twolevel", 440, 290, "Three blocks count their own piece in shared memory and add their counts to one global histogram", "A small example: 36 observations, 3 blocks, 5 bins. Each block counts its 12 observations; the global bins are the column sums.")
a = F.ax((0, 0, 440, 290), (0, 440), (0, 290), equal=False)
a.text((220, 277), "input, cut into pieces of 12", "c", "ink"); w = 10.6
for i, b in enumerate(blocks):
    x0 = 14 + i * 142
    for j, v in enumerate(b): rect(a, x0 + j * w, 240, w, 22, "a"); a.text((x0 + (j + .5) * w, 251), str(v), "c", "ink", size=11.5)
    a.arrow((x0 + 64, 238), (x0 + 64, 192), "ink", 1.3); a.text((x0 + 64, 176), f"block {i}, shared", "c", dy=-2)
    for k in range(5): rect(a, x0 + 9 + k * 22, 138, 22, 24, "g"); a.text((x0 + 20 + k * 22, 150), str(H[i][k]), "c", "ink")
    a.arrow((x0 + 64, 136), (165 + i * 55, 78), "ink", 1.3)
a.text((52, 215), "atomic, on the SM", "e", "mute", dx=30)
a.text((330, 100), "one atomic per bin", "e", "mute", dx=-14)
for k in range(5): rect(a, 145 + k * 30, 48, 30, 28, "b"); a.text((160 + k * 30, 62), str(tot[k]), "c", "ink"); a.text((160 + k * 30, 34), str(k), "c")
a.text((220, 14), "global histogram, bins 0 to 4", "c", "ink"); F.save(S)
