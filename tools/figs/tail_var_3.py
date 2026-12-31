"""Figures for the lesson tail-var-3.   python tools/figs/tail_var_3.py"""
import numpy as np
from scipy.stats import binom
from figlib import *
S = "tail"; Z = lambda x, y: list(zip(map(float, x), map(float, y)))

# ---------- what the traffic light says about a wrong model
p = np.linspace(.002, .06, 100); g, r = binom.cdf(4, 250, p), binom.sf(9, 250, p); y = 1 - g - r
assert abs(binom.cdf(4, 250, .02) - .4387) < 1e-3 and abs(binom.sf(9, 250, .02) - .0304) < 1e-3
F = Fig("tail-var-3-zones", 460, 260, "Probability of the green, yellow and red zone in 250 days against the true exceedance probability", "Probability of each zone after 250 independent days, against the true exceedance probability. The model claims 1%. At a true 2% the green zone still has probability 44%.")
A = F.ax((40, 14, 404, 208), (0, .061), (0, 1.05), equal=False); A.axes("", "", [(v, f"{100 * v:g}%") for v in (.01, .02, .03, .04, .05)], [(.5, "0.5"), (1, "1")])
A.line(Z(p, g), "g", 2.2); A.line(Z(p, y), "b", 2, True); A.line(Z(p, r), "c", 2.6); A.line([(.02, 0), (.02, 1)], "mute", 1)
A.text((.0135, .86), "green", "e", "g"); A.text((.0285, .70), "yellow", "n", "b"); A.text((.05, .9), "red", "nw", "c"); F.save(S)

# ---------- two laws with the same ES whose mixture has a larger one
LA, LB = [(.9, 0), (.1, 4)], [(.975, 0), (.025, 8)]; phi = lambda law, z: z + sum(q * max(l - z, 0) for q, l in law) / .05
mix = [(q / 2, l) for q, l in LA + LB]; z = np.linspace(-1, 6, 141); fa, fb, fm = ([phi(k, v) for v in z] for k in (LA, LB, mix))
assert abs(min(fa) - 4) < 1e-9 and abs(min(fb) - 4) < 1e-9 and abs(min(fm) - 5) < 1e-9
F = Fig("tail-var-3-mixture", 460, 270, "The functions whose minima are the ES of law A, of law B and of their mixture: both minima are 4, at different places, and the minimum of the average is 5", "The function φ of the two laws A (solid) and B (dashed) and of their half-half mixture (thick). Both laws have minimum 4, at different z. The average of the two curves has minimum 5.")
A = F.ax((34, 14, 410, 220), (-1, 6), (2.5, 9), equal=False); A.axes("z", "φ(z)", [0, 2, 4], [4, 5, 6, 8]); A.clip(); A.line(Z(z, fa), "a", 1.8); A.line(Z(z, fb), "b", 1.8, True); A.line(Z(z, fm), "g", 2.8); A.clip(False)
A.dot((4, 4), "a"); A.dot((0, 4), "b"); A.dot((4, 5), "g"); A.text((3.0, 5.0), "A", "sw", "a", dy=4); A.text((2.9, 5.45), "mixture", "n", "g", dy=-6); A.text((1.2, 4.6), "B", "se", "b"); F.save(S)
