"""Figures of the lesson asd-modeling-2.   python tools/figs/asd_modeling_2.py   (the tree run takes about a minute)"""
from figlib import *
from math import comb
import numpy as np
from sklearn.tree import DecisionTreeRegressor as DT
S = "ai-system-design"

# ---------- majority votes: independent errors against a mixture of easy and hard cases
V = lambda M, q: sum(comb(M, k) * q ** k * (1 - q) ** (M - k) for k in range(M // 2 + 1, M + 1)); Ms = list(range(1, 42, 2)); ind = [V(M, .7) for M in Ms]; mix = [.6 * V(M, .95) + .4 * V(M, .325) for M in Ms]
assert abs(.6 * .95 + .4 * .325 - .7) < 1e-12 and all(a < b for a, b in zip(ind, ind[1:])) and all(a > b for a, b in zip(mix, mix[1:])) and mix[-1] > .6
F = Fig("asd-modeling-2-vote", 460, 280, "Accuracy of a majority vote against the number of voters, rising to one for independent errors and falling to 0.6 for a mixture of easy and hard cases.",
        "Each voter is right 70% of the time on both lines. What differs is whether the voters fail on the same cases.")
q = F.ax((48, 20, 386, 212), (0, 42), (.5, 1.03), equal=False); q.axes("", "accuracy of the vote", [1, 11, 21, 31, 41], [(.6, "0.6"), (.7, "0.7"), (.8, "0.8"), (1, "1.0")]); q.line([(1, .6), (41, .6)], "mute", 1.2, True)
for y, col in ((ind, "a"), (mix, "c")):
    q.line(list(zip(Ms, y)), col, 2)
    for M, v in list(zip(Ms, y))[::2]: q.dot((M, v), col, 3)
q.text((26, V(25, .7)), "independent errors", "s", "a", dy=10); q.text((25, .63), "easy and hard cases", "n", "c", dy=-2); q.text((30, .6), "share of easy cases", "s", "mute"); q.text((21, .5), "voters M", "s", dy=19); F.save(S)

# ---------- bagged trees and random forest: variance against M
r = np.random.default_rng(3); f = lambda X: 10 * np.sin(2 * X[:, 0]) + 8 * (X[:, 1] > 0) * X[:, 2] + 5 * X[:, 3]; Xt = r.normal(size=(300, 6)); R, N, B = 150, 200, 50; pick = (1, 2, 3, 5, 10, 20, 50); res = {}
for name, kw in (("bag", {}), ("rf", dict(max_features=2))):
    P = np.zeros((R, B, 300))
    for d in range(R):
        X = r.normal(size=(N, 6)); y = f(X) + r.normal(0, 6, N)
        for m in range(B): i = r.integers(0, N, N); P[d, m] = DT(random_state=int(r.integers(1e9)), **kw).fit(X[i], y[i]).predict(Xt)
    s2 = P.var(0, ddof=1).mean(); vb = P.mean(1).var(0, ddof=1).mean(); rho = (vb * B / s2 - 1) / (B - 1); res[name] = (s2, rho, [P[:, :m].mean(1).var(0, ddof=1).mean() for m in pick]); print(name, round(s2, 1), round(rho, 3), round(rho * s2, 1), [round(v, 1) for v in res[name][2]], "bias2", round(((P.mean((0, 1)) - f(Xt)) ** 2).mean(), 1))
assert res["rf"][1] < res["bag"][1] and res["rf"][0] > res["bag"][0]
F = Fig("asd-modeling-2-trees", 460, 280, "Prediction variance against the number of trees for bagging and for a random forest; both fall to a floor, the forest to a lower one.",
        "Our own run: synthetic data, 150 training sets of 200 rows. Dots: measured. Curves: ρσ² + (1 − ρ)σ²/M. Dashed: the floors ρσ².")
q = F.ax((48, 20, 386, 212), (-.05, 1.85), (0, 122), equal=False); q.axes("", "variance", [(math.log10(m), str(m)) for m in pick if m != 3], [25, 50, 75, 100])
for name, col, op in (("bag", "a", False), ("rf", "b", True)):
    s2, rho, v = res[name]; q.curve(lambda u: rho * s2 + (1 - rho) * s2 / 10 ** u, 0, 1.75, col, 2, n=60); q.line([(0, rho * s2), (1.75, rho * s2)], col, 1.2, True)
    for m, y in zip(pick, v): q.dot((math.log10(m), y), col, 3.8, op)
q.text((.1, 92), "random forest", "e", "b"); q.text((.0, 46), "bagging", "e", "a", dx=-4); q.text((.9, 0), "trees M", "s", dy=19); F.save(S)
