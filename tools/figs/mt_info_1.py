"""Figures for the lesson mt-info-1.   python tools/figs/mt_info_1.py"""
import numpy as np
from scipy.optimize import brentq
from scipy.stats import binom
from figlib import *
S = "mt"

# ---------- five scenarios tilted to a mean of 0.5
x = np.array([-3, -1, 0, 1, 3.]); p = np.array([.1, .2, .4, .2, .1]); q = lambda l: p * np.exp(l * x) / (p @ np.exp(l * x))
lam = brentq(lambda l: q(l) @ x - .5, -3, 3); q1 = q(lam); assert abs(lam - .2256) < 1e-4 and abs(q1 @ np.log(q1 / p) - .0566) < 1e-4
F = Fig("mt-info-1-tilt", 460, 250, "Prior and tilted probabilities of five return scenarios", "Five return scenarios. First bar of each pair: prior. Second bar: the closest law in relative entropy with mean 0.5%. Each prior weight is multiplied by a constant times exp(λx), λ = 0.226.")
a = F.ax((44, 16, 400, 200), (-3.9, 3.9), (0, .45), equal=False); a.axes("", "", [(v, f"{v:+g}%".replace("-", "−") if v else "0") for v in x], [.1, .2, .3, .4], arrows=False)
for xi, pi, qi in zip(x, p, q1):
    for lo, h, c in ((xi - .34, pi, "a"), (xi + .02, qi, "b")): a.poly([(lo, 0), (lo + .32, 0), (lo + .32, h), (lo, h)], c)
a.text((-.3, .4), "prior", "nw", "a"); a.text((.34, q1[2]), "tilted", "ne", "b"); F.save(S)

# ---------- equipartition: law of -log p(X_1..X_n)/n for win probability 0.55
w = .55; H = -w * np.log(w) - (1 - w) * np.log(1 - w); F = Fig("mt-info-1-aep", 460, 260, "Distribution of the average surprise per day for 250 and 2,500 days", "Win probability 0.55. Law of the average surprise −(1/n) log p(X₁,…,Xₙ) for n = 250 and n = 2,500 days, each curve scaled to height 1. The mark at 0.598 is the single most probable sequence, all wins.")
a = F.ax((30, 16, 410, 206), (.59, .75), (0, 1.12), equal=False); a.axes("", "", [(.598, "0.598"), (H, "H = 0.688"), (.73, "0.73")], [], arrows=False)
for n, c in ((250, "a"), (2500, "c")):
    k = np.arange(n + 1); s = -(k * np.log(w) + (n - k) * np.log(1 - w)) / n; f = binom.pmf(k, n, w); m = (s > .59) & (s < .75) & (f > f.max() * 1e-4); o = np.argsort(s[m]); a.line(list(zip(s[m][o].tolist(), (f[m][o] / f.max()).tolist()))[::max(1, m.sum() // 140)], c, 2.2, dash=(n == 250))
a.line([(H, 0), (H, 1.06)], "mute", 1.1, True); a.dot((-np.log(w), 0), "ink"); a.text((.704, .7), "n = 250", "e", "a"); a.text((.6925, .92), "n = 2,500", "e", "c"); a.text((.598, .03), "all wins", "ne", "ink"); assert abs(H - .6881) < 1e-4; F.save(S)
