"""Figures for the lesson gpu-cuda-3.   python tools/figs/gpu_cuda_3.py
Measured numbers: our own runs on an RTX 3060, 2026-12-30/31 (tables in the lesson)."""
from figlib import *
S = "gpu"
q = lambda p: 1 - (1 - p) ** 32
def qc(p, L): a = p / ((1 - p) * L); return 1 - (1 - p) * (1 - a) ** 31
assert abs(q(.05) - .806) < .001 and abs(qc(.05, 20) - .1245) < .0001 and abs(qc(.05, 1 / .95) - q(.05)) < 1e-12
def rect(a, x, y, w, h, col, edge=True): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col, edge, .8)

F = Fig("gpu-cuda-3-mask", 440, 260, "Lanes of three warps over time: a warp with three flagged lanes takes as long as one with all lanes flagged", "Time runs downwards, one column per lane. Blue: common code. Amber: the long path. Empty: lane switched off but waiting.")
a = F.ax((0, 0, 440, 260), (0, 440), (0, 260), equal=False); c = 3.75
for x0, name, on in ((14, "no lane flagged", set()), (158, "3 of 32 flagged", {4, 17, 23}), (302, "all flagged", set(range(32)))):
    a.text((x0 + 16 * c, 240), name, "c", "ink"); y = 222
    def band(h, col, who):
        global y
        for l in range(32):
            if l in who: a.poly([(x0 + l * c, y), (x0 + (l + 1) * c - .6, y), (x0 + (l + 1) * c - .6, y - h), (x0 + l * c, y - h)], col, False)
        a.line([(x0, y), (x0 + 32 * c, y), (x0 + 32 * c, y - h), (x0, y - h), (x0, y)], "ink", 1); y -= h
    band(30, "a", range(32))
    if on: band(120, "b", on)
    band(25, "a", range(32)); a.text((x0 + 16 * c, y - 12), "done", "c")
F.save(S)

P = [.001, .005, .01, .02, .05, .1, .2, .5]; M = [.0460, .1981, .3211, .5076, .8187, .9683, .9936, .9937]
Ls = [5, 20, 60, 250]; ML = [.3626, .1415, .0679, .0363]
F = Fig("gpu-cuda-3-share", 440, 290, "Share of warps that pay against the share of flagged elements, formula and measured time", "Upper curve: independent flags, formula (2). Dashed line: what a sequential program pays, q = p. Red dots: measured time share, independent flags. Open green: runs of mean length 5, 20, 60, 250 at p = 5%.")
a = F.ax((48, 14, 375, 235), (0, .52), (0, 1.08), equal=False); a.axes("", "", [(0, "0"), (.05, "5%"), (.1, "10%"), (.2, "20%"), (.5, "50%")], [(0, "0"), (.5, "50%"), (1, "100%")], arrows=False)
a.line([(.52 * (i / 110) ** 2, q(.52 * (i / 110) ** 2)) for i in range(111)], "a", 2); a.line([(0, 0), (.52, .52)], "mute", 1.3, True)
for p, m in zip(P, M): a.dot((p, m), "c", 4)
for L, m in zip(Ls, ML): a.dot((.05, m), "g", 4, open=True)
a.text((.05, .3626), "runs of 5", "e", "g", dx=2); a.text((.05, .1415), "runs of 20", "e", "g", dx=2, dy=-9); a.math((.27, .92), "1 − (1 − p)^{32}", "c", "a"); a.math((.42, .32), "q = p", "c", "mute"); a.text((.29, 0), "share of flagged elements p", "s", "ink", dy=20); F.save(S)
