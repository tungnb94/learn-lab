"""Figures for the lesson tail-size-1.   python tools/figs/tail_size_1.py"""
import numpy as np
from figlib import *
S = "tail"
# log10 of the probability that the maximum drawdown of one year (252 days) exceeds 0, 2.5, 5, ... 60%. Output of the first lab of the lesson
# (100,000 simulated years; Kenneth French daily factors, file downloaded 31 December 2026); the data file itself is not kept here.
NORMAL = [0.0, 0.0, -0.0, -0.02, -0.09, -0.21, -0.36, -0.53, -0.72, -0.93, -1.16, -1.41, -1.69, -1.98, -2.31, -2.65, -3.02, -3.46, -3.96, -4.3, -5.0, -6.0, -6.0, -6.0, -6.0]
SINGLE = [0.0, 0.0, -0.0, -0.03, -0.12, -0.24, -0.4, -0.56, -0.74, -0.95, -1.16, -1.4, -1.64, -1.92, -2.21, -2.53, -2.86, -3.26, -3.7, -4.0, -5.0, -5.0, -5.0, -6.0, -6.0]
GARCH = [0.0, -0.0, -0.02, -0.11, -0.23, -0.36, -0.5, -0.63, -0.76, -0.89, -1.01, -1.13, -1.25, -1.36, -1.47, -1.57, -1.67, -1.77, -1.85, -1.95, -2.04, -2.13, -2.23, -2.32, -2.4]
DATA = [0.0, 0.0, -0.02, -0.12, -0.26, -0.36, -0.44, -0.52, -0.6, -0.73, -0.78, -0.9, -0.96, -1.08, -1.21, -1.26, -1.33, -1.4, -1.59, -1.75, -1.92, -2.14, -2.19, -2.49, -2.79]
x = [2.5 * i for i in range(25)]; assert len(NORMAL) == len(SINGLE) == len(GARCH) == len(DATA) == 25
assert GARCH[8] < NORMAL[8] + .05 and GARCH[16] > NORMAL[16] + 1 and DATA[16] > NORMAL[16] + 1.5 and max(abs(a - b) for a, b in zip(NORMAL[:16], SINGLE[:16])) < .25
F = Fig("tail-size-1-law", 460, 280, "Probability that the maximum drawdown of one year exceeds a given size, on a log scale: normal and resampled single days fall off quickly beyond 30 percent, the GARCH simulation and the historical windows stay near one percent at 50 percent", "US market, one year of 252 days: probability of a maximum drawdown larger than x. Solid: normal days. Dots: single days resampled. Dashed: GARCH with resampled shocks. Thick: one-year windows of the data. The last two cross the first between 15% and 25%.")
A = F.ax((44, 14, 404, 228), (0, 62), (-3.5, 0.05), equal=False); A.axes("drawdown, %", "", [10, 20, 30, 40, 50], [(0, "1"), (-1, "0.1"), (-2, "0.01"), (-3, "0.001")])
Z = lambda y: [(a, b) for a, b in zip(x, y) if b >= -3.5]
A.line(Z(DATA), "g", 3.4); A.line(Z(GARCH), "a", 2, True); A.line(Z(NORMAL), "b", 2)
for p in Z(SINGLE): A.dot(p, "ink", 2.4)
A.text((30, -2.75), "independent days", "nw", "b", dx=-6); A.text((47, -1.5), "history", "ne", "g"); A.text((40, -2.25), "GARCH", "s", "a", dx=18)
F.save(S)

# largest drawdown from the running peak in each half-year, US market with dividends, July 1926 to October 2026, in %
UW = [6.5, 2.9, 5.5, 10.3, 9.2, 8.9, 43.7, 38.6, 54.5, 60.8, 74.7, 84.0, 84.1, 79.6, 67.5, 63.0, 66.3, 65.4, 57.0, 42.9, 38.0, 32.3, 53.0, 60.3, 48.4, 49.8, 45.5, 50.7, 46.1, 46.2, 48.2, 54.1, 49.1, 37.3, 25.3, 20.6, 12.6, 6.3, 6.0, 9.2, 26.0, 28.3, 20.7, 24.2, 18.1, 21.6, 17.8, 9.0, 12.8, 6.1, 6.2, 5.6, 5.5, 8.7, 10.6, 2.9, 4.0, 6.5, 9.6, 7.8, 9.8, 11.5, 20.7, 16.6, 4.1, 3.9, 9.0, 10.4, 10.3, 4.0, 4.2, 27.7, 25.7, 12.3, 6.0, 2.7, 3.3, 9.5, 6.7, 10.0, 20.3, 10.5, 6.2, 9.8, 6.1, 12.2, 18.8, 36.8, 35.0, 14.6, 12.6, 5.4, 5.3, 18.8, 24.7, 29.8, 48.2, 41.1, 27.9, 20.0, 8.6, 6.8, 9.3, 9.5, 15.2, 10.2, 10.9, 18.7, 9.4, 9.1, 16.2, 17.6, 20.2, 4.5, 7.1, 12.4, 13.3, 3.2, 7.3, 4.0, 9.5, 7.7, 33.1, 26.5, 19.2, 13.3, 7.4, 11.0, 20.8, 15.1, 5.5, 6.1, 4.6, 5.0, 3.2, 8.6, 7.8, 3.8, 2.8, 3.9, 9.5, 9.3, 9.9, 6.2, 21.9, 5.9, 11.3, 16.3, 21.9, 32.0, 39.7, 36.8, 49.2, 47.0, 34.9, 25.9, 27.7, 20.3, 16.2, 11.2, 10.5, 5.9, 9.7, 18.1, 50.8, 54.6, 40.1, 27.5, 28.2, 9.5, 21.5, 10.1, 7.6, 5.3, 4.4, 5.9, 7.7, 4.9, 12.2, 15.5, 4.5, 2.9, 2.4, 9.9, 20.4, 16.9, 6.6, 34.2, 9.4, 5.5, 5.5, 25.0, 25.6, 21.2, 14.0, 5.6, 8.9, 19.5, 5.4, 9.4, 4.5]
n = len(UW); assert n == 201; T = 53.34                 # threshold of the worst 5% of the days
over = [i for i, u in enumerate(UW) if u > T]; assert all(1926.5 + i / 2 < 1946 for i in over[:-1]) and UW[over[-1]] == 54.6
F = Fig("tail-size-1-underwater", 460, 250, "Drawdown of the US market from its running peak, 1926 to 2026: about 84 percent in 1932, under 60 percent afterwards; the threshold of the worst five percent of days is passed in the 1930s and early 1940s and for three days in 2009", "US market, 1926 to 2026: largest drawdown from the running peak in each half-year. Dashed: the level passed on the worst 5% of the days, 53%. All but three of those 1,318 days follow the peak of September 1929.")
A = F.ax((40, 14, 408, 200), (1926, 2028), (-92, 0), equal=False)
A.poly([(1926.5, 0)] + [(1926.75 + i / 2, -u) for i, u in enumerate(UW)] + [(1926.75 + (n - 1) / 2, 0)], "a", True, 1.3)
A.line([(1926, -T), (2027, -T)], "c", 1.6, True); A.axes("", "", [1940, 1960, 1980, 2000, 2020], [(-20, "20%"), (-40, "40%"), (-60, "60%"), (-80, "80%")], arrows=False)
A.text((1966, -T), "worst 5% of days", "s", "c"); F.save(S)
