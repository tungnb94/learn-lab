"""Figures of the lesson gpu-dl-1 (compute, bandwidth, overhead).   python tools/figs/gpu_dl_1.py"""
from figlib import *
S = "gpu"
def rect(a, x, y, w, h, col): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col)
def run(lam, tau):                                    # launch intervals and kernel intervals of a program without waits
    L, G, t, e = [], [], 0, 0
    for l, k in zip(lam, tau): L.append((t, t + l)); t += l; s = max(t, e); e = s + k; G.append((s, e))
    return L, G, max(sum(lam[:j + 1]) + sum(tau[j:]) for j in range(len(lam)))
F = Fig("gpu-dl-1-queue", 460, 300, "Two timelines of six launches on the CPU and six kernels on the GPU. With short kernels the GPU row has gaps; with long kernels it is solid and ends long after the last launch.",
        "Six launches and six kernels. Above, short kernels: the card waits, and the launches set the time. Below, one long kernel after two launches: from there the GPU row has no gaps.")
a = F.ax((44, 8, 408, 284), (0, 17), (0, 11.8), equal=False)
for y0, tau, name in ((6.3, [.7] * 6, "bound by overhead"), (.6, [.7, .7, 3.4, 2.6, 1.2, 2.4], "bound by the GPU")):
    lam = [1.5] * 6; L, G, E = run(lam, tau); assert abs(E - G[-1][1]) < 1e-9
    a.text((0, y0 + 4.35), name, "e", "ink", 12.5, dx=-4)
    for i, (p, q) in enumerate(L): rect(a, p, y0 + 2.2, q - p, 1.3, "b"); a.text(((p + q) / 2, y0 + 2.85), str(i + 1), "c", "ink", 12)
    for i, (p, q) in enumerate(G):
        rect(a, p, y0, q - p, 1.3, "a"); a.text(((p + q) / 2, y0 + .65), str(i + 1), "c", "ink", 12)
    a.text((0, y0 + 2.85), "CPU", "w", "ink", 12); a.text((0, y0 + .65), "GPU", "w", "ink", 12); a.line([(E, y0 - .3), (E, y0 + 3.9)], "mute", 1.3, True)
    a.text((E, y0 + 3.9), "end", "n", "mute", 12, dy=1)
F.save(S)

# our runs: middle of the measured ranges, ms per step; GPU work from the profiler
R = [("1,024, slow loop", 3.6, .985), ("batch on the card", 2.45, .955), ("fused optimiser", 1.43, .83), ("no .item()", 1.35, .83), ("2,048", 1.49, 1.42), ("4,096", 2.84, 2.78)]
F = Fig("gpu-dl-1-steps", 460, 262, "Bars of the wall time per step for six versions of a training loop, each with the part in which the GPU worked. The GPU part is small in the first four and almost fills the bar in the last two.",
        "Our own runs, RTX 3060: time per step (whole bar) and time in which the card worked (filled part). Repairs shorten the idle part; only the larger batch fills it.")
a = F.ax((130, 10, 318, 214), (0, 4.6), (0, 6), equal=False)
a.axes("", "", [0, 1, 2, 3, 4], [], arrows=False)
for i, (n, w, g) in enumerate(R):
    y = 5.2 - i; assert g < w; rect(a, 0, y, w, .6, "mute"); rect(a, 0, y, g, .6, "a"); a.text((0, y + .3), n, "w", "ink", 12, dx=-4); a.text((w, y + .3), f"{g / w:.0%} busy", "e", "ink", 12, dx=3)
a.text((2, 0), "ms per step", "s", "mute", 12, dy=17)
F.save(S)
