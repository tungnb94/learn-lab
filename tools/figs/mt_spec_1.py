"""Figures for the lesson mt-spec-1.   python tools/figs/mt_spec_1.py"""
import numpy as np
from figlib import *
S = "mt"; Z = lambda x, y: list(zip(map(float, x), map(float, y)))

# ---------- aliasing: a three-day cycle seen every second day
F = Fig("mt-spec-1-alias", 460, 210, "A fast cosine with period three days and a slow cosine with period six days pass through the same points at days 0, 2, 4 and so on", "Thin line: the three-day cycle. Dots: its values on every second day. Dashed: the six-day cycle, which has exactly the same values on those days.")
a = F.ax((26, 14, 420, 170), (0, 12.4), (-1.25, 1.35), equal=False); a.axes("day", "", list(range(0, 13, 2)), [], origin=(0, -1.25))
t = np.linspace(0, 12, 241); a.line(Z(t[::1], np.cos(2 * np.pi * t / 3)), "a", 1.3); a.line(Z(t[::2], np.cos(2 * np.pi * t / 6)), "b", 2, True)
s = np.arange(0, 13, 2); assert np.allclose(np.cos(2 * np.pi * s / 3), np.cos(2 * np.pi * s / 6))
for v in s: a.dot((float(v), float(np.cos(2 * np.pi * v / 3))), "ink", 4)
F.save(S)

# ---------- leakage
n = 250; t = np.arange(n); y = np.cos(2 * np.pi * t / 20); h = .5 * (1 - np.cos(2 * np.pi * (t + .5) / n))
def sh(x): I = np.abs(np.fft.rfft(x)) ** 2; return I / I.sum()
P, Q = sh(y), sh(y * h); j = np.arange(len(P)); far = np.abs(j - 12.5) > 3; assert abs(P[far].sum() - .0678) < .0002 and Q[far].sum() < .0002
F = Fig("mt-spec-1-leak", 460, 260, "Shares of energy by ordinate on a logarithmic scale for a cosine with twelve and a half cycles: without a taper the tails decay slowly, with a Hann taper they fall away fast", "Share of the energy in each ordinate j, logarithmic scale, for a 20-day cycle in 250 days (12.5 cycles). Dots: no taper. Circles: Hann taper.")
a = F.ax((50, 14, 396, 210), (0, 41), (-8.3, .3), equal=False); a.axes("j", "share", [5, 10, 15, 20, 30, 40], [(0, "1"), (-2, "10^{−2}"), (-4, "10^{−4}"), (-6, "10^{−6}"), (-8, "10^{−8}")])
for k in range(1, 40):
    a.dot((k, float(np.log10(P[k]))), "a", 2.8)
    if Q[k] > 10 ** -8.2: a.dot((k, float(np.log10(Q[k]))), "b", 2.8, open=True)
a.text((29, -2.2), "no taper", "n", "a"); a.text((24.5, -5.6), "Hann taper", "e", "b"); F.save(S)
