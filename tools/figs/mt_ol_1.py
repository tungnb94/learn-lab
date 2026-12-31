"""Figures for the lesson mt-ol-1.   python tools/figs/mt_ol_1.py"""
import numpy as np
from figlib import *
S = "mt"
# two experts, first loss (1/2, 0), then (0,1), (1,0), (0,1), ...
T = 1000; X = np.zeros((T, 2)); X[0] = (.5, 0); X[1::2] = (0, 1); X[2::2] = (1, 0)
def run(rate):
    L = np.zeros(2); D = 0.; H = 0.; R = []
    for t, l in enumerate(X, 1):
        e = np.log(2) / D if rate == "ada" and D > 0 else np.inf if rate in ("ada", "ftl") else rate
        A = np.where(L == L.min(), 0, -np.inf) if np.isinf(e) else -e * (L - L.min()); w = np.exp(A); w /= w.sum(); h = w @ l
        if rate == "ada": m = (L + l).min() - L.min() if np.isinf(e) else -np.log(w @ np.exp(-e * l)) / e; D += max(0, h - m)
        H += h; L = L + l; R.append(H - L.min())
    return R
safe = np.sqrt(8 * np.log(2) / T); R = {k: run(k) for k in ("ftl", 1., safe, "ada")}
assert abs(R["ftl"][-1] - 499.75) < 1e-9 and abs(R[1.][-1] - 122.6) < .1 and abs(R[safe][-1] - 9.55) < .01 and abs(R["ada"][-1] - 13.17) < .01
F = Fig("mt-ol-1-regret", 460, 290, "Regret against rounds on an alternating loss sequence: follow the leader leaves the picture after 120 rounds, Hedge with rate 1 rises in a straight line, AdaHedge and Hedge with a small rate stay below 14, under the bound 18.6", "Regret on the alternating losses of the first theorem, two experts, 1,000 rounds. Follow the leader (FTL) ends at 500 and Hedge with η = 1 at 123, both far outside the picture. Dashed: the worst-case bound for the tuned fixed rate at T = 1,000.")
A = F.ax((40, 14, 370, 236), (0, 1020), (0, 60), equal=False); A.axes("round", "regret", [250, 500, 750], [20, 40])
A.clip()
for k, col in (("ftl", "c"), (1., "b"), (safe, "a"), ("ada", "g")): A.line([(i + 1, R[k][i]) for i in range(0, T, 8)], col, 2.2)
A.line([(0, np.sqrt(T * np.log(2) / 2))] * 1 + [(1000, np.sqrt(T * np.log(2) / 2))], "a", 1.2, True); A.clip(False)
A.text((92, 46), "FTL", "e", "c", dx=4); A.text((370, 42), "η = 1", "e", "b", dx=2); A.text((600, 10.3), "AdaHedge", "n", "g", dy=-3); A.text((700, 2.9), "η = 0.074", "c", "a"); A.text((880, 18.6), "bound", "n", "a", dy=2); F.save(S)

# 49 industries of the Kenneth French library, 23 December 2015 to 31 December 2025, per cent of capital per year
B = [("bound, largest daily spread", 214.9, "c"), ("bound, AdaHedge, realised V", 52.6, "c"), ("bound, spread of each day", 47.2, "c"), ("realised, follow the leader", 24.7, "a"), ("realised, AdaHedge", 17.8, "a"), ("realised, equal weights", 15.4, "a"), ("realised, Hedge", 15.1, "a")]
F = Fig("mt-ol-1-industries", 460, 250, "Bars of regret per year against the best of 49 industries: worst-case bounds of 215, 53 and 47 per cent, realised regrets of 25, 18, 15 and 15 per cent", "Regret against the best of 49 industries in ten years, in per cent of capital a year. First three bars: worst-case bounds. Last four: what happened. The first bar is cut; at scale it would be four times as long as the second.")
A = F.ax((186, 10, 260, 232), (0, 75), (0, 7), equal=False)
for i, (n, v, col) in enumerate(B):
    y = 6.5 - i; x = min(v, 58); A.poly([(0, y - .3), (x, y - .3), (x, y + .3), (0, y + .3)], col); A.text((0, y), n, "w", "ink", 11.5); A.text((x, y), f"{v:.0f}%", "e", col)
A.line([(50, 6.1), (52, 6.9)], "ink", 1.4); A.line([(52, 6.1), (54, 6.9)], "ink", 1.4); A.line([(0, 0), (0, 7)], "mute", 1.1); F.save(S)
