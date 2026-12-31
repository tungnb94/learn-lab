"""Figures for the lesson mt-ol-5.   python tools/figs/mt_ol_5.py"""
import numpy as np
from figlib import *
S = "mt"
# 1. price of universality for two assets against the rebalancing premium of a 20% stock and cash
f = lambda Y: np.log(252 * Y + 1) / Y; pr = .2 ** 2 / 8; lo, hi = 100, 1e5
for _ in range(80): m = (lo * hi) ** .5; lo, hi = (m, hi) if f(m) > pr else (lo, m)
assert 2650 < lo < 2720
F = Fig("mt-ol-5-price", 460, 270, "Guaranteed cost of the universal portfolio per year for two assets, falling with the number of years on logarithmic axes; it crosses the premium of 0.5 percent a year after about 2,700 years", "Two assets, daily rebalancing: the worst-case cost ln(T + 1) divided by the number of years, against the growth gained by rebalancing half cash, half a stock with 20% volatility. Both axes logarithmic.")
A = F.ax((52, 12, 392, 214), (0, 4.45), (-3, 1), equal=False); A.axes("years", "", [(0, "1"), (1, "10"), (2, "100"), (3, "1,000"), (4, "10,000")], [(-3, "0.1%"), (-2, "1%"), (-1, "10%"), (0, "100%")])
A.line([(x, np.log10(f(10 ** x))) for x in np.linspace(0, 3.95, 80)], "a", 2.2); A.line([(0, np.log10(pr)), (3.95, np.log10(pr))], "b", 2, True); A.dot((np.log10(lo), np.log10(pr)), "ink")
A.text((1.35, .15), "cost of the guarantee, a year", "e", "a"); A.text((.15, -2.55), "rebalancing premium 0.5%", "e", "b"); A.text((np.log10(lo), -2.3), "2,700 years", "n", "ink", dx=8, dy=-16); F.save(S)
# 2. log wealth over the simplex of two assets: quadratic with the curvature of the lab (v = 2.28, b* = 0.154)
v, bs = 2.279, .154; g = (np.arange(4000) + .5) / 4000; W = -v * (g - bs) ** 2 / 2; U = np.log(np.exp(W).mean())
assert abs(-U - .204) < .02
F = Fig("mt-ol-5-peak", 460, 270, "Log wealth of all constant mixes of two industries over 100 years relative to the best mix; the curve falls only to minus 0.8 and its average lies 0.2 below the top", "Log wealth of every constant mix of HiTec and Hlth, 1926–2026, relative to the best one in hindsight, drawn as a parabola with the curvature of the data. Dashed: the universal portfolio, 0.2 below the top. The guarantee would be a line at −10.2.")
A = F.ax((52, 12, 392, 214), (0, 1.04), (-1, .1), equal=False); A.axes("share of HiTec", "", [(0, "0"), (.5, "0.5"), (1, "1")], [(0, "0"), (-.5, "−0.5"), (-1, "−1")])
A.line([(b, -v * (b - bs) ** 2 / 2) for b in np.linspace(0, 1, 100)], "a", 2.2); A.line([(0, U), (1, U)], "b", 2, True); A.dot((bs, 0), "a"); A.text((.03, -.1), "best mix in hindsight", "e", "ink", dx=-6); A.text((.98, U), "universal", "nw", "b"); F.save(S)
