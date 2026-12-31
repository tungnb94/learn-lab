"""Figures for the lesson mt-ol-2.   python tools/figs/mt_ol_2.py   (about 5 seconds)"""
import numpy as np
from scipy.signal import lfilter
from figlib import *
S = "mt"
# mean that jumps between -1/2 and 1/2 m times in 2,520 days, noise 1; squared distance of the EWMA from the mean, summed
rng = np.random.default_rng(11); T, M = 2520, 200; hl = np.exp(np.linspace(np.log(2), np.log(250), 34)); Wt = 1 - .5 ** (1 / hl); C = {}
for m in (1, 8, 64):
    f = np.zeros((M, T))
    for i in range(M): f[i, rng.choice(np.arange(1, T), m, replace=False)] = 1
    u = (np.cumsum(f, 1) + rng.integers(2, size=(M, 1))) % 2 - .5; y = u + rng.standard_normal((M, T))
    C[m] = [float(((np.c_[np.zeros(M), lfilter([w], [1, -(1 - w)], y, axis=1)[:, :-1]] - u) ** 2).sum(1).mean()) for w in Wt]
best = {m: hl[int(np.argmin(C[m]))] for m in C}; print(best, {m: round(min(C[m]), 1) for m in C}); assert best[1] > best[8] > best[64] and abs(min(C[8]) - 142) < 8
F = Fig("mt-ol-2-halflife", 460, 290, "Realised regret against half-life for a mean with 1, 8 and 64 jumps in ten years; each curve is U-shaped and the minimum moves to shorter half-lives with more jumps", "Our own simulation. Realised dynamic regret of an exponential average in units of σ² over 2,520 days, against its half-life in days (logarithmic scale). The mean jumps by one σ, m times. Dots: the best half-life.")
A = F.ax((46, 14, 360, 236), (np.log(2), np.log(250)), (0, 700), equal=False); A.axes("half-life", "regret", [(np.log(v), str(v)) for v in (5, 10, 20, 50, 100)], [200, 400, 600]); A.clip()
for m, col in ((1, "g"), (8, "a"), (64, "c")): A.line(list(zip(np.log(hl), C[m])), col, 2.2)
A.clip(False)
for m, col in ((1, "g"), (8, "a"), (64, "c")): A.dot((np.log(best[m]), min(C[m])), col, 4)
A.text((np.log(56), 575), "64 jumps", "w", "c"); A.text((np.log(150), 400), "8 jumps", "w", "a", dx=-4); A.text((np.log(150), 105), "1 jump", "n", "g", dy=-8, dx=-10); F.save(S)

# best weight against path length per day, 25,200 days (values printed by the lab of the lesson)
D = {"steady drift": ([12.60, 25.19, 50.37, 100.70, 201.14], [.0103, .0155, .0233, .0388, .0584], "g", .635), "jumps": ([10, 20, 40, 80, 160], [.0190, .0258, .0350, .0476, .0647], "a", .443), "random walk": ([100.40, 200.86, 399.67, 794.81, 1566.71], [.0056, .0103, .0190, .0350, .0647], "c", .893)}
F = Fig("mt-ol-2-scaling", 460, 290, "Best weight against path length per day on logarithmic axes: three straight lines of slope 0.44 for jumps, 0.64 for a steady drift and 0.89 for a random walk, with the rule from the bound dashed", "Our own simulation, 25,200 days. Best weight on today's observation against the path length per day, both on logarithmic scales. Dashed: the weight recommended by the worst-case bound, √((1 + P/B)/T) with B = 6. The slope depends on how the target moves.")
A = F.ax((52, 14, 330, 236), (-3.5, -1.1), (-2.35, -.95), equal=False); lg = np.log10
A.axes("P/T", "weight", [(-3, "0.001"), (-2, "0.01"), (lg(.05), "0.05")], [(-2, "0.01"), (lg(.02), "0.02"), (lg(.05), "0.05")])
for n, (P, w, col, s) in D.items():
    p = [(lg(a / 25200), lg(b)) for a, b in zip(P, w)]; assert abs(np.polyfit(*zip(*p), 1)[0] - s) < .01; A.line(p, col, 2)
    for q in p: A.dot(q, col, 3.2)
X = np.linspace(-3.45, -1.15, 50); A.line([(x, .5 * lg((1 + 10 ** x * 25200 / 6) / 25200)) for x in X], "mute", 1.5, True)
A.text((lg(20 / 25200), lg(.0258)), "jumps", "nw", "a"); A.text((lg(60 / 25200), lg(.0205)), "steady drift", "se", "g", dy=2); A.text((lg(400 / 25200), lg(.019)), "random walk", "se", "c"); A.text((-1.2, lg(.105)), "rule", "w", "mute", dx=-6, dy=-4); F.save(S)
