"""Figures for agt-preference-3, -4 and -5.   python tools/figs/agt_preference_3.py"""
import numpy as np
from scipy.optimize import brentq
from figlib import *
S = "ai-agents"
Z = lambda x, y: list(zip(map(float, x), map(float, y)))
sg = lambda u: 1 / (1 + np.exp(-u))


def plot(F, box, x, y, xl="", yl="", xt=(), yt=(), **k):
    a = F.ax(box, x, y, equal=False); a.axes("", yl, xt, yt, **k); o = k.get("origin") or (x[0], y[0])
    if xl: a.text((x[1], o[1]), xl, "nw", "mute", dx=4)
    return a


# ---------- agt-preference-3: chosen reply sinks (DPO), held up by a supervised term
PHI = np.array([[1, 1], [3, 0], [0, 0.]]); p0 = np.array([.05, .05, .9]); m = p0 @ PHI
def pol(t): q = p0 * np.exp(PHI @ t); return q / q.sum()
def run(lam, beta=.1, eta=.05, n=5000):
    t = np.zeros(2); out = []
    for _ in range(n + 1):
        p = pol(t); h = np.log(p[0] / p0[0]) - np.log(p[1] / p0[1]); out.append((h, *p))
        t = t + eta * (beta * sg(-beta * h) * (PHI[0] - PHI[1]) + lam * (PHI[0] - p @ PHI))
    return np.array(out)
A, B = run(0), run(.05); gw, gl = PHI[0] - m, PHI[1] - m
assert gw @ gl > gw @ gw and np.all(np.diff(A[:, 1]) < 0) and np.all(np.diff(A[:, 0]) > 0) and B[4000, 1] > .8 and abs(B[1000, 1] - .327) < .002
F = Fig("agt-preference-3-displacement", 760, 280, "Probabilities of the three replies against the gap, for DPO alone and for DPO with a supervised term", "Our own run of the toy: probability of each reply against the gap h, as training proceeds. First: DPO alone, the chosen reply falls to zero with the rejected one. Second: DPO plus a supervised term (λ = 0.05), the chosen reply wins.", (0, 380))
for x0, O, t in ((0, A, "DPO"), (380, B, "DPO + supervised term")):
    O = O[O[:, 0] <= 20]; O = O[np.unique(np.searchsorted(O[:, 0], np.linspace(0, O[-1, 0], 110)))]
    a = plot(F, (x0 + 40, 28, 326, 214), (0, 21), (0, 1.06), "", "", [0, 5, 10, 15, 20], [.5, 1]); F.title(x0 + 203, 16, t); a.text((21, 0), "gap h (nats)", "nw", "mute")
    a.line(Z(O[:, 0], O[:, 3]), "mute", 2, True); a.line(Z(O[:, 0], O[:, 2]), "c", 2); a.line(Z(O[:, 0], O[:, 1]), "a", 2.4)
    if x0 == 0: a.text((10, .93), "generic", "c"); a.text((3.2, .08), "chosen and rejected", "ne", "a")
    else: a.text((17.5, .86), "chosen", "nw", "a"); a.text((6.4, .8), "generic", "e", "mute"); a.text((1.4, .015), "rejected", "ne", "c", dx=6, dy=2)
F.save(S)

# ---------- agt-preference-3: the gap over training time
def gap(t, b, K=2.0): return brentq(lambda u: u + np.exp(u) - 1 - b * b * K * t, 0, 80) / b
assert abs(gap(1e4, .1) - 52.8) < .1 and abs(gap(1e4, .3) - 25) < .1
T = np.linspace(1, 5, 90); ipo = lambda t, H=10: H * (1 - np.exp(-2 * 2 * .01 * t))     # d/dt h = 2 K c (H - h), loss scaled by c = 0.01
F = Fig("agt-preference-3-gap", 460, 280, "Gap against training time for DPO with two values of beta and for IPO", "Gap h on one pair whose winner never changes, against training time (step size times steps, logarithmic axis), with ‖g_w − g_l‖² = 2. DPO grows without end for every β, which only changes the pace. IPO, here with target 10 nats and its loss scaled by 0.01, stops.")
a = plot(F, (44, 14, 400, 230), (1, 5.05), (0, 84), "training time", "h", [(k, f"10{'⁰¹²³⁴⁵'[k]}") for k in range(1, 6)], [20, 40, 60, 80])
a.line([(t, gap(10 ** t, .1)) for t in T], "c", 2.3); a.line([(t, gap(10 ** t, .3)) for t in T], "b", 2.3, True); a.line([(t, float(ipo(10 ** t))) for t in T], "a", 2.3)
a.text((4.1, gap(10 ** 4.1, .1)), "DPO, β = 0.1", "nw", "c"); a.text((4.35, gap(10 ** 4.35, .3)), "DPO, β = 0.3", "nw", "b", dy=-4); a.text((3.2, 10), "IPO", "s", "a"); F.save(S)

# ---------- agt-preference-4: penalty threshold
q, ms, f = .25, .2, .05; L0, L1 = 1 - q, (1 - q) / (1 - ms - f); assert L0 == .75 and abs(L1 - 1) < 1e-12
F = Fig("agt-preference-4-penalty", 460, 280, "Expected reward of a leak and of a hint against the penalty, with a perfect and an imperfect judge", "Expected reward of a leak (falling lines) and of an honest hint with q = 0.25, against the penalty λ. Solid: perfect judge, crossing at λ = 0.75. Dashed: a judge that misses 20% of leaks and rejects 5% of good hints, crossing at λ = 1.")
a = plot(F, (44, 14, 400, 230), (0, 1.65), (-.65, 1.1), "", "reward", [(.75, "0.75"), (1, "1"), (1.5, "1.5")], [(0, "0"), (.5, "0.5"), (1, "1")], origin=(0, -.65)); a.text((.35, -.65), "penalty λ", "n", "mute")
a.line([(0, 1), (1.6, -.6)], "c", 2.3); a.line([(0, 1), (1.6, 1 - 1.6 * (1 - ms))], "c", 2, True); a.line([(0, q), (1.6, q)], "a", 2.3); a.line([(0, q), (1.6, q - 1.6 * f)], "a", 2, True)
a.dot((L0, q)); a.dot((L1, q - L1 * f)); a.text((.3, .74), "leak", "ne", "c", dx=4, dy=-4); a.text((.25, q), "honest hint", "n", "a"); F.save(S)

# ---------- agt-preference-5: the rule as a map of the two observed differences
root = lambda z, c: brentq(lambda d: d - c - z * np.sqrt(1.3 * (.3 - d * d) / 200), -.3, .3) * 100
x1, y1 = root(1.96, 0), root(1.645, -.10); assert abs(x1 - 8.5) < .1 and abs(y1 + 2.7) < .1
F = Fig("agt-preference-5-rule", 460, 320, "Map of decisions by the observed gain over prompt plus filter and the observed difference to the strong model", "The rule for 100 families of 2 items and 30% discordance, as a map of the two observed differences in points. The borders are where the 95% interval just clears 0 and the 90% interval just clears −10.")
a = F.ax((46, 14, 400, 262), (-10, 26), (-20, 12), equal=False)
a.poly([(-10, -20), (x1, -20), (x1, 12), (-10, 12)], "mute", edge=False); a.poly([(x1, -20), (26, -20), (26, y1), (x1, y1)], "b", edge=False); a.poly([(x1, y1), (26, y1), (26, 12), (x1, 12)], "g", edge=False)
a.line([(x1, -20), (x1, 12)], "ink", 1.6); a.line([(x1, y1), (26, y1)], "ink", 1.6); a.line([(0, -20), (0, -7.5)], "mute", 1.1, True)
for x in (-10, 0, 10, 20): a.text((x, -20), str(x).replace("-", "−"), "s", "mute")
for y in (-20, -10, 0, 10): a.text((-10, y), str(y).replace("-", "−"), "w", "mute")
a.text((8, -20), "observed gain over prompt + filter", "s", "mute", dy=20); a.text((-10, 12), "tuned − strong", "se", "ink")
a.text((-.7, -3), "gain not shown:", "c", "ink"); a.text((-.7, -5.3), "keep prompt + filter", "c", "ink")
a.text((17.2, 6), "adopt, if calls", "c", "ink"); a.text((17.2, 3.7), "exceed break-even", "c", "ink"); a.text((17.2, -10), "tie not shown:", "c", "ink"); a.text((17.2, -12.3), "use the strong model", "c", "ink"); F.save(S)
