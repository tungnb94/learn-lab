"""Figures for the lesson gpu-cuda-2.   python tools/figs/gpu_cuda_2.py
Measured numbers: our own runs on an RTX 3060, 2026-12-30/31 (tables in the lesson)."""
from figlib import *
S = "gpu"
sec = lambda s: len({j * s * 4 // 32 for j in range(32)}); assert all(sec(s) == min(32, 4 * s) for s in range(1, 100))
def rect(a, x, y, w, h, col, edge=True, ew=1): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col, edge, ew)

F = Fig("gpu-cuda-2-sectors", 440, 250, "The first eight sectors of memory for strides 1, 2 and 8, with the words that lanes of one warp read", "The first eight sectors of 32 bytes (boxes of eight words). Red words are read by the warp; whole amber sectors are moved. Lanes shown: 32, 32 and 8 of 32.")
a = F.ax((0, 0, 440, 250), (0, 440), (0, 250), equal=False); X0, c = 12, 6.4
for y, s in ((180, 1), (105, 2), (30, 8)):
    used = {j * s for j in range(32)}; hit = {u // 8 for u in used}; a.text((X0, y + 34), f"stride {s}: {sec(s)} sectors for 128 useful bytes", "e", "ink", dx=-8)
    for k in range(8):
        x = X0 + k * 53
        if k in hit: rect(a, x, y, 8 * c, 20, "b", False)
        for w in range(8):
            if 8 * k + w in used: rect(a, x + w * c + .8, y + 3, c - 1.6, 14, "c", True, .8)
        a.line([(x, y), (x + 8 * c, y), (x + 8 * c, y + 20), (x, y + 20), (x, y)], "ink", 1.1)
F.save(S)

St = [1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 24, 32]; ms = [.407, .791, 1.184, 1.573, 1.965, 2.357, 2.772, 3.139, 3.143, 3.143, 3.148, 3.151]
unit = 2 ** 25 / 32 * 32 / 341e9 * 1e3; assert all(abs(m / (unit * min(32, 4 * s)) - 1) < .05 for s, m in zip(St, ms))
F = Fig("gpu-cuda-2-stride", 440, 280, "Time of 2^25 reads against the stride: rises linearly to stride 8, then flat", "Time of 2²⁵ reads. Line: min(32, 4s) sectors per warp at 341 GB/s. Dots: measured.")
a = F.ax((48, 14, 375, 225), (0, 33), (0, 3.7), equal=False); a.axes("", "", (0, 4, 8, 16, 24, 32), (0, 1, 2, 3), arrows=False); a.line([(0, 0), (8, 32 * unit), (33, 32 * unit)], "a", 2)
for s, m in zip(St, ms): a.dot((s, m), "c", 4)
a.text((16, 0), "stride, in elements of 4 bytes", "s", "ink", dy=20); a.text((0, 3.55), "ms", "e", "ink", dx=2); a.math((5, 1.75), "4s sectors", "e", "a", dx=4); a.text((21, 3.25), "32 sectors: one per lane", "n", "a", dy=-4); F.save(S)

k = [128, 256, 384, 512, 640, 768, 896, 1024, 1152, 1280, 1408, 1536, 2048, 3072]; r = [1.85, 2.16, 2.68, 2.77, 2.84, 3.07, 3.22, 3.44, 3.71, 4.06, 4.99, 7.31, 9.92, 10.01]; assert 128 * 1024 // 128 == 1024
F = Fig("gpu-cuda-2-cliff", 440, 290, "Time ratio of the by-stock to the by-date layout against the number of threads per SM", "By-stock time divided by by-date time, T = 2520, measured. The shaded band runs from 1024 threads (one 128-byte line each would fill the 128 KB of L1) to 1536 (all places on an SM taken).")
a = F.ax((48, 14, 375, 235), (0, 3150), (0, 11), equal=False); a.poly([(1024, 0), (1536, 0), (1536, 11), (1024, 11)], "b", False); a.axes("", "", (0, 1024, (1536, "1536"), 2048, 3072), (0, 2, 4, 6, 8, 10), arrows=False)
a.line([(0, 8), (3150, 8)], "mute", 1.2, True); a.line(list(zip(k, r)), "a", 1.8); [a.dot(p, "a", 3.4) for p in zip(k, r)]
a.text((1575, 0), "threads per SM (series / 28)", "s", "ink", dy=20); a.text((0, 10.5), "ratio", "e", "ink", dx=2); a.text((100, 8), "sector count without a cache: 8", "ne", dx=-6); F.save(S)
