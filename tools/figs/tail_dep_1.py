"""Figures for the lesson tail-dep-1.   python tools/figs/tail_dep_1.py"""
import numpy as np
import contourpy
from scipy.stats import norm, t as student
from figlib import *
S = "tail"
# Market data: Kenneth French daily 49 industry portfolios (value-weighted) and daily factors, complete rows 1 January 1970 to 30 October 2026, 14,329 days, files downloaded 31 December 2026. Only the computed summaries are kept here.
CNT = [1916,784,519,384,304,251,219,191,168,151,135,126,121,114,108,104,102,92,85,79,75,71,68,67,65,60,57,53,49,46,42,40,38,36,35,33,30,27,27,27,21,19,15,14,13,11,7,6,2]   # days on which at least j industries are in their own worst 1% (k = 143), j = 1..49
GA = [2276.15,1107.79,718.25,519.9,397.91,315.68,257.11,211.18,176.13,148.1,125.77,106.78,91.94,79.11,68.05,59.0,50.89,44.44,39.01,33.51,28.86,24.58,21.18,18.18,15.37,12.96,10.89,9.11,7.85,6.32,5.17,4.32,3.41,2.78,2.29,1.8,1.46,1.16,0.85,0.59,0.39,0.29,0.2,0.13,0.08,0.04,0.03,0.01,0.0]   # the same count, Gaussian copula with the correlations of the normal scores: mean of 100 simulated samples, seed 0
T4 = [1281.77,788.5,593.6,481.55,404.51,348.75,304.24,269.02,240.31,215.88,195.43,177.27,160.6,146.11,133.39,122.08,111.75,102.62,93.24,85.69,78.36,71.94,65.95,60.59,55.31,50.45,45.93,41.64,37.42,34.06,30.41,27.35,24.23,21.38,18.81,16.42,14.18,12.28,10.19,8.61,7.1,5.66,4.3,3.28,2.11,1.49,0.82,0.34,0.08]   # t copula with 4 degrees of freedom and the same matrix, mean of 100
l10 = np.log10; Z = lambda x, y: list(zip(map(float, x), map(float, y)))

# ---------- same margins, two copulas: contours of the joint density with normal margins
rho, nu = .5, 4; g = np.linspace(-4.2, 4.2, 281); X, Y = np.meshgrid(g, g); C = (1 - rho ** 2) ** -.5
fg = norm.pdf(X) * norm.pdf(Y) * C * np.exp(-(X * X - 2 * rho * X * Y + Y * Y) / (2 * (1 - rho ** 2)) + (X * X + Y * Y) / 2)
q = student.ppf(norm.cdf(g), nu); A, B = np.meshgrid(q, q); from math import gamma, pi
f2 = C / (2 * pi) * (1 + (A * A - 2 * rho * A * B + B * B) / (nu * (1 - rho ** 2))) ** (-(nu + 2) / 2)
ft = f2 / (student.pdf(A, nu) * student.pdf(B, nu)) * norm.pdf(X) * norm.pdf(Y)
h = g[1] - g[0]; assert abs(ft.sum() * h * h - 1) < .01 and abs((X * Y * ft).sum() * h * h - .49) < .02
i = np.argmin(abs(g - 3)); assert ft[i, i] > 3 * fg[i, i]
F = Fig("tail-dep-1-copulas", 720, 330, "Contours of two joint densities with the same normal margins: ellipses for the Gaussian copula, a shape with stretched corners for the t copula", "Joint density of two losses with standard normal margins. First: Gaussian copula, correlation 0.5. Second: t copula with 4 degrees of freedom, parameter 0.5. The same four density levels in both.", panels=(0, 360))
for x0, f, t in ((0, fg, "Gaussian copula"), (360, ft, "t copula, ν = 4")):
    F.title(x0 + 180, 18, t); a = F.ax((x0 + 34, 30, 290, 290), (-4.2, 4.2), (-4.2, 4.2)); a.axes("x_1", "x_2", [-3, 3], [-3, 3], origin=(0, 0)); c = contourpy.contour_generator(g, g, f)
    for lev, col, w in ((.1, "a", 2.2), (.02, "a", 1.8), (.002, "a", 1.5), (.0001, "c", 1.5)):
        for ln in c.lines(lev):
            ln = ln[::3] if len(ln) > 60 else ln
            if len(ln) > 8: a.line([tuple(map(float, p)) for p in ln] + [tuple(map(float, ln[0]))], col, w)
F.save(S)

# ---------- how many industries at once
j = np.arange(1, 50); F = Fig("tail-dep-1-joint", 460, 290, "Number of days with at least j industries in their own worst one percent, data against two copulas", "49 US industries, 14,329 days. Days on which at least j industries have one of their own 143 worst days. Dashed lines: average of 100 simulated samples from each copula with the correlations of the data.")
a = F.ax((48, 14, 396, 238), (0, 49.5), (-.35, 3.5), equal=False); a.axes("j", "days", [1, 10, 20, 30, 40, 49], [(0, "1"), (1, "10"), (2, "100"), (3, "1,000")])
a.clip(); a.line(Z(j, l10(np.array(CNT))), "ink", 2.4); a.line(Z(j[:43], l10(np.maximum(GA[:43], .05))), "a", 1.8, True); a.line(Z(j[:48], l10(np.maximum(T4[:48], .05))), "b", 1.8, True); a.clip(False)
a.text((41, l10(29)), "data", "ne", "ink"); a.text((29.5, .72), "Gaussian", "sw", "a"); a.text((14, l10(150)), "t, ν = 4", "ne", "b"); assert CNT[39] == 27 and GA[39] < 1 and T4[39] < 9; F.save(S)

# ---------- largest and smallest possible correlation of two lognormals
s = np.linspace(.02, 5, 150); den = np.sqrt((np.e - 1) * np.expm1(s ** 2)); up, lo = np.expm1(s) / den, np.expm1(-s) / den; assert abs(up.max() - 1) < 1e-3 and abs(np.interp(2, s, up) - .6658) < .002
F = Fig("tail-dep-1-lognormal", 460, 260, "Largest and smallest attainable correlation of two lognormal variables against the second log standard deviation", "Every correlation between the two curves can occur, no other. First variable: log standard deviation 1. Upper curve: the second is an increasing function of the first. Lower curve: a decreasing one.")
a = F.ax((44, 16, 396, 226), (0, 5), (-1, 1.3), equal=False); a.poly(Z(s, up) + Z(s, lo)[::-1], "a", edge=False); a.axes("σ_2", "correlation", [1, 2, 3, 4], [-1, -.5, .5, 1], origin=(0, 0)); a.line(Z(s, up), "a", 2.2); a.line(Z(s, lo), "b", 2.2)
a.text((2, .6658), "comonotone", "ne", "a"); a.text((1.1, -.36), "countermonotone", "se", "b"); F.save(S)
