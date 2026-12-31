"""Figures for the lesson tail-evt-2.   python tools/figs/tail_evt_2.py"""
import numpy as np
from figlib import *
S = "tail"
# Points marked "market" were computed from the Kenneth French daily factors (Mkt-RF + RF, 1 July 1926 to 30 October 2026, file downloaded 31 December 2026); the data file itself is not kept here.
YEARS = [0,0,1,16,9,15,33,21,3,0,1,12,8,5,5,2,0,2,0,0,7,0,3,0,2,0,0,0,0,1,0,0,0,0,0,0,2,0,0,0,0,0,0,0,1,0,0,0,2,0,0,0,0,1,2,0,1,0,0,0,1,5,2,1,2,1,0,0,0,0,0,1,4,0,3,4,4,1,0,0,0,1,20,11,5,7,0,0,0,1,1,0,5,0,16,0,9,0,1,3,0]   # market: number of days per calendar year, 1926 to 2026, among the 264 worst days
ME = [[0.5,0.799,5554],[0.75,0.835,3904],[1.0,0.893,2724],[1.25,0.95,1949],[1.5,0.996,1433],[1.75,1.075,1041],[2.0,1.117,798],[2.25,1.184,605],[2.5,1.243,468],[2.75,1.301,367],[3.0,1.428,277],[3.25,1.486,224],[3.5,1.568,180],[3.75,1.695,143],[4.0,1.685,124],[4.25,1.701,106],[4.5,1.797,87],[4.75,1.785,76],[5.0,1.762,67],[5.25,1.876,55],[5.5,1.964,46],[5.75,1.939,41],[6.0,2.063,34],[6.25,1.872,33],[6.5,1.938,28],[6.75,1.988,24],[7.0,2.351,18],[7.25,2.373,16],[7.5,2.451,14],[7.75,2.201,14],[8.0,2.118,13]]   # market: [threshold in %, mean excess, number of excesses]
Z = lambda x, y: list(zip(map(float, x), map(float, y)))

# ---------- two limits of the maximum
al = 3; P = lambda n, x: np.where(x > n ** (-1 / al), (1 - np.minimum(x ** -float(al) / n, 1)) ** n, 0); E = lambda n, y: np.where(y > -np.log(n), (1 - np.minimum(np.exp(-y) / n, 1)) ** n, 0)
F = Fig("tail-evt-2-limits", 720, 250, "Distribution functions of scaled maxima of Pareto and of exponential variables for n = 2 and n = 20 with their limits", "Solid: the limit. Dashed: exact distribution function for n = 2 (green) and n = 20 (amber). First: Pareto tail with α = 3 and maximum divided by n^{1/3}. Second: exponential variables and maximum minus log n.".replace("n^{1/3}", "the cube root of n"), (0, 360))
for x0, f, lim, r, t, tk in ((0, P, lambda x: np.exp(-x ** -3.), (.02, 3.2), "Pareto: Fréchet limit", [1, 2, 3]), (360, E, lambda y: np.exp(-np.exp(-y)), (-3.2, 5.2), "exponential: Gumbel limit", [-2, 0, 2, 4])):
    a = F.ax((x0 + 30, 34, 314, 180), r, (0, 1.05), equal=False); a.axes("", "", tk, [(.5, "0.5"), (1, "1")]); F.title(x0 + 180, 18, t); g = np.linspace(r[0], r[1], 150); assert np.max(np.abs(f(20, g) - lim(g))) < .02 < np.max(np.abs(f(2, g) - lim(g)))
    for n, col in ((2, "g"), (20, "b")): a.line(Z(g, f(n, g)), col, 1.7, True)
    a.line(Z(g, lim(g)), "a", 2)
F.save(S)

# ---------- mean excess of market losses
xi, be, u = .186, 1.166, 3.; F = Fig("tail-evt-2-meanexcess", 460, 270, "Mean excess of daily market losses against the threshold: rising roughly along a straight line, then erratic", "Mean excess of daily US market losses over a threshold u, in percent. Line: the generalized Pareto fit above 3% (ξ = 0.19, β = 1.17). Beyond 6% fewer than 40 days are left (open circles).")
a = F.ax((36, 14, 408, 222), (0, 8.3), (0, 3.6), equal=False); a.axes("u", "mean excess", [1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3]); a.line([(3, be / (1 - xi)), (8, (be + 5 * xi) / (1 - xi))], "b", 2)
for v, m, k in ME: a.dot((v, m), "a", 3, open=k < 40)
a.text((5.6, 2.35), "GPD fit", "nw", "b"); F.save(S)

# ---------- the worst 1% of days by year
F = Fig("tail-evt-2-clusters", 460, 240, "Number of days per calendar year among the worst one percent of days of the US market since 1926: most years have none, a few have more than ten", "The 264 worst days of the US market, 1926 to 2026, counted by calendar year. Dashed: 2.6 days a year, the average.")
a = F.ax((34, 14, 410, 190), (1925, 2028), (0, 35), equal=False); a.axes("", "days", [1930, 1950, 1970, 1990, 2010], [10, 20, 30]); assert sum(YEARS) == 264 and sum(v == 0 for v in YEARS) == 53
for i, v in enumerate(YEARS):
    if v: a.poly([(1925.6 + i, 0), (1926.4 + i, 0), (1926.4 + i, v), (1925.6 + i, v)], "a", w=.8)
a.line([(1925, 2.61), (2027, 2.61)], "b", 1.5, True); a.text((1933, 27), "1932", "e", "mute"); a.text((2008, 20), "2008", "n", "mute"); a.text((2020, 16), "2020", "n", "mute"); F.save(S)
