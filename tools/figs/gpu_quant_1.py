"""Figures for the lesson gpu-quant-1.   python tools/figs/gpu_quant_1.py
Measured numbers: our own runs on an RTX 3060, 2026-12-31 (table in the lesson)."""
from figlib import *
from math import log2, log10, sqrt
S = "gpu"
# price of FP64 against the number of multiply-adds
n, B, F32, F64 = 2 ** 25, 334e9, 12.74e12 / 2, 12.74e12 / 128
ratio = lambda k: max(16 * n / B, k * n / F64) / max(8 * n / B, k * n / F32)
Ks, ms32, ms64 = [1, 4, 16, 64, 256], [.82, .82, .82, .84, 1.58], [1.62, 1.62, 6.03, 24.04, 96.15]
assert abs(ratio(1) - 2) < 1e-9 and abs(ratio(1024) - 64) < 1e-6
F = Fig("gpu-quant-1-ratio", 440, 300, "Time in FP64 divided by time in FP32 against the number of multiply-adds per element, predicted curve and five measured points", "How many times longer the same kernel takes in FP64. Line: predicted from bandwidth and the 1/64 rate. Dots: measured. The price is 2 while memory is the limit for both, and 64 when arithmetic is.")
a = F.ax((50, 14, 375, 242), (-.3, 10.3), (.5, 6.6), equal=False)
a.axes("", "", [(log2(k), str(k)) for k in (1, 4, 16, 64, 256, 1024)], [(j, str(2 ** j)) for j in range(1, 7)], arrows=False)
a.curve(lambda x: log2(ratio(2 ** x)), 0, 10, "a", 1.8)
for k, s, d in zip(Ks, ms32, ms64): assert abs(log2(d / s) - log2(ratio(k))) < .2; a.dot((log2(k), log2(d / s)), "c", 4)
a.text((-.1, 1.35), "memory: 2", "ne", "ink", dy=-2); a.text((8.6, 6.05), "arithmetic: 64", "n", "ink", dx=-10)
a.text((5, .5), "multiply-adds per element K", "s", "ink", dy=20); F.save(S)

# bound for the rounding error in standard errors
u = 2.0 ** -24; g = lambda h: h * u / (1 - h * u)
F = Fig("gpu-quant-1-noise", 440, 310, "Upper bound for the rounding error of a float32 mean in units of its standard error, against the sample size, for a sum in order and for a tree", "Upper bound for the rounding error of an FP32 mean, in standard errors of that mean, both axes logarithmic. In order, the guarantee is lost at n = 2¹⁶. With a tree it holds for any realistic sample.")
a = F.ax((58, 14, 365, 250), (7.5, 30.5), (-6, 1.3), equal=False)
a.axes("", "", [(k, m) for k, m in ((8, "2⁸"), (12, "2¹²"), (16, "2¹⁶"), (20, "2²⁰"), (24, "2²⁴"), (28, "2²⁸"))], [(-5, "10⁻⁵"), (-4, "10⁻⁴"), (-3, "10⁻³"), (-2, "10⁻²"), (-1, "0.1"), (0, "1"), (1, "10")], arrows=False)
inorder = lambda k: log10(g(2 ** k - 1) * sqrt(2 ** k)); tree = lambda k: log10(g(k) * sqrt(2 ** k))
assert abs(inorder(16)) < .01 and abs(10 ** tree(26) - .0127) < 2e-4 and abs(10 ** inorder(log2(2520)) - .0075) < 2e-4
a.line([(7.5, 0), (30.5, 0)], "mute", 1.2, True); a.curve(inorder, 8, 18.2, "c", 2); a.curve(tree, 8, 30, "a", 2)
a.dot((16, 0), "c", 4); a.line([(log2(2520), -6), (log2(2520), inorder(log2(2520)))], "mute", 1, True); a.dot((log2(2520), inorder(log2(2520))), "c", 3.5)
a.text((30.3, 0), "one standard error", "nw", "ink", dy=-2); a.text((13, -1.35), "in order", "nw", "c", dx=-6); a.text((22, tree(22)), "tree", "nw", "a", dx=-4, dy=-4)
a.text((log2(2520), -5.6), "10 years of days", "e", "ink", dx=5); a.text((19, -6), "sample size n", "s", "ink", dy=20); F.save(S)
