"""Figures for the lesson mt-cp-1.   python tools/figs/mt_cp_1.py"""
import numpy as np
from figlib import *
S = "mt"; L = np.log(19)
# three daily paths in units of annual volatility, H1: Sharpe ratio 1
F = Fig("mt-cp-1-region", 460, 290, "Cumulated return against years between two parallel rising lines; one path crosses the upper line, one the lower line, one stays between them for eight years", "Our own simulation. Between the two lines the test goes on. Above: accept a Sharpe ratio of 1; below: accept 0. A path that rises only slowly stays inside.")
A = F.ax((44, 14, 400, 238), (0, 9), (-5, 9), equal=False); A.axes("years", "R", [2, 4, 6, 8], [-4, -2, 0, 2, 4, 6, 8])
up, lo = (lambda y: L + y / 2), (lambda y: -L + y / 2)
A.line([(0, up(0)), (9, up(9))], "ink", 1.6, True); A.line([(0, lo(0)), (9, lo(9))], "ink", 1.6, True)
rng = np.random.default_rng(6); need = {1.0: "a", 0.0: "c", 0.5: "b"}; y = np.arange(1, 252 * 9 + 1) / 252
for sr, col in need.items():
    while True:
        r = np.cumsum(rng.standard_normal(len(y)) / 252**.5) + sr * y; out = np.flatnonzero((r >= up(y)) | (r <= lo(y))); n = out[0] if len(out) else None
        if sr == .5 and n is None: n = 252 * 8; break
        if sr == 1 and n and 3 * 252 < n < 5 * 252 and r[n] >= up(y[n]): break
        if sr == 0 and n and 3 * 252 < n < 6 * 252 and r[n] <= lo(y[n]) and r[:n].min() > -3.2: break
    P = [(0, 0)] + [(y[i], r[i]) for i in range(12, n, 16)] + [(y[n], r[n])]; A.line(P, col, 1.6); A.dot(P[-1], col, 4)
A.text((4.6, 7.6), "accept Sharpe 1", "w", "ink"); A.text((6.2, -2.4), "accept Sharpe 0", "c", "ink")
F.save(S)

# mean duration against the true Sharpe ratio, formula (8), for 5% and 0.1% errors; fixed samples as horizontal lines
def EY(sp, e):
    c = np.log((1 - e) / e); m = sp - .5
    if abs(m) < 1e-9: return c * c
    q = 1 / (1 + np.exp(-2 * m * c)); return (2 * q - 1) * c / m
from statistics import NormalDist
fix = lambda e: 4 * NormalDist().inv_cdf(1 - e)**2
assert abs(EY(1, .05) - 5.3) < .01 and abs(EY(.5, .05) - 8.67) < .01 and EY(.5, .001) > fix(.001) and EY(.5, .05) < fix(.05)
F = Fig("mt-cp-1-mean", 460, 270, "Mean duration of the sequential test against the true Sharpe ratio, highest at one half, with the duration of the fixed test as horizontal lines, for errors of 5 percent and 0.1 percent", "Mean duration of the test of Sharpe ratio 1 against 0, by the true Sharpe ratio, overshoot neglected. Dashed: the fixed sample with the same errors. With very small errors the sequential test is longer in the middle.")
A = F.ax((44, 14, 400, 218), (-1, 2.05), (0, 52), equal=False); A.axes("", "years", [-1, -.5, 0, .5, 1, 1.5, 2], [10, 20, 30, 40, 50])
for e, col, t in ((.05, "a", "errors 5%"), (.001, "c", "errors 0.1%")):
    A.curve(lambda x: EY(x, e), -1, 2, col, 2.2); A.line([(-1, fix(e)), (2, fix(e))], col, 1.4, True); A.text((1.08, 27 if e < .01 else 14), t, "e", col)
F.save(S)
