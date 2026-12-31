"""Figures for the lesson mt-info-3.   python tools/figs/mt_info_3.py"""
import numpy as np
from figlib import *
S = "mt"; Z = lambda x, y: list(zip(map(float, x), map(float, y)))
def gain(q, c): b = np.maximum(0, (q * (1 - c) - (1 - q)) / (1 - c)); return q * np.log1p(b * (1 - c)) + (1 - q) * np.log1p(-b)
q = np.linspace(.5, .56, 121); I = np.log(2) + q * np.log(q) + (1 - q) * np.log(1 - q); assert np.allclose(gain(q, 0), I) and np.all(gain(q, .02) <= I + 1e-15); assert abs(gain(np.array([.55]), .02)[0] - .004049) < 1e-6
F = Fig("mt-info-3-costs", 460, 270, "Growth added by a signal against its hit rate, without costs and with costs of 2 and 5 percent of the win", "Best growth per bet, in 0.001 nats, on an even-money bet when a signal is right with probability q. Without costs it equals the mutual information. With a cost c taken from each win, nothing is earned below a threshold.")
a = F.ax((40, 14, 400, 216), (.5, .562), (0, 7.6), equal=False); a.axes("", "", [.5, .51, .52, .53, .54, .55, .56], [2, 4, 6], arrows=False)
for c, k, d in ((0, "a", False), (.02, "b", False), (.05, "c", True)): a.line(Z(q, gain(q, c) * 1000), k, 2.2, d)
a.text((.5405, 3.6), "c = 0: gain = I", "w", "a", dx=-4, dy=-4); a.text((.5365, .95), "c = 5%", "e", "c", dy=12); a.arrow((.5385, .0056*1000), (.5452, 3.45), "b", 1.2); a.text((.5385, 5.7), "c = 2%", "n", "b", dy=4); F.save(S)

# ---------- wrong belief: true growth against the believed probability
g = np.linspace(.4, .6, 81); W = lambda b: .5 * np.log1p(.5 * b) + .5 * np.log1p(-.4 * b); B = g / .4 - (1 - g) / .5; loss = W(.25) - W(B); KL = .5 * np.log(.5 / g) + .5 * np.log(.5 / (1 - g)); assert np.allclose(loss, KL) and abs(W(.25) - .00621) < 1e-5
F = Fig("mt-info-3-belief", 460, 260, "True growth against the believed probability of the good state", "The stock of the example, +50% or −40% with probability ½. Growth per period, in 0.001 nats, when the position is optimal for the believed probability g. The drop from the top equals KL(f‖g).")
a = F.ax((44, 14, 396, 214), (.4, .605), (-16, 9), equal=False); a.line([(.4, 0), (.605, 0)], "mute", 1.1); a.axes("", "", [.4, .45, .5, .55, .6], [-15, -10, -5, 0, 5], arrows=False); a.line(Z(g, W(B) * 1000), "a", 2.4)
a.arrow((.55, 6.21), (.55, float(W(.475) * 1000) + .3), "c"); a.line([(.5, 6.21), (.555, 6.21)], "mute", 1.1, True); a.text((.553, 4), "loss = KL", "e", "c"); a.dot((.5, 6.21), "a"); a.text((.5, 6.3), "g = truth", "n", "ink"); F.save(S)
