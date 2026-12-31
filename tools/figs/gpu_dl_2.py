"""Figures of the lesson gpu-dl-2 (memory and mixed precision).   python tools/figs/gpu_dl_2.py"""
from figlib import *
import math
S = "gpu"
def rect(a, x, y, w, h, col): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col)
n = 64; M = {1: 66.1, 2: 35.1, 4: 21.1, 8: 17.1, 16: 21.1, 32: 35.1}            # our run: peak in activations
assert all(abs(v - k - n / k - 1.1) < .11 for k, v in M.items())
F = Fig("gpu-dl-2-segments", 460, 280, "Peak memory in activations against the number of segments k on a logarithmic axis: a valley with its bottom at k = 8, measured dots just above the curve.",
        "Our own run, 64 equal layers. Curve: k + n/k. Dots: measured peak, one activation higher throughout. Without checkpointing the peak was 66.")
a = F.ax((48, 16, 396, 222), (-.3, 5.5), (0, 74), equal=False)
a.axes("", "", [(math.log2(k), str(k)) for k in M], [20, 40, 60], arrows=False)
a.curve(lambda t: 2 ** t + n / 2 ** t, 0, 5.3, "a", 2)
for k, v in M.items(): a.dot((math.log2(k), v), "b")
a.line([(-.3, 16), (3, 16)], "mute", 1.2, True); a.text((.0, 16), "2√n = 16", "ne", "mute", 12, dy=-2)
a.text((-.2, 72), "activations held at the peak", "e", "ink", 12); a.text((2.6, 0), "segments k", "s", "mute", 12, dy=18)
a.text((3, 17.1), "k = √n = 8", "n", "ink", 12, dy=-8)
F.save(S)

# our run, MB: weights and Adam state, activations after the forward pass, rest of the peak
V = [("FP32", 288.6, 2067.1, 2465.6), ("FP16", 288.6, 1215.3, 1572.3), ("BF16", 288.6, 1215.8, 1567.8), ("FP32, checkpoint", 288.6, 144.1, 746.51), ("BF16, checkpoint", 288.6, 72.3, 583.4)]
F = Fig("gpu-dl-2-account", 460, 262, "Stacked bars of the peak memory in five variants of the same training step. Activations dominate the first three bars and almost vanish with checkpointing.",
        "Our own run, 25 million weights, 8,192 tokens. Each bar ends at the measured peak. The last part holds gradients, recomputed blocks and temporaries of the backward pass.")
a = F.ax((124, 34, 326, 190), (0, 2850), (0, 5), equal=False)
a.axes("", "", [0, 1000, (2000, "2000")], [], arrows=False)
for i, (nm, w, s, p) in enumerate(V):
    y = 4.2 - i; assert w + s < p; rect(a, 0, y, w, .6, "b"); rect(a, w, y, s, .6, "a"); rect(a, w + s, y, p - w - s, .6, "mute"); a.text((0, y + .3), nm, "w", "ink", 12, dx=-4)
    a.text((p, y + .3), f"{p:,.0f}", "e" if p < 2000 else "e", "ink", 12, dx=3)
for x, c, t in ((0, "b", "weights, Adam"), (900, "a", "activations"), (1700, "mute", "backward pass")): rect(a, x, 5.38, 90, .38, c); a.text((x + 90, 5.57), t, "e", "ink", 12, dx=3)
a.text((1350, 0), "MB", "s", "mute", 12, dy=17)
F.save(S)
