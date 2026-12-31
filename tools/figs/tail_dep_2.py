"""Figures for the lesson tail-dep-2.   python tools/figs/tail_dep_2.py"""
import numpy as np
from scipy.stats import norm, t as student
from figlib import *
S = "tail"
# Market data: Kenneth French daily 49 industry portfolios (value-weighted) and daily factors, complete rows 1 January 1970 to 30 October 2026, 14,329 days, files downloaded 31 December 2026. Only the computed summaries are kept here.
P = [0.1,0.05,0.03,0.02,0.01,0.007,0.005,0.003,0.002]
LOSS = [0.418,0.361,0.319,0.298,0.266,0.253,0.257,0.262,0.25]   # volatility-standardised returns: median over 1,176 industry pairs of the share of worst days in common
GAIN = [0.339,0.255,0.211,0.181,0.142,0.131,0.114,0.095,0.071]   # the same for the best days
GS = [0.345,0.264,0.218,0.188,0.147,0.129,0.115,0.096,0.083]   # what a Gaussian copula with the correlation of each pair predicts, median
l10 = np.log10; Z = lambda x, y: list(zip(map(float, x), map(float, y)))
def gauss(p, r):
    z = norm.isf(p); x, w = np.polynomial.legendre.leggauss(120); x, w = z + 4.5 * (x + 1), 4.5 * w; return float(np.sum(w * norm.pdf(x) * norm.sf((z - r * x) / np.sqrt(1 - r * r))) / p)
def tcop(p, r, nu):
    x = student.isf((np.arange(4000) + .5) / 4000 * p, nu); return float(2 * np.mean(student.sf((x - r * x) / np.sqrt((1 - r * r) * (nu + x * x) / (nu + 1)), nu + 1)))
lim = 2 * student.sf(np.sqrt(5 * .5 / 1.5), 5); assert abs(lim - .253) < .001 and abs(tcop(.01, .5, 4) - .288) < .001 and abs(gauss(.01, .5) - .129) < .001

F = Fig("tail-dep-2-lambda", 880, 300, "Probability that the second loss is in its worst fraction p given that the first is, against p: models and data", "First: two copulas with correlation 0.5; dashed: the limit 0.253. Second: 49 US industries, 14,079 days, returns divided by yesterday's volatility forecast, median over 1,176 pairs. Worst days and best days behave differently.", panels=(0, 440))
q = np.geomspace(1e-4, .1, 40); T = [(1, "10%"), (2, "1%"), (3, "0.1%"), (4, "0.01%")]
F.title(230, 16, "models"); a = F.ax((44, 28, 376, 232), (.9, 4.1), (0, .5), equal=False); a.axes("p", "", T, [.1, .2, .3, .4]); a.line(Z(-l10(q), [tcop(p, .5, 4) for p in q]), "b", 2.3); a.line(Z(-l10(q), [gauss(p, .5) for p in q]), "a", 2.3); a.line([(.95, lim), (4.05, lim)], "mute", 1.2, True)
a.text((3, .275), "t copula, ν = 4", "n", "b"); a.text((2.5, .1), "Gaussian", "ne", "a", dx=6)
F.title(670, 16, "industries"); a = F.ax((484, 28, 376, 232), (.9, 2.8), (0, .5), equal=False); a.axes("p", "", [(1, "10%"), (float(-l10(.05)), "5%"), (2, "1%"), (float(-l10(.002)), "0.2%")], [.1, .2, .3, .4]); x = -l10(np.array(P)); a.line(Z(x, LOSS), "c", 2.4); a.line(Z(x, GAIN), "g", 2.4); a.line(Z(x, GS), "a", 1.6, True); [a.dot(z, "c", 2.8) for z in Z(x, LOSS)]; [a.dot(z, "g", 2.8) for z in Z(x, GAIN)]
a.text((2.2, .275), "losses", "n", "c"); a.text((1.55, .17), "gains", "sw", "g"); a.text((1.6, .225), "Gaussian", "ne", "a", dx=2); F.save(S)

# ---------- conditional correlation under normality
def var1(p): z = norm.isf(p); h = norm.pdf(z) / p; return 1 + z * h - h * h
def var2(p): z = norm.isf(p / 2); return 1 + 2 * z * norm.pdf(z) / p
rA = lambda r, v: r / np.sqrt(r * r + (1 - r * r) / v); r = .5; q = np.geomspace(.001, .5, 80); one, two = [rA(r, var1(p)) for p in q], [rA(r, var2(p)) for p in q]; assert one[0] < one[-1] < r < two[-1] < two[0] and abs(rA(.5, var2(.1)) - .771) < .001
F = Fig("tail-dep-2-condcorr", 460, 280, "Conditional correlation of a normal pair against the probability of the conditioning event", "Normal pair with correlation 0.5 on every day. Correlation computed on the days selected by the size of the first return: the largest moves of either sign, or the worst days only.")
a = F.ax((44, 14, 396, 232), (.25, 3.05), (0, 1), equal=False); a.axes("p", "", [(float(-l10(.5)), "50%"), (1, "10%"), (2, "1%"), (3, "0.1%")], [.25, .5, .75, 1]); a.line([(.25, .5), (3.05, .5)], "mute", 1.2, True); a.line(Z(-l10(q), two), "a", 2.3); a.line(Z(-l10(q), one), "c", 2.3)
a.text((1.7, .87), "largest moves, either sign", "n", "a", dy=-6); a.text((1.7, .16), "worst days only", "s", "c", dy=6); a.text((2.6, .5), "all days", "n", "mute"); F.save(S)
