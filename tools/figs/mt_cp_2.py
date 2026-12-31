"""Figure for the lesson mt-cp-2.   python tools/figs/mt_cp_2.py"""
import numpy as np
from figlib import *
S = "mt"
def tau(h, d): g = h + 1.166 * d; I = d * d / 2; return (np.exp(g) - g - 1) / I, (g + np.exp(-g) - 1) / I
def h_for(A, d):
    lo, hi = 0, 40
    for _ in range(80): m = (lo + hi) / 2; lo, hi = (m, hi) if tau(m, d)[0] < A else (lo, m)
    return m
assert abs(tau(h_for(1000, .1), .1)[1] - 242.9) < .5 and abs(tau(h_for(1000, .2), .2)[1] - 111.4) < .5
F = Fig("mt-cp-2-tradeoff", 460, 290, "Mean delay against the mean time to a false alarm on a logarithmic axis for shifts of 0.05, 0.1 and 0.2 standard deviations; the first-order formula for 0.1 lies far above its curve", "Mean delay of the CUSUM, started at zero, against the mean time to a false alarm (logarithmic scale), for three sizes of the shift. Dashed: the textbook value log(ARL₀)/I for the shift 0.1.")
A = F.ax((50, 14, 340, 236), (2, 5), (0, 3200), equal=False); A.axes("ARL_0", "delay", [(2, "100"), (3, "1,000"), (4, "10,000"), (5, "100,000")], [(1000, "1,000"), (2000, "2,000"), (3000, "3,000")])
X = np.linspace(2, 5, 60)
for d, col in ((.05, "c"), (.1, "a"), (.2, "g")):
    P = [(x, tau(h_for(10**x, d), d)[1]) for x in X]; A.line(P, col, 2.2); A.text(P[-1], f"shift {d:g}", "e", col, dx=-2)
P = [(x, x * np.log(10) / .005) for x in X]; A.line(P, "a", 1.5, True); A.text((3.0, 1980), "formula, shift 0.1", "c", "a"); F.save(S)
