"""Figure of the lesson asd-modeling-6 (a perturbation test).   python tools/figs/asd_modeling_6.py"""
from figlib import *
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier as H
S = "ai-system-design"; QS = [0, .025, .05, .075, .1, .15, .2, .25, .3]; sg = lambda x: 1 / (1 + np.exp(-x))
def data(rng, n):
    a = rng.standard_normal(n); quiz = .6 * a + .8 * rng.standard_normal(n); late = rng.poisson(np.exp(-.5 - .5 * a))
    minutes = np.maximum(0, np.round(60 * np.exp(.8 * a + .35 * rng.standard_normal(n)))); return np.c_[quiz, late, minutes], (rng.random(n) < sg(-1.95 - 1.15 * a - .45 * quiz)).astype(int)
def drop(X, q, rng): X = X.copy(); X[rng.random(len(X)) < q, 2] = 0; return X
rng = np.random.default_rng(3); R = np.zeros((3, len(QS))); reps = 10; kw = dict(max_iter=80, learning_rate=.06, max_leaf_nodes=8, min_samples_leaf=60)
for _ in range(reps):
    X, y = data(rng, 6000); T, t = data(rng, 100000); k = int(.06 * len(T))
    A = H(monotonic_cst=[-1, 1, -1], **kw).fit(X, y); B = H(**kw).fit(X[:, :2], y); C = H(**kw).fit(drop(X, .15, rng), y)
    for j, q in enumerate(QS):
        Q = drop(T, q, rng)
        for i, s in enumerate((A.predict_proba(Q)[:, 1], B.predict_proba(Q[:, :2])[:, 1], C.predict_proba(Q)[:, 1])): R[i, j] += t[np.argsort(-s + 1e-9 * rng.random(len(s)))[:k]].mean() * 120 / reps
print(np.round(R, 1)); assert R[0, 0] > R[1, 0] + 8 and R[0, 2] < R[1, 2] + 1.5 and R[0, 4] < R[1, 4] and (R[2] > R[1]).all() and abs(R[0, 0] - R[2, 0]) < 2
F = Fig("asd-modeling-6-outage", 460, 300, "Failing students found among 120 flagged, against the share of students whose activity log is lost, for three models. Model A starts highest and falls below model B at about four percent.",
        "Our own run on synthetic students (19% fail, 6,000 for training, 100,000 for testing, average of 10 runs): failing students among each 120 flagged. A uses the activity log, B does without it, C is A trained with lost logs added.")
a = F.ax((48, 20, 390, 226), (0, .3), (55, 85), equal=False); a.axes("", "", [0, (.05, "5%"), (.1, "10%"), (.2, "20%"), (.3, "30%")], [60, 70, 80]); a.text((.15, 55), "share of students whose log is lost", "s", "mute", 12.5, dy=18)
for i, (c, d) in enumerate((("a", False), ("b", True), ("g", False))): a.line(list(zip(QS, R[i])), c, 2.4, d)
a.text((.16, R[0, 5]), "A: with the log", "s", "a", 13); a.text((.16, 69.5), "B: without it", "n", "b", 13, dy=2); a.text((.16, 78.5), "C: trained with gaps", "n", "g", 13); F.save(S)
