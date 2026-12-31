"""Figures for the lesson mt-info-2.   python tools/figs/mt_info_2.py"""
import numpy as np
from scipy.stats import chi2, ncx2, norm
from figlib import *
S = "mt"; rho = .03; kap = 5 * np.sum(np.diff(norm.pdf(np.r_[-np.inf, norm.ppf([.2, .4, .6, .8]), np.inf])) ** 2)
Ib = rho ** 2 / 2 * kap ** 2; assert abs(Ib - .000362) < 1e-6; rs = 6 / np.pi * np.arcsin(rho / 2)
Z = lambda x, y: list(zip(map(float, x), map(float, y)))

# ---------- the same evidence with 16 and with 1 degree of freedom
n = 5000; F = Fig("mt-info-2-null", 720, 250, "Null and signal distributions of the binned information estimate and of the rank correlation at 5,000 pairs", "5,000 pairs. Solid: no dependence. Dashed: IC 0.03. First: estimate from a 5×5 table (chi-square approximation), in 0.001 nats. Second: rank correlation (normal approximation). Vertical lines: 5% critical values.", panels=(0, 360))
F.title(190, 16, "binned information, 0.001 nats"); F.title(550, 16, "rank correlation")
g = np.linspace(.01, 4.6, 140); f0, f1 = chi2.pdf(g * 10, 16) * 10, ncx2.pdf(g * 10, 16, 2 * n * Ib) * 10
a = F.ax((24, 30, 320, 180), (0, 4.6), (0, .82), equal=False); a.axes("", "", [1, 2, 3, 4], [], arrows=False); a.line(Z(g, f0), "a", 2.2); a.line(Z(g, f1), "b", 2.2, True); q = chi2.ppf(.95, 16) / 10; a.line([(q, 0), (q, .42)], "ink", 1.2); a.text((q, .42), "5%", "n", "ink", dx=8)
a.text((1.05, .7), "noise", "w", "a"); a.text((1.72, .64), "signal", "n", "b", dx=26); p1 = ncx2.sf(q * 10, 16, 2 * n * Ib); a.text((3.1, .3), f"power {p1:.2f}", "e", "ink")
g = np.linspace(-.05, .085, 140); s = n ** -.5; a = F.ax((384, 30, 320, 180), (-.05, .085), (0, 1.12), equal=False); a.axes("", "", [(-.03, "−0.03"), 0, .03, .06], [], arrows=False); a.line(Z(g, np.exp(-(g / s) ** 2 / 2)), "a", 2.2); a.line(Z(g, np.exp(-((g - rs) / s) ** 2 / 2)), "b", 2.2, True); q = 1.96 * s
for v in (-q, q): a.line([(v, 0), (v, .72)], "ink", 1.2)
a.text((-.014, .9), "noise", "w", "a"); a.text((.04, .9), "signal", "e", "b"); p2 = norm.sf(1.96 - rs / s) + norm.cdf(-1.96 - rs / s); a.text((.053, .3), f"power {p2:.2f}", "e", "ink"); assert .15 < p1 < .17 and .52 < p2 < .54; F.save(S)

# ---------- power against sample size
F = Fig("mt-info-2-power", 460, 280, "Power of the rank correlation and of the binned information test against the number of pairs", "Power at the 5% level for an IC of 0.03 (linear). Curves: normal and chi-square approximations. Dots: our own simulation at 1,000, 5,000 and 20,000 pairs. The dashed line marks 80%.")
a = F.ax((44, 14, 396, 222), (2.9, 5.05), (0, 1.06), equal=False); a.axes("", "power", [(3, "1,000"), (np.log10(5000), "5,000"), (np.log10(20000), "20,000"), (5, "100,000")], [.2, .4, .6, .8, 1], arrows=False); L = np.linspace(2.9, 5, 120); N = 10 ** L
R = norm.sf(1.96 - rs * N ** .5) + norm.cdf(-1.96 - rs * N ** .5); B = ncx2.sf(chi2.ppf(.95, 16), 16, 2 * N * Ib); a.line([(2.9, .8), (5.05, .8)], "mute", 1.1, True); a.line(Z(L, R), "a", 2.2); a.line(Z(L, B), "c", 2.2)
SIM = {1000: (.165, .052), 5000: (.553, .213), 20000: (.98, .583)}   # simulated power, 1,000, 300 and 300 samples
for k, (r, b) in SIM.items(): a.dot((np.log10(k), r), "a"); a.dot((np.log10(k), b), "c")
a.text((3.6, .58), "rank correlation", "w", "a"); a.text((4.12, .33), "5×5 table", "e", "c"); F.save(S)
