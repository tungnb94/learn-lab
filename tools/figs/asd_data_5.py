"""Figures of the lesson asd-data-5.   python tools/figs/asd_data_5.py"""
from figlib import *
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier as GB
S = "ai-system-design"; b = 1 / 19; up = lambda p: p / (p + b * (1 - p)); dn = lambda s: b * s / (1 - s + b * s)
assert abs(up(.05) - .5) < 1e-12 and round(up(.16), 3) == .784 and abs(dn(up(.3)) - .3) < 1e-12

# ---------- one training run on simulated students: balanced sample, raw and corrected
def gen(r, n):
    X = r.normal(size=(n, 6)); p = 1 / (1 + np.exp(-(-4.072 + .9 * X[:, 0] + .7 * X[:, 1] - .5 * X[:, 2] + .6 * X[:, 0] * X[:, 1] + .5 * (X[:, 3] ** 2 - 1)))); return X, (r.random(n) < p).astype(int)
r = np.random.default_rng(1000); X, y = gen(r, 6000); i1 = np.flatnonzero(y); i = np.r_[i1, r.permutation(np.flatnonzero(y == 0))[:len(i1)]]
s = GB(max_iter=100, learning_rate=.05, max_leaf_nodes=8, random_state=0).fit(X[i], y[i]).predict_proba((T := gen(np.random.default_rng(99), 100000))[0])[:, 1]
be = len(i1) / (len(y) - len(i1)); c = be * s / (1 - s + be * s); g = np.array_split(np.argsort(s), 10)
raw, cor = [(s[k].mean(), T[1][k].mean()) for k in g], [(c[k].mean(), T[1][k].mean()) for k in g]
assert max(abs(u - v) for u, v in cor) < .06 and raw[5][0] > 5 * raw[5][1]
F = Fig("asd-data-5-prior", 800, 300, "First panel: score after balancing against true probability, a curve far above the diagonal through 0.05, 0.5. Second panel: observed rate against mean score by tenth, raw scores far to the right of the diagonal and corrected scores on it.",
        "First: the score that a balanced sample gives to a true probability p (5% positives). Second: our own run on simulated students, tenths of the test set; open dots raw scores, filled dots after the correction.", (0, 400))
F.title(210, 18, "what balancing does to p"); q = F.ax((44, 34, 330, 222), (0, 1.04), (0, 1.04), equal=False); q.axes("", "", [(.05, "0.05"), (.16, "0.16"), .5, 1], [.5, (up(.16), "0.78"), 1], arrows=False)
q.line([(0, 0), (1, 1)], "mute", 1.3, True); q.curve(up, 0, 1, "a", 2.4, n=140)
for p in (.05, .16): q.line([(p, 0), (p, up(p)), (0, up(p))], "mute", 1); q.dot((p, up(p)), "c", 4.4)
q.text((.4, .78), "after balancing", "c", "a", dx=6); q.text((.62, .5), "no change", "e", "mute"); q.text((.52, 0), "true probability p", "s", "ink", 12.5, dy=18)
F.title(610, 18, "observed rate against score"); q = F.ax((444, 34, 330, 222), (0, .94), (0, .4), equal=False); q.axes("", "", [.2, .4, .6, .8], [.1, .2, .3, .4], arrows=False)
q.line([(0, 0), (.4, .4)], "mute", 1.3, True); q.line(raw, "c", 1.4); q.line(cor, "a", 1.4)
for p in raw: q.dot(p, "c", 4.2, True)
for p in cor: q.dot(p, "a", 4.2)
q.text((.6, .09), "raw", "n", "c"); q.text((.3, .24), "corrected", "nw", "a", dx=-14, dy=0); q.text((.47, 0), "mean score of the tenth", "s", "ink", 12.5, dy=18); F.save(S)
