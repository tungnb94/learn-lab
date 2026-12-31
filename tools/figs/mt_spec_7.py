"""Figures for the lesson mt-spec-7.   python tools/figs/mt_spec_7.py"""
import numpy as np
from figlib import *
S = "mt"; Z = lambda x, y: list(zip(map(float, x), map(float, y)))

# ---------- three ways to cut the time-frequency plane, 16 observations; every box has the same area
F = Fig("mt-spec-7-tiles", 690, 250, "Three tilings of the time-frequency plane: Fourier with thin horizontal strips, the windowed Fourier transform with equal boxes, and the Haar transform with short wide-band boxes at high frequency and long narrow-band boxes at low frequency", "How three transforms cut the plane of time (across, 16 days) and frequency (up, 0 to ½ cycle per day). Every box has the same area and holds one number. First: Fourier. Second: Fourier in windows of four days. Third: wavelets, where low frequencies get long boxes. Boxes are idealised: real filters leak into their neighbours.", panels=(0, 230, 460))
def pane(x0, title, boxes):
    a = F.ax((x0 + 26, 34, 190, 180), (0, 16), (0, .5), equal=False); assert abs(sum((r[1] - r[0]) * (r[3] - r[2]) for r in boxes) - 8) < 1e-12 and len(boxes) == 16
    for i, (t0, t1, f0, f1) in enumerate(boxes): a.poly([(t0, f0), (t1, f0), (t1, f1), (t0, f1)], "a" if (f0 > 0 or title != "wavelets") else "b", True, 1)
    F.title(x0 + 121, 20, title); a.math((16, 0), "time", "s", "mute", dx=-14); a.math((0, .5), "ω", "w", "mute", dy=6)
pane(0, "Fourier", [(0, 16, i / 32, (i + 1) / 32) for i in range(16)])
pane(230, "windowed Fourier", [(4 * i, 4 * i + 4, j / 8, (j + 1) / 8) for i in range(4) for j in range(4)])
pane(460, "wavelets", [(2**j * i, 2**j * (i + 1), 2.**-(j + 1), 2.**-j) for j in range(1, 5) for i in range(16 // 2**j)] + [(0, 16, 0, 1 / 32)]); F.save(S)

# ---------- squared gain of the undecimated filters, Haar and Daubechies with 8 coefficients
D8 = np.array([.2303778133088964, .7148465705529154, .6308807679298587, -.0279837694168599, -.1870348117190931, .0308413818355607, .0328830116668852, -.0105974017850690])
def low(g, w): return np.abs(sum(c * np.exp(-2j * np.pi * w * k) for k, c in enumerate(g)))**2 / 2
def band(g, j, w):
    G = np.ones_like(w)
    for l in range(j - 1): G = G * low(g, 2**l * w)
    return G * low(g, 2**(j - 1) * w + .5)
H = np.array([1, 1]) / np.sqrt(2); assert abs((D8**2).sum() - 1) < 1e-12 and max(abs((D8[2 * m:] * D8[:8 - 2 * m]).sum()) for m in (1, 2, 3)) < 1e-12
wf = np.linspace(0, .5, 40001); share = lambda g, j: np.trapezoid(np.where((wf >= 2.**-(j + 1)) & (wf <= 2.**-j), band(g, j, wf), 0), wf) / np.trapezoid(band(g, j, wf), wf)
for g in (H, D8): assert np.allclose(sum(band(g, j, wf) for j in (1, 2, 3)) + low(g, wf) * low(g, 2 * wf) * low(g, 4 * wf), 1)
print("share in nominal octave, level 3:", share(H, 3).round(3), share(D8, 3).round(3))
F = Fig("mt-spec-7-gain", 690, 250, "Squared gain of the first three wavelet levels against frequency for the Haar filter and for the Daubechies filter with eight coefficients: the Haar bands have large side lobes, the longer filter is closer to one octave per level", "Squared gain of levels 1, 2 and 3 for the Haar filter (first) and a Daubechies filter with eight coefficients (second). At each frequency the levels and the remaining smooth (not drawn) add up to one. Shaded: the nominal octave of level 3. Haar keeps 50% of its white-noise variance there, the longer filter 73%.", panels=(0, 345))
w = np.linspace(0, .5, 141)
for x0, g, t in ((0, H, "Haar"), (345, D8, "Daubechies, 8 coefficients")):
    a = F.ax((x0 + 34, 30, 296, 182), (0, .5), (0, 1.04), equal=False); a.poly([(1 / 16, 0), (1 / 8, 0), (1 / 8, 1.04), (1 / 16, 1.04)], "g", False); a.axes("", "", [(1 / 16, "1/16"), (1 / 8, "1/8"), (1 / 4, "1/4"), (1 / 2, "1/2")], [.5, 1]); a.math((.5, 0), "ω", "nw", "mute", dx=2)
    for j, col, d in ((1, "a", False), (2, "b", True), (3, "c", False)): a.line(Z(w, band(g, j, w)), col, 2, d)
    a.text((.28 if t == "Haar" else .41, .9 if t == "Haar" else .72), "level 1", "c", "a"); F.title(x0 + 182, 18, t)
    m = [w[band(g, j, w).argmax()] for j in (2, 3)]; a.text((m[0], band(g, 2, np.array([m[0]]))[0]), "2", "n", "b"); a.text((m[1], band(g, 3, np.array([m[1]]))[0]), "3", "n", "c")
F.save(S)

# ---------- variance by scale of two public factors. Points computed from the Kenneth French daily factors, 2 January 1990 to 30 October 2026
# (file downloaded 31 December 2026; robust 95% intervals as in the lesson); the data file itself is not kept here.
MK = {2: (1.06, 1.00, 1.12), 4: (.98, .90, 1.06), 8: (.98, .91, 1.05), 16: (.87, .78, .97), 32: (.83, .74, .95), 64: (.82, .70, .97), 128: (.71, .56, .89), 256: (.67, .47, .95)}
MO = {2: (.88, .85, .91), 4: (1.08, 1.03, 1.14), 8: (1.17, 1.10, 1.25), 16: (1.11, 1.01, 1.22), 32: (1.11, .96, 1.29), 64: (1.36, 1.09, 1.69), 128: (1.13, .86, 1.49), 256: (1.12, .65, 1.92)}
F = Fig("mt-spec-7-scales", 460, 280, "Wavelet variance by scale relative to white noise for the US market and for momentum, with intervals that widen at long scales", "Haar wavelet variance of daily factor returns, 1990 to 2026, divided by the value for white noise with the same variance (dashed line), with robust 95% intervals. Across: the span 2L in days of the two blocks compared, logarithmic. Dots: market. Open circles: momentum.")
a = F.ax((40, 14, 404, 226), (.5, 8.6), (.4, 2), equal=False); a.axes("2L", "ratio", [(j, str(2**j)) for j in range(1, 9)], [.5, 1, 1.5, 2]); a.line([(.5, 1), (8.5, 1)], "ink", 1.1, True)
for D, col, dx, op in ((MK, "a", -.09, False), (MO, "b", .09, True)):
    for j in range(1, 9): r, lo, hi = D[2**j]; a.line([(j + dx, lo), (j + dx, hi)], col, 1.6); a.dot((j + dx, r), col, 3.8, open=op)
a.text((5.7, 1.56), "momentum", "w", "b"); a.text((4.75, .62), "market", "c", "a"); F.save(S)
