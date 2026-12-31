"""Figures for the lesson gpu-matmul-1.   python tools/figs/gpu_matmul_1.py"""
from math import gcd
from figlib import *
S = "gpu"
def rect(a, x, y, w, h, col, edge=True): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col, edge, 1.1)

# cycles per warp multiply-add of kernel 1, measured (ours, RTX 3060) and from formula (2)
rows = [(4096, 33.3), (4097, 10.1), (4100, 11.1), (4104, 11.5), (4112, 18.2), (4128, 33.8)]
rule = lambda N: max(2, 32 / 4, gcd(N, 32)) + 2
assert [rule(N) for N, _ in rows] == [34, 10, 10, 10, 18, 34]
F = Fig("gpu-matmul-1-bank", 440, 250, "Cost of kernel 1 for six matrix sizes: high at 4096 and 4128, low between", "Kernel 1 at six sizes. Bars: measured on our card. Marks: formula (2) plus 2 cycles for the load of B.")
a = F.ax((44, 34, 384, 176), (0, 6), (0, 40), equal=False)
a.axes("", "", (), (0, 10, 20, 30, 40), arrows=False)
for i, (N, m) in enumerate(rows):
    rect(a, i + .22, 0, .56, m, "a"); a.line([(i + .12, rule(N)), (i + .88, rule(N))], "c", 2.4)
    a.text((i + .5, 0), str(N), "s", "ink", dy=5)
F.title(236, 18, "Cycles per warp multiply-add"); F.save(S)

F = Fig("gpu-matmul-1-tile", 450, 215, "A tile of C needs a band of rows of A and a band of columns of B, taken in pieces", "One block computes the green tile of C. It needs the band of A and the band of B, and takes them K steps at a time.")
a = F.ax((0, 0, 450, 215), (0, 450), (0, 215), equal=False); s = 116; y0 = 50
for x, n in ((16, "C"), (172, "A"), (320, "B")): rect(a, x, y0, s, s, "mute"); a.math((x + s / 2, y0 + s + 14), n, "c")
a.text((152, y0 + s / 2), "=", "c", "ink"); a.text((304, y0 + s / 2), "×", "c", "ink")
T = 26; r = 52; c = 64; K = 20; k0 = 40
rect(a, 16 + c, y0 + r, T, T, "g"); rect(a, 172, y0 + r, s, T, "a"); rect(a, 172 + k0, y0 + r, K, T, "b")
rect(a, 320 + c, y0, T, s, "a"); rect(a, 320 + c, y0 + s - k0 - K, T, K, "b")
a.text((74, 34), "T × T results", "c", "g"); a.text((230, 34), "T rows, K at a time", "c", "b"); a.text((378, 34), "T columns, K at a time", "c", "b")
a.text((225, 12), "per step k: 2T numbers loaded, T² multiply-adds done", "c", "ink"); F.save(S)

# a set of products (i, j, k) and its three shadows
P = {(i, j, k) for i in range(3) for j in range(3) for k in range(3) if i + j + k <= 3}
S1, S2, S3 = {(i, k) for i, j, k in P}, {(k, j) for i, j, k in P}, {(i, j) for i, j, k in P}
assert len(P) ** 2 <= len(S1) * len(S2) * len(S3)
F = Fig("gpu-matmul-1-cube", 440, 200, "The three shadows of a set of products on the faces A, B and C", f"A set of {len(P)} products, given by its shadows: {len(S1)} elements of A, {len(S2)} of B, {len(S3)} of C. Loomis and Whitney allow at most {int((len(S1)*len(S2)*len(S3))**.5)} products.")
a = F.ax((0, 0, 440, 200), (0, 440), (0, 200), equal=False); w = 32
for x0, sh, n, u, v in ((30, S1, "A", "k", "i"), (172, S2, "B", "j", "k"), (314, S3, "C", "j", "i")):
    for p in range(3):
        for q in range(3): rect(a, x0 + q * w, 136 - (p + 1) * w, w, w, "mute")
    for p, q in sh: rect(a, x0 + q * w, 136 - (p + 1) * w, w, w, "a" if n != "C" else "g")
    a.text((x0 + 48, 176), f"{len(sh)} elements of {n}", "c", "ink"); a.math((x0 + 48, 24), u, "c"); a.math((x0 - 12, 88), v, "c")
a.arrow((30, 154), (126, 154), "mute", 1.2) if 0 else None
F.save(S)
