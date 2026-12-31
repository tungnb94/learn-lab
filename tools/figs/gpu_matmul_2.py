"""Figures for the lesson gpu-matmul-2.   python tools/figs/gpu_matmul_2.py"""
from figlib import *
S = "gpu"
def rect(a, x, y, w, h, col, edge=True, lw=1.1): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col, edge, lw)

F = Fig("gpu-matmul-2-levels", 450, 232, "A block tile of 128 by 128 is cut into 16 by 16 threads, each with an 8 by 8 register tile", "Tiles in tiles, with the sizes of kernel 5. The same rule, edge against area, holds at both levels.")
a = F.ax((0, 0, 450, 232), (0, 450), (0, 232), equal=False); s = 128; y0 = 56
assert 16 * 8 == 128
rect(a, 28, y0, s, s, "mute")
for i in range(16):
    for j in range(16):
        if i == 9 and j == 12: rect(a, 28 + j * 8, y0 + i * 8, 8, 8, "b")
for i in range(1, 16): a.line([(28 + 8 * i, y0), (28 + 8 * i, y0 + s)], "mute", .5); a.line([(28, y0 + 8 * i), (28 + s, y0 + 8 * i)], "mute", .5)
x1 = 252
rect(a, x1, y0, s, s, "b")
for i in range(1, 8): a.line([(x1 + 16 * i, y0), (x1 + 16 * i, y0 + s)], "mute", .7); a.line([(x1, y0 + 16 * i), (x1 + s, y0 + 16 * i)], "mute", .7)
a.line([(28 + 104, y0 + 80), (x1, y0 + s)], "b", 1, True); a.line([(28 + 104, y0 + 72), (x1, y0)], "b", 1, True)
for i in range(8): rect(a, x1 - 24, y0 + 16 * i, 14, 16, "a"); rect(a, x1 + 16 * i, y0 + s + 8, 16, 14, "a")
a.text((92, 218), "block tile: 128 × 128 results", "c", "ink"); a.text((330, 218), "one thread: 8 × 8 results", "c", "ink")
a.text((92, 38), "16 × 16 threads", "c"); a.text((330, 38), "8 numbers of A, 8 of B per step", "c", "a")
a.text((92, 16), "256 loads, 16,384 products", "c", "ink"); a.text((330, 16), "16 loads, 64 products", "c", "ink"); F.save(S)

# (tile, measured ms on our RTX 3060)
U = 4096**3 / 32 / 28 / 1.92e9 * 1e3; assert abs(U - 40) < .1
data = [((1, 1), 131), ((2, 1), 88), ((4, 1), 59), ((8, 1), 54), ((16, 1), 49.5), ((2, 2), 54), ((4, 4), 27), ((8, 8), 24)]
rule = lambda m, n: U * (1 / n + 2 / m)
assert all(abs(t / rule(*k) - 1) < .115 for k, t in data[:-1]) and data[-1][1] > 1.5 * rule(8, 8)
F = Fig("gpu-matmul-2-strips", 450, 256, "Predicted and measured times for eight register tiles", "Bars: measured time, N = 4096. Red marks: rule (2). Dashed: the arithmetic alone, 10 ms.")
a = F.ax((44, 34, 396, 180), (0, 8), (0, 140), equal=False); a.axes("", "", (), (0, 50, 100), arrows=False)
for i, ((m, n), t) in enumerate(data):
    rect(a, i + .2, 0, .6, t, "a" if n == 1 else "g"); y = rule(m, n); a.line([(i + .1, y), (i + .9, y)], "c", 2.4); a.text((i + .5, 0), f"{m}×{n}", "s", "ink", dy=5)
a.line([(0, 10.3), (8, 10.3)], "ink", 1.2, True)
a.text((3.5, 92), "strips", "c", "a"); a.text((6.5, 78), "squares", "c", "g"); F.title(242, 18, "Time in ms"); F.save(S)

abl = [("everything", 20.3), ("no shared loads", 18.2), ("no global loads", 13.3), ("arithmetic only", 11.65)]
F = Fig("gpu-matmul-2-ablation", 450, 196, "Time of kernel 6 with parts switched off", "Kernel 6 with parts switched off, in ms. Dashed: the arithmetic roof. Most of the excess goes when the global loads go.")
a = F.ax((124, 14, 306, 160), (0, 24), (0, 4), equal=False)
for i, (n, t) in enumerate(abl):
    rect(a, 0, 3.2 - i, t, .6, ("ink", "a", "b", "g")[i] if i else "mute"); a.text((0, 3.5 - i), n, "w", "ink", dx=-6) ; a.text((t, 3.5 - i), f"{t:.1f}", "e", "ink", dx=6)
a.line([(10.26, 0), (10.26, 4)], "c", 1.6, True); F.save(S)
