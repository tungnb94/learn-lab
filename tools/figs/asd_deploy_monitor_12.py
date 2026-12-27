"""Figures for asd-deploy-monitor-12.   python tools/figs/asd_deploy_monitor_12.py"""
from math import sqrt
from figlib import *
S = "ai-system-design"

# ---------- what n random answers buy: interval around 5%, and the bound after no serious error
half = lambda n, p=.05: 1.96 * sqrt(p * (1 - p) / n) * 100
three = lambda n: (1 - .05 ** (1 / n)) * 100
assert abs(half(456) - 2) < .01 and abs(three(299) - 1) < .01 and three(100) < 3
F = Fig("asd-deploy-monitor-12-audit", 460, 286, "Half-width of the 95 percent interval and the upper bound after a clean sample, against the number of answers read", "What a random sample of n answers buys, in percentage points. Upper curve: half-width of the 95% interval when 5% of answers are wrong. Lower curve: the highest rate of serious errors still possible when none was seen.")
a = F.ax((44, 16, 400, 226), (0, 830), (0, 7), equal=False); a.axes("", "points", [200, 400, 600, 800], [1, 2, 3, 4, 5], arrows=True)
a.text((830, 0), "answers read, n", "sw", "mute", dx=6, dy=18)
a.line([(n, half(n)) for n in range(50, 811, 10)], "a", 2.4); a.line([(n, three(n)) for n in range(50, 811, 10)], "c", 2.2, True)
a.dot((456, half(456)), "a"); a.text((456, half(456)), "456: ±2 points", "ne", "a"); a.dot((299, three(299)), "c"); a.text((299, three(299)), "299: at most 1%", "sw", "c", dx=8, dy=2)
F.save(S)

# ---------- calibrated model, flag threshold, help cuts risk by tau
tau, c = .3, .35
obs = lambda p: p if p < c else (1 - tau) * p
assert abs(obs(.4) - .28) < 1e-12 and obs(.4) < obs(.34)
F = Fig("asd-deploy-monitor-12-treated", 460, 300, "Observed failure rate against predicted risk, with a drop at the flag threshold", "A perfectly calibrated model whose flags are acted on (threshold 0.35, help cuts risk by 30%). Solid: observed failure rate. Dashed: what would have happened without help. The gap is the effect of the tutors, not an error of the model.")
a = F.ax((44, 14, 400, 250), (0, .85), (0, .85), equal=False); a.axes("", "observed failure rate", [.2, (.35, "0.35"), .6, .8], [.2, .4, .6, .8])
a.text((.85, 0), "predicted risk", "nw", "mute", dx=4)
a.line([(c, 0), (c, .78)], "mute", 1.1, True); a.text((c, .74), "flagged and helped", "e", "mute"); a.text((c, .74), "not flagged", "w", "mute")
a.line([(0, 0), (c, c)], "a", 2.6); a.line([(c, c), (.8, .8)], "a", 1.8, True); a.line([(c, .7 * c), (.8, .56)], "a", 2.6)
a.dot((c, c), "a", open=True); a.dot((c, .7 * c), "a")
a.arrow((.7, .69), (.7, .5), "g"); a.text((.7, .595), "help", "e", "g"); a.text((.56, .57), "without help", "nw", "a"); a.text((.6, .42), "observed", "se", "a")
F.save(S)
