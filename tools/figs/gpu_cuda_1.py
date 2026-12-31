"""Figures for the lesson gpu-cuda-1.   python tools/figs/gpu_cuda_1.py
Measured numbers: our own runs on an RTX 3060, 2026-12-30/31 (tables in the lesson)."""
from figlib import *
from math import log2, log10
S = "gpu"
def rect(a, x, y, w, h, col, edge=True): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col, edge, 1.1)

# n = 1000, B = 256
n, B = 1000, 256; G = (n + B - 1) // B; assert G == 4 and 700 // B == 2 and 700 % B == 188 and 188 // 32 == 5 and 188 % 32 == 28
F = Fig("gpu-cuda-1-index", 460, 270, "Four blocks of 256 threads cover 1000 elements; block 2 is cut into eight warps and warp 5 into 32 lanes; element 700 is lane 28", "Element 700 belongs to block 2, thread 188, that is warp 5, lane 28. The amber part of block 3 is the 24 threads beyond element 999.")
a = F.ax((0, 0, 460, 270), (0, 460), (0, 270), equal=False)
X0, W = 20, 420; bx = lambda i: X0 + W * i / (G * B)
a.text((X0, 250), "Grid: 4 blocks of 256 threads", "e", "ink", dx=-8)
for b in range(G): rect(a, bx(b * B), 205, W / 4, 30, "a"); a.math((bx(b * B + 128), 220), f"block {b}", "c")
rect(a, bx(n), 205, bx(1024) - bx(n), 30, "b")
wx = lambda w: X0 + W * w / 8
a.line([(bx(512), 205), (X0, 150)], "mute", 1, True); a.line([(bx(768), 205), (X0 + W, 150)], "mute", 1, True)
a.text((X0 + W / 2, 172), "Block 2: 8 warps of 32 threads", "c", "ink")
for w in range(8): rect(a, wx(w), 120, W / 8, 30, "g" if w == 5 else "a"); a.math((wx(w + .5), 135), str(w), "c")
lx = lambda l: X0 + W * l / 32
a.line([(wx(5), 120), (X0, 65)], "mute", 1, True); a.line([(wx(6), 120), (X0 + W, 65)], "mute", 1, True)
a.text((282, 97), "Warp 5: threads 160 to 191", "c", "ink")
for l in range(32): rect(a, lx(l), 35, W / 32, 30, "c" if l == 28 else "g")
a.text((lx(0) + 6, 20), "0", "c"); a.text((lx(31) + 6, 20), "31", "c"); a.text((lx(28) - 4, 20), "lane 28 = element 700", "w", "ink"); a.arrow((lx(28) - 8, 20), (lx(28) + 6, 34), "ink", 1.2); F.save(S)

# tickets: our run, 1024 blocks, every fourth shown
T = [int(v) for v in open(__file__.replace("gpu_cuda_1.py", "gpu_cuda_1_tickets.txt")).read().split()]; assert sorted(T) == list(range(1024)); d = max(abs(t - b) for b, t in enumerate(T)); assert d <= 51
F = Fig("gpu-cuda-1-tickets", 440, 300, "Ticket number against block number for the first 160 blocks: a scattered band around the diagonal", "Our own run: ticket drawn by each of the first 160 of 1024 blocks. On the dashed line a block would draw its own number.")
a = F.ax((48, 14, 375, 245), (0, 165), (0, 220), equal=False); a.axes("", "", (0, 50, 100, 150), (0, 50, 100, 150, 200), arrows=False); a.line([(0, 0), (165, 165)], "mute", 1.2, True)
for b in range(160): a.dot((b, T[b]), "a", 2.1)
a.text((82, 0), "block number", "s", "ink", dy=20); a.text((0, 212), "ticket", "e", "ink", dx=4); F.save(S)

# block size
Bs = [1, 2, 4, 8, 16, 32, 64, 128, 256]; M = [10.3, 20.3, 38.5, 62.2, 121.1, 250.2, 329.8, 330.7, 331.1]
res = lambda b: min(16, 48 // -(-b // 32)) * b; pred = lambda b, L=.5: min(334, 28 * res(b) * 12 / L / 1000)
assert [res(b) for b in Bs] == [16, 32, 64, 128, 256, 512, 1024, 1536, 1536]; assert all(.65 < m / pred(b) < 1.01 for b, m in zip(Bs, M))
F = Fig("gpu-cuda-1-blocksize", 440, 290, "Throughput of axpy against threads per block on logarithmic axes, predicted and measured", "Throughput against block size, both axes logarithmic. Line: formula (2) with L = 0.5 µs and a roof of 334 GB/s. Dots: measured.")
a = F.ax((52, 14, 370, 232), (-.3, 8.4), (.85, 2.75), equal=False); a.axes("", "", [(log2(b), str(b)) for b in Bs], [(log10(v), str(v)) for v in (10, 30, 100, 300)], arrows=False)
a.line([(log2(b), log10(pred(b))) for b in Bs[:5]] + [(log2(334 * .5 * 1000 / 28 / 12 / 16), log10(334)), (8.3, log10(334))], "a", 2)
for b, m in zip(Bs, M): a.dot((log2(b), log10(m)), "c", 4)
a.text((4.1, .85), "threads per block", "s", "ink", dy=20); a.text((-.3, 2.7), "GB/s", "e", "ink", dx=2); a.text((2.6, 2.05), "predicted", "w", "a", dx=-2); a.text((3.1, 1.72), "measured", "e", "c", dx=8); a.text((6.6, log10(334)), "memory roof", "n", dy=-2); F.save(S)
