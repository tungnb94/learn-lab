"""Figures for the lesson mt-spec-2.   python tools/figs/mt_spec_2.py"""
import numpy as np
from figlib import *
S = "mt"; Z = lambda x, y: list(zip(map(float, x), map(float, y))); w = np.linspace(0, .5, 141)

# ---------- AR(1) spectra with variance one
f = lambda p, v: (1 - p * p) / (1 - 2 * p * np.cos(2 * np.pi * v) + p * p); u = (np.arange(20000) + .5) / 40000
for p in (-.2, .1, .5, .9): assert abs(f(p, u).mean() - 1) < 1e-6
F = Fig("mt-spec-2-ar1", 460, 260, "Spectra of AR(1) processes with variance one on a logarithmic axis: flat for zero, almost flat for 0.1, steeply falling for 0.9 and slightly rising for minus 0.2", "Spectrum of an AR(1) with variance one, logarithmic vertical axis, for φ = 0.9, 0.5, 0.1 and −0.2. White noise is the level 1. Dashed vertical: the 21-day cycle.")
a = F.ax((44, 14, 402, 210), (0, .53), (np.log10(.04), np.log10(25)), equal=False); a.axes("ω", "f(ω)", [.1, .2, .3, .4, .5], [(np.log10(v), str(v)) for v in (.1, 1, 10)]); a.line([(0, 0), (.5, 0)], "mute", 1)
a.line([(1 / 21, np.log10(.04)), (1 / 21, np.log10(12))], "mute", 1, True)
for p, c, d in ((.9, "a", False), (.5, "b", True), (.1, "g", False), (-.2, "c", True)): a.line(Z(w, np.log10(f(p, w))), c, 2, d)
a.text((.3, np.log10(f(.9, .3))), "φ = 0.9", "n", "a", dx=12, dy=-3); a.text((.42, np.log10(f(.5, .42))), "0.5", "s", "b", dy=2); a.text((.17, np.log10(f(.1, .17))), "0.1", "n", "g", dy=-1); a.text((.4, np.log10(f(-.2, .4))), "−0.2", "n", "c"); F.save(S)

# ---------- Fejer kernels
K = lambda q, v: np.where(v < 1e-9, q, np.sin(np.pi * q * v) ** 2 / (q * np.sin(np.pi * np.maximum(v, 1e-9)) ** 2))
for q, m in ((5, .9165), (21, .9036)): assert abs(K(q, u).mean() - 1) < 1e-4 and abs(K(q, u[u < 1 / q]).sum() / len(u) - m) < 1e-3
F = Fig("mt-spec-2-fejer", 460, 240, "Fejér kernels for q equal to 5 and 21: the second is four times as high and four times as narrow", "The window through which a variance ratio sees the spectrum: F₅ and F₂₁. Both have area one over [−½, ½]. The first zeros are at 1/5 and 1/21.")
a = F.ax((36, 14, 410, 190), (0, .32), (0, 22.5), equal=False); a.axes("ω", "", [(1 / 21, "1/21"), .1, (.2, "1/5"), .3], [5, 10, 15, 20]); v = np.r_[np.linspace(0, .06, 60), np.linspace(.0615, .31, 85)]
a.line(Z(v, K(21, v)), "a", 2); a.line(Z(v[::2], K(5, v[::2])), "b", 2, True); a.math((.027, 13), "F_{21}", "ne", "a"); a.math((.1, 2.9), "F_5", "ne", "b"); F.save(S)

# ---------- where the variance and where the turnover of a momentum position sit
# cumulative shares computed from Kenneth French 49 industry portfolios, daily, position from July 2000 to December 2024 (file downloaded 31 December 2026); the data file is not kept here.
C = [[.0004,.3,0],[.0005,.32,0],[.00065,.361,0],[.00081,.423,.001],[.00097,.5,.001],[.00114,.614,.002],[.0013,.652,.002],[.00162,.73,.003],[.00211,.81,.004],[.00276,.878,.006],[.00357,.904,.007],[.00487,.916,.009],[.00633,.942,.013],[.00828,.952,.015],[.01103,.966,.022],[.01444,.974,.028],[.01898,.98,.037],[.02499,.983,.045],[.03278,.987,.06],[.043,.991,.083],[.05647,.993,.109],[.07431,.995,.146],[.09752,.996,.192],[.12802,.997,.255],[.1681,.998,.337],[.22083,.998,.445],[.28996,.999,.586],[.38066,1,.765],[.43615,1,.875],[.5,1,1]]
C = C[2:]; l = np.log10
F = Fig("mt-spec-2-turnover", 460, 250, "Cumulative share of the variance of a 252-day momentum position reaches almost one before the cumulative share of its squared trades leaves zero", "Share accumulated from slow to fast cycles, logarithmic frequency axis marked by period. Solid: variance of the position. Dashed: mean squared daily change. Vertical: 21 days.")
a = F.ax((44, 14, 402, 196), (l(.0006), l(.56)), (0, 1.08), equal=False); a.axes("", "", [(l(1 / P), str(P)) for P in (1000, 252, 63, 21, 5, 2)], [(.5, "50%"), (1, "100%")]); a.text((l(.0125), 0), "period in days", "s", dy=16)
a.line([(l(c[0]), c[1]) for c in C], "a", 2.2); a.line([(l(c[0]), c[2]) for c in C], "b", 2.2, True); a.line([(l(1 / 21), 0), (l(1 / 21), 1)], "mute", 1, True); a.text((l(.0028), .8), "variance", "e", "a", dx=6); a.text((l(.13), .27), "squared trades", "w", "b", dx=-58, dy=4); F.save(S)
