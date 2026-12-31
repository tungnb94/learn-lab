"""Figure of the lesson gpu-machine-4 (roofline).   python tools/figs/gpu_machine_4.py"""
from figlib import *
S = "gpu"; L = math.log10
F0, B0, BL1 = 12740, 360, 3450                             # GFLOP/s, GB/s, GB/s (0.86e12 float32 loads per second)
# our own runs: (FLOP per byte of memory traffic, GFLOP/s)
SW = [(.25, 82), (1, 329), (4, 1313), (8, 2603), (16, 5069), (32, 8436), (64, 10415), (128, 12564), (256, 13213)]
K = [(1 / 6, 56, "axpy", "e", "g"), (.25, 42, "dot (cuBLAS)", "se", "c"), (2.601, 755, "rolling 20", "nw", "b"), (7.405, 824, "rolling 60", "se", "b"), (27.56, 838, "rolling 250", "ne", "b"), (341.3, 8047, "matmul 2048", "s", "g")]
assert abs(F0 / B0 - 35.39) < .01 and all(p <= 1.04 * min(F0, B0 * i) for i, p in SW) and all(p <= min(F0, B0 * i) for i, p, *_ in K)
F = Fig("gpu-machine-4-roof", 460, 340, "Roofline of the RTX 3060 on logarithmic axes: a slanted bandwidth roof and a flat compute roof meeting at 35 FLOP per byte, with measured kernels below.",
        "Thick lines: data-sheet roofs. Joined dots: our multiply-add sweep. Other dots: other kernels. The rolling means stop at a lower ceiling, set by the rate of loads from the L1 cache (dashed).")
a = F.ax((50, 14, 396, 280), (-1, 3), (1.3, 4.4), equal=False)
a.axes("", "", [(-1, "0.1"), (0, "1"), (1, "10"), (2, "100"), (3, "1000")], [(2, "100"), (3, "10^3"), (4, "10^4")], arrows=False)
r = L(F0 / B0); a.line([(-1, L(B0 * .1)), (r, L(F0)), (3, L(F0))], "ink", 2)
a.line([(L(BL1 / 4 / B0), L(BL1 / 4)), (2.2, L(BL1 / 4))], "b", 1.5, True)
a.line([(L(i), L(p)) for i, p in SW], "a", 1.4)
for i, p in SW: a.dot((L(i), L(p)), "a", 3)
for i, p, t, at, c in K: a.dot((L(i), L(p)), c, 4); a.text((L(i), L(p)), t, at, c, 12)
a.text((1.2, L(B0 * 10 ** 1.2)), "360 GB/s", "nw", "ink", dy=-4); a.text((2.3, L(F0) + .06), "12.7 TFLOP/s", "n", "ink", dy=2)
a.text((1, 1.3), "FLOP per byte", "s", dy=20); a.text((-.98, 4.34), "GFLOP/s", "e")
F.save(S)
