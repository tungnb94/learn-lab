"""Figures of the lesson gpu-machine-2 (inside the chip).   python tools/figs/gpu_machine_2.py"""
from figlib import *
S = "gpu"; lg = math.log2

def upright(F):
    """units on the axes in roman, not italic"""
    F.items = [(p, t.replace('<tspan class="i">', "<tspan>") if t.startswith('<text class="t-mute"') else t) for p, t in F.items]

def rect(a, x, y, w, h, col, edge=True): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col, edge)
F = Fig("gpu-machine-2-chip", 460, 330, "One streaming multiprocessor with four partitions, each with a scheduler, registers and 32 lanes, sharing 128 KB of L1 and shared memory; below it the L2 cache shared by 28 such units, and the 12 GB of graphics memory.",
        "One of the 28 SMs of the RTX 3060 and what lies below it. Sizes: programming guide §5.1, the GA10x white paper and the driver.")
a = F.ax((8, 8, 444, 314), (0, 444), (0, 314)); mid = lambda x, y, t, c="ink", s=None: a.text((x, y), t, "c", c, s)
rect(a, 0, 118, 444, 196, "mute"); mid(222, 299, "one SM, up to 48 warps")
for i in range(4):
    x = 10 + 108 * i; rect(a, x, 176, 100, 110, "a"); mid(x + 50, 268, "scheduler", "ink", 12); mid(x + 50, 240, "registers", "ink", 12); mid(x + 50, 225, "64 KB", "ink", 12); mid(x + 50, 200, "32 FP32 lanes", "ink", 12)
    a.line([(x + 8, 256), (x + 92, 256)], "mute", 1); a.line([(x + 8, 216), (x + 92, 216)], "mute", 1)
rect(a, 10, 128, 424, 38, "g"); mid(222, 147, "L1 cache and shared memory, 128 KB")
a.arrow((222, 118), (222, 98), "ink"); a.arrow((222, 98), (222, 117), "ink")
rect(a, 0, 62, 444, 34, "b"); mid(222, 79, "L2 cache, 2.25 MB, shared by all 28 SMs")
a.arrow((222, 62), (222, 37), "ink"); a.arrow((222, 37), (222, 61), "ink"); a.text((232, 49), "360 GB/s", "e", "ink", 12)
rect(a, 0, 0, 444, 35, "c"); mid(222, 17, "graphics memory, 12 GB")
F.save(S)

# our own pointer chase, one warp: (array in KB, ns per dependent load)
LAT = [(32, 20.5), (48, 20.1), (64, 20.1), (80, 20.1), (96, 20.2), (112, 46.7), (128, 84.2), (144, 92.9), (160, 112.1), (192, 111.8), (256, 111.9), (512, 112.0), (1024, 112.0), (1536, 112.0), (2048, 112.1), (2176, 112.3), (2304, 121.8), (2560, 270.1), (3072, 270.0), (4096, 269.4), (8192, 269.9), (16384, 269.9), (65536, 272.3), (262144, 274.7)]
assert max(t for k, t in LAT if k <= 96) < 21 and all(110 < t < 113 for k, t in LAT if 160 <= k <= 2176) and min(t for k, t in LAT if k >= 2560) > 265
F = Fig("gpu-machine-2-latency", 460, 290, "Time per dependent load against array size: about 20 nanoseconds up to 96 KB, 112 up to 2.2 MB, and 270 beyond.",
        "Our own run, one warp on an idle card. The steps sit at the sizes of the L1 cache (128 KB) and the L2 cache (2,304 KB).")
a = F.ax((44, 14, 400, 226), (5, 18), (0, 320), equal=False)
a.axes("", "", [(5, "32 KB"), (8, "256 KB"), (11, "2 MB"), (14, "16 MB"), (17.6, "256 MB")], [(100, "100"), (200, "200"), (300, "300")], arrows=False)
for kb in (128, 2304): a.line([(lg(kb), 0), (lg(kb), 300)], "mute", 1, True)
a.line([(lg(k), t) for k, t in LAT], "a", 2)
for k, t in LAT: a.dot((lg(k), t), "a", 2.6)
a.text((5, 74), "L1:", "e", dx=-5); a.text((5, 44), "20 ns", "e", dx=-5); a.text((9, 130), "L2: 112 ns", "c"); a.text((14.6, 290), "graphics memory: 270 ns", "c"); a.text((5, 314), "ns per load", "e", dx=-2)
upright(F); F.save(S)

# our own run: warps with one load in flight each -> ns per load
C = [(28, 286), (56, 288), (84, 287), (126, 291), (168, 292), (252, 294), (336, 300), (504, 316), (672, 333), (840, 360), (1008, 400), (1176, 459), (1344, 515)]
bw = lambda w, t: w * 128 / t
assert all(bw(w, t) <= min(w * 128 / 274, 350) for w, t in C) and 325 < bw(*C[-1]) < 340
F = Fig("gpu-machine-2-inflight", 460, 300, "Bandwidth against the number of 128-byte loads in flight: it follows the straight line of Little's law and flattens near 330 gigabytes per second.",
        "Our own run: every warp has exactly one 128-byte load in flight. Dashed: Little's law with the idle latency of 274 ns, cut off at the data-sheet bandwidth.")
a = F.ax((48, 14, 392, 236), (0, 1400), (0, 400), equal=False)
a.axes("", "", [(0, "0"), 400, 800, 1200], [100, 200, 300, (400, "400")], arrows=False)
k = 360 * 274 / 128; a.line([(0, 0), (k, 360), (1400, 360)], "b", 1.8, True)
a.line([(0, 0)] + [(w, bw(w, t)) for w, t in C], "a", 2)
for w, t in C: a.dot((w, bw(w, t)), "a")
a.text((1080, 376), "360 GB/s", "c", "b"); a.text((560, 185), "measured", "e", "a"); a.text((620, 318), "N · 128 B / 274 ns", "w", "b"); a.text((20, 392), "GB/s", "e"); a.text((1000, 0), "loads in flight N", "s", dy=20)
F.save(S)
