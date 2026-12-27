"""Figure of the lesson asd-data-7.   python tools/figs/asd_data_7.py   (about half a minute)"""
from figlib import *
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold
S = "ai-system-design"; n, k = 120, 20
def top(X, y): Z = (X - X.mean(0)) / X.std(0); return np.argsort(-np.abs(Z.T @ (y - y.mean())))[:k]
def cv(X, y, leak, seed):
    J, s = top(X, y), []
    for tr, te in StratifiedKFold(5, shuffle=True, random_state=seed).split(X, y):
        j = J if leak else top(X[tr], y[tr]); A, B = X[tr][:, j], X[te][:, j]; m, d = A.mean(0), A.std(0)
        s.append(roc_auc_score(y[te], LogisticRegression(C=.1).fit((A - m) / d, y[tr]).predict_proba((B - m) / d)[:, 1]))
    return np.mean(s)
R = []
for p in (20, 50, 100, 200, 500, 1000, 2000, 5000):
    v = []
    for i in range(20): r = np.random.default_rng(i); X = r.normal(size=(n, p)); y = r.permutation(np.r_[np.ones(60), np.zeros(60)]); v.append((cv(X, y, True, i), cv(X, y, False, i)))
    R.append((math.log10(p), *np.mean(v, 0)))
assert R[-1][1] > .93 and all(abs(h - .5) < .05 for *_, h in R) and abs(R[0][1] - R[0][2]) < 1e-9
F = Fig("asd-data-7-select", 440, 290, "Cross-validated AUC on pure noise against the number of candidate features: rising to 0.95 when selection sees all rows, flat at 0.5 when it is repeated in each fold", "Our own run on pure noise: 120 rows, the 20 best of p candidate features, five-fold cross-validation, mean of 20 repetitions. The true AUC is 0.5.")
q = F.ax((44, 34, 376, 206), (1.2, 3.8), (.4, 1.02), equal=False); q.axes("", "", [(1.301, "20"), (2, "100"), (2.699, "500"), (3.301, "2,000"), (3.699, "5,000")], [.5, .6, .7, .8, .9, 1], arrows=False)
q.line([(1.2, .5), (3.78, .5)], "mute", 1.2, True); q.line([(a, b) for a, b, _ in R], "c", 2.2); q.line([(a, h) for a, _, h in R], "g", 2.2)
for a, b, h in R: q.dot((a, b), "c", 4); q.dot((a, h), "g", 4)
q.text((2.35, .86), "selected on all rows", "w", "c", dx=10); q.text((2.9, .5), "selected inside each fold", "n", "g", dy=-10)
q.text((1.2, 1.02), "cross-validated AUC", "ne", "ink", 12.5, dx=-6, dy=-8); q.text((2.5, .4), "candidate features p (logarithmic scale)", "s", "ink", 12.5, dy=18); F.save(S)
