"""Figures for the lesson tail-var-1.   python tools/figs/tail_var_1.py"""
import numpy as np
from scipy.stats import norm, t
from figlib import *
S = "tail"; Z = lambda x, y: list(zip(map(float, x), map(float, y)))

# ---------- the function whose minimum is ES
c = np.sqrt(.5); a = .975
def phi_n(z): return z + (norm.pdf(z) - z * norm.sf(z)) / (1 - a)
def phi_t(z): y = z / c; return z + c * (t.pdf(y, 4) * (4 + y * y) / 3 - y * t.sf(y, 4)) / (1 - a)
g = np.linspace(1.2, 3.4, 111); qn, qt = norm.ppf(a), c * t.ppf(a, 4)
assert abs(phi_n(qn) - 2.338) < .001 and abs(phi_t(qt) - 2.824) < .001 and abs(g[np.argmin(phi_n(g))] - qn) < .02 and abs(g[np.argmin(phi_t(g))] - qt) < .02
F = Fig("tail-var-1-min", 460, 270, "The function z plus the expected excess over z divided by one minus a, for normal and Student losses: each has its minimum at the VaR, and the minimum value is the ES", "The function φ of formula (2) at a = 97.5%, for normal and Student t₄ losses of variance one. The minimum sits at the VaR (dots, 1.96 for both); its height is the ES, 2.34 and 2.82.")
A = F.ax((40, 14, 404, 220), (1.2, 3.4), (2.0, 5.2), equal=False); A.axes("z", "φ(z)", [1.5, 2, 2.5, 3], [2.5, 3, 4, 5]); A.clip()
A.line(Z(g, phi_n(g)), "a", 2); A.line(Z(g, phi_t(g)), "b", 2, True); A.clip(False)
A.line([(qn, 2.0), (qn, phi_t(qt))], "mute", 1); A.dot((qn, phi_n(qn)), "a"); A.dot((qt, phi_t(qt)), "b")
A.text((2.75, phi_n(2.75)), "normal", "s", "a", dx=14, dy=2); A.text((2.75, phi_t(2.75)), "Student", "n", "b", dy=-6); F.save(S)

# ---------- 500-day estimates of a 99% VaR: exact law of the empirical quantile, the 495th smallest = 6th largest of 500
from scipy.stats import binom
def cdf(x, sf): return binom.cdf(5, 500, sf(x))          # P(6th largest <= x) = P(at most 5 days above x)
x = np.linspace(1.5, 4.5, 121); dn = np.gradient(cdf(x, norm.sf), x); dt = np.gradient(cdf(x, lambda v: t.sf(v / c, 4)), x)
F = Fig("tail-var-1-sampling", 460, 250, "Density of the estimated 99% VaR from 500 independent days for normal and Student losses, much wider for the Student", "Density of the 99% VaR estimated by the empirical quantile (the sixth-largest) of 500 independent losses of variance one. Vertical lines: the true values, 2.33 (normal) and 2.65 (Student t₄).")
A = F.ax((20, 14, 424, 200), (1.5, 4.5), (0, 2.8), equal=False); A.axes("estimate", "", [2, 2.5, 3, 3.5, 4], []); A.line(Z(x, dn), "a", 2); A.line(Z(x, dt), "b", 2, True)
vn, vt = norm.ppf(.99), c * t.ppf(.99, 4); assert abs(vn - 2.326) < .001 and abs(vt - 2.649) < .001; A.line([(vn, 0), (vn, 2.5)], "a", 1.1); A.line([(vt, 0), (vt, 1.5)], "b", 1.1, True)
A.text((2.05, 1.9), "normal", "w", "a"); A.text((3.2, .6), "Student", "e", "b"); F.save(S)
