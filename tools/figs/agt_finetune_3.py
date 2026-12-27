"""Figures for the lesson agt-finetune-3 (the training set).   python tools/figs/agt_finetune_3.py"""
from figlib import *
import numpy as np
from statistics import NormalDist
S = "ai-agents"; sharp = lambda e, t: 0 if e <= 0 else 1 if e >= 1 else 1 / (1 + ((1 - e) / e) ** (1 / t))
assert abs(sharp(.1, .7) - .0415) < 1e-3 and sharp(.3, 1) == .3 or abs(sharp(.3, 1) - .3) < 1e-9
F = Fig("agt-finetune-3-errors", 440, 300, "Share of bad replies against the share of bad labels for three decoding temperatures", "One prompt, one good reply and one bad one: share of bad replies produced against the share e of bad labels. Sampling at temperature 1 copies e, temperature 0.7 shrinks small shares, greedy decoding jumps from 0 to 1 at one half.")
a = F.ax((52, 14, 370, 246), (0, 1), (0, 1), equal=False); P = [(v, f"{round(100 * v)}%") for v in (0, .25, .5, .75, 1)]; a.axes("", "", P, P, arrows=False)
a.line([(0, 0), (1, 1)], "a", 2.2); a.curve(lambda e: sharp(e, .7), 0, 1, "b", 2, True); a.line([(0, .004), (.5, .004), (.5, 1), (1, 1)], "c", 2.2)
a.text((.27, .33), "T = 1", "w", "a", 13); a.text((.36, .2), "T = 0.7", "e", "b", 13, dx=-6, dy=6); a.text((.5, .85), "greedy", "w", "c", 13); a.text((.5, 0), "share of bad labels", "s", "mute", 12, dy=20); F.save(S)

# learning curve on 100 dev items: one truth, repeated experiments
n = [125, 250, 500, 1000]; p = np.array([.40, .46, .50, .52]); r = np.sin(.2 * np.pi); thr = np.array([NormalDist().inv_cdf(q) for q in p])
def sims(R, rng): z = rng.standard_normal((R, 100, 1)); e = rng.standard_normal((R, 100, 4)); return np.sqrt(r) * z + np.sqrt(1 - r) * e < thr
X = sims(20000, np.random.default_rng(1)); m = X.mean(1); print("discordant 500 v 1000", (X[..., 2] != X[..., 3]).mean(), "sd of a point", m.std(0), "sd of 1000-500", (m[:, 3] - m[:, 2]).std())
print("rises at every step", (np.diff(m, axis=1) > 0).all(1).mean(), "1000 strictly best", (m[:, 3] > m[:, :3].max(1)).mean(), "500 >= 1000", (m[:, 2] >= m[:, 3]).mean())
w = np.array([-1.5, -.5, .5, 1.5]) / 5; sl = m @ w; print("slope per doubling: true", p @ w, "sd", sl.std(), "slope < 0", (sl < 0).mean())
Y = sims(4, np.random.default_rng(7)).mean(1)
F = Fig("agt-finetune-3-curve", 440, 290, "One true learning curve and four simulated measurements of it on 100 items", "Our own simulation, not a measurement of any model: one assumed true curve (heavy) and four repetitions of the experiment, each scored on 100 dev items. Numbers of training examples on a log scale.")
a = F.ax((48, 14, 376, 230), (-.3, 3.3), (.25, .65), equal=False); a.axes("", "", [(i, f"{v:,}") for i, v in enumerate(n)], [(v, f"{round(100 * v)}%") for v in (.3, .4, .5, .6)], arrows=False)
for y in Y: a.line(list(enumerate(y)), "mute", 1.5, True); [a.dot((i, v), "mute", 2.8) for i, v in enumerate(y)]
a.line(list(enumerate(p)), "a", 3); a.text((1.5, .25), "training examples", "s", "mute", 12, dy=20); a.text((-.2, .63), "pass rate on dev", "e", "mute", 12.5, dx=-4); print(Y); F.save(S)
