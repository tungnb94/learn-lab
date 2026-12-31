"""Figures of the lesson asd-finetune-data-2 (memory of four jobs on one card; clipping against rounding; error against group size).   python tools/figs/asd_finetune_data_2.py"""
from figlib import *
from math import exp, sqrt, pi, log2, erf
import numpy as np
S = "ai-system-design"
L, H, V = 36, 4096, 151936; LIN = 36 * (H * H * 2 + 2 * H * 1024 + 3 * H * 12288); N = LIN + 2 * V * H + L * (2 * H + 256) + H
assert N == 8190735360
BF, Q4 = 2 * N / 1e9, (LIN * 4.127 / 8 + 4 * V * H) / 1e9; KV = 10 * 4150 * 147456 / 1e9; AD = 16 * 43646976 / 1e9
ACT = 4 * (36 * 1024 * H * 2 + 222.830592e6) / 1e9; LOG = 4096 * V * 4 / 1e9; CARD = 24 * 2 ** 30 / 1e9
assert abs(BF - 16.38) < .01 and abs(Q4 - 6.07) < .01 and abs(KV - 6.12) < .01 and abs(AD - .70) < .01 and abs(ACT - 2.10) < .01 and abs(LOG - 2.49) < .01
jobs = [("Serve, BF16", [(BF, "a"), (KV, "g")]), ("Serve, 4-bit", [(Q4, "a"), (KV, "g")]), ("LoRA, BF16 base", [(BF, "a"), (AD, "c"), (ACT + LOG, "b")]), ("LoRA, 4-bit base", [(Q4, "a"), (AD, "c"), (ACT + LOG, "b")])]
tot = [sum(v for v, _ in p) for _, p in jobs]; assert [round(t, 1) for t in tot] == [22.5, 12.2, 21.7, 11.4] and max(tot) < .9 * CARD
F = Fig("asd-finetune-data-2-budget", 440, 300, "Four horizontal bars of memory in gigabytes for an 8B model: serving with 16-bit weights 22.5, serving with 4-bit weights 12.2, LoRA training on a 16-bit base 21.7, LoRA training on a 4-bit base 11.4. A dashed line marks the 24 GiB card.",
        "Memory of four jobs with an 8B model, counted as in the text; serving with ten requests of 4,150 tokens. Dashed: 24 GiB, which is 25.8 GB. Full finetuning needs about 136 GB, more than five such cards.")
a = F.ax((16, 14, 408, 236), (0, 28), (0, 4), equal=False)
a.axes("", "", [0, 5, 10, 15, 20, 25], []); a.text((14, 0), "GB", "s", "mute", 12.5, dy=18)
for i, (nm, ps) in enumerate(jobs):
    y = 3.08 - i * .98; x = 0
    for j, (v, c) in enumerate(ps):
        a.poly([(x, y), (x + v, y), (x + v, y + .42), (x, y + .42)], c, True, 1.2)
        lab = {"a": "weights", "g": "KV cache", "b": "activations, logits", "c": ""}[c]
        if lab: a.text((x + v / 2, y + .21), lab if v > 5 or c != "b" else "act., logits", "c", "ink", 12)
        x += v
    a.text((0, y + .42), nm, "ne", "ink", 12.5, dx=-4, dy=2); a.text((x, y + .21), f"{x:.1f}", "e", "ink", 12.5)
a.line([(CARD, 0), (CARD, 4)], "c", 1.8, True); F.save(S)

phi = lambda x: np.exp(-x * x / 2) / sqrt(2 * pi); xs = np.linspace(-9, 9, 720001); dx = xs[1] - xs[0]
def err(c, m=7):
    D = c / m; q = np.clip(np.round(xs / D), -m, m) * D; e = (q - xs) ** 2 * phi(xs) * dx; o = np.abs(xs) > c
    return sqrt(e.sum()), sqrt(e[o].sum()), sqrt(e[~o].sum())
g = np.linspace(1.2, 5, 100); R = np.array([err(c) for c in g]); i = int(R[:, 0].argmin()); assert abs(g[i] - 2.47) < .04 and abs(R[i, 0] - .1135) < .0003 and abs(err(4)[0] - .165) < .0005
F = Fig("asd-finetune-data-2-clip", 440, 300, "RMS error of 4-bit quantization of standard normal values against the largest value that the grid covers. The clipping part falls, the rounding part rises in a straight line, and the total has its minimum near 2.5 standard deviations.",
        "Error of a grid with 15 levels for normally distributed values with standard deviation 1. The total is the square root of the sum of the two squared parts.")
a = F.ax((50, 24, 364, 222), (1.2, 5), (0, .32), equal=False)
a.axes("", "RMS error", [2, 3, 4, 5], [.1, .2, .3]); a.text((3.1, 0), "largest value covered, in standard deviations", "s", "mute", 12.5, dy=18)
a.line(list(zip(g, R[:, 0])), "ink", 2.6); a.line(list(zip(g, R[:, 1])), "c", 2, True); a.line(list(zip(g, R[:, 2])), "a", 2, True); a.dot((g[i], R[i, 0]), "ink", 4.6)
a.text((2.72, .05), "clipping", "ne", "c", 13); a.text((4.1, .15), "rounding", "se", "a", 13); a.text((1.62, .2), "total", "ne", "ink", 13); a.text((2.5, .125), "2.5", "n", "ink", 12.5); F.save(S)

def gran(seed, out):
    r = np.random.default_rng(seed); W = r.standard_normal((512, 4096)) * np.exp(.3 * r.standard_normal((512, 1)))
    if out: W[r.random((512, 4096)) < 2e-4] *= 15
    res = []
    for k in G:
        X = W.reshape(-1, k); s = np.abs(X).max(1, keepdims=True) / 7; res.append(100 * sqrt(((np.round(X / s) * s - X) ** 2).sum() / (W ** 2).sum()))
    return res
G = [4096, 1024, 256, 128, 64, 32, 16]; A, B = (np.mean([gran(s, o) for s in range(3)], 0) for o in (True, False)); assert abs(A[0] - 44.1) < .1 and abs(A[3] - 14) < .1 and abs(A[5] - 10.3) < .1 and abs(B[0] - 15.7) < .1 and all(np.diff(A) < 0)
F = Fig("asd-finetune-data-2-groups", 440, 300, "Relative error of 4-bit weights against the number of weights that share a scale. With rare outliers the error falls from 44 percent for 4,096 weights to 10 percent for 32. Without outliers it falls from 16 to 10 percent.",
        "Our own simulation: a synthetic 512 × 4,096 matrix, average of seeds 0 to 2. With outliers: 0.02% of the weights are multiplied by 15. One scale for the whole matrix would give 96% and 39%.")
a = F.ax((50, 24, 364, 222), (3.8, 12.2), (0, 50), equal=False)
a.axes("", "error, % of the weights", [(log2(k), f"{k:,}") for k in (16, 32, 128, 512, 4096)], [10, 20, 30, 40]); a.text((8, 0), "weights that share one scale", "s", "mute", 12.5, dy=18)
for Y, c, d in ((A, "c", False), (B, "a", True)):
    a.line([(log2(k), y) for k, y in zip(G, Y)], c, 2.2, d)
    for k, y in zip(G, Y): a.dot((log2(k), y), c, 3.8)
a.text((10.6, 33), "rare outliers", "nw", "c", 13); a.text((11, 14.5), "no outliers", "s", "a", 13); F.save(S)
