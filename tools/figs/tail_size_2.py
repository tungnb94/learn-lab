"""Figures for the lesson tail-size-2.   python tools/figs/tail_size_2.py"""
import numpy as np
from figlib import *
S = "tail"; mu, sg, lam, c = .10, .10, .05, .20
g = lambda f, l=lam: f * mu - f * f * sg * sg / 2 + (l * np.log(1 - f * c) if l else 0); A0, B = mu / sg**2, 1 / c
f = (A0 + B - np.sqrt((A0 - B)**2 + 4 * lam / sg**2)) / 2; h = np.linspace(0, 4.9999, 4000); assert abs(h[np.argmax(g(h))] - f) < .003 and abs(f - 4.146) < .001 and abs((mu - lam * c) / (sg**2 + lam * c * c) - 7.5) < 1e-9
F = Fig("tail-size-2-growth", 460, 270, "Long-run growth against position size: without crashes a parabola with its top at 10, with crashes of 20 percent a curve with its top at 4.1 that falls to minus infinity at 5", "Growth per year against size, drift 10%, volatility 10%. Dashed: no crashes, best size 10. Solid: a 20% crash every 20 years on average, best size 4.1, ruin at 5. Open dot: half of the best size.")
A = F.ax((44, 14, 404, 218), (0, 10.6), (-.1, .56), equal=False); A.axes("", "", [2, 4, 6, 8, 10], [(.2, "0.2"), (.4, "0.4")], origin=(0, 0))
A.line([(5, -.1), (5, .54)], "c", 1.3, True); A.curve(lambda x: g(x, 0), 0, 10.5, "b", 1.8, True); H = np.r_[np.linspace(0, 4.9, 90), 5 - np.geomspace(.1, 1.3e-5, 30)]
A.line([(x, g(x)) for x in H if g(x) > -.1], "a", 2.4); A.dot((f, g(f)), "a", 4.2); A.dot((f / 2, g(f / 2)), "a", 4.2, True); A.dot((10, .5), "b", 4)
A.text((5, .03), "ruin at 1/c", "e", "c", dy=-6); A.text((7.2, .36), "no crashes", "e", "b"); A.text((2.5, .08), "with crashes", "e", "a"); A.math((9.9, 0), "f", "ne", "mute")
F.save(S)

# share of 1,244 one-year programmes on the US market, 1926 to 2026, whose floor was broken; lab of the lesson (Kenneth French daily factors, downloaded 31 December 2026)
m = [3, 5, 8, 10, 15]; D = {1: [0, 0, .8, 2.7, 11.4], 3: [0, 1.1, 3.8, 8.0, 15.2], 5: [0, 1.4, 5.8, 11.4, 22.6], 10: [0, 3.5, 12.8, 18.7, 28.1]}
assert all(D[a][i] <= D[b][i] for a, b in ((1, 3), (3, 5), (5, 10)) for i in range(5))
F = Fig("tail-size-2-floor", 460, 250, "Share of one-year programmes with a broken floor against the multiplier, for trading every day, every 3, 5 and 10 days: zero at multiplier 3, up to 28 percent at 15", "Floor at 90% of the start, exposure m times the cushion and at most 100%. Share of one-year programmes that broke the floor. From the lowest line up: trading possible every day, every 3, 5 and 10 days.")
A = F.ax((44, 14, 330, 198), (2.4, 15.6), (0, 30), equal=False); A.axes("m", "", m, [(10, "10%"), (20, "20%")])
for k, col, dash in ((1, "a", False), (3, "g", True), (5, "b", False), (10, "c", True)):
    A.line(list(zip(m, D[k])), col, 2, dash); [A.dot(p, col, 3) for p in zip(m, D[k])]; A.text((15, D[k][-1]), "every day" if k == 1 else f"every {k} days", "e", col)
F.save(S)
