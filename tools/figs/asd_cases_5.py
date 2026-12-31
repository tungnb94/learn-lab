"""Figure of the lesson asd-cases-5 (expert minutes per accepted exercise, step by step).   python tools/figs/asd_cases_5.py"""
from asd_cases_2_5_lib import path
from math import comb
K, p, r = 20, .3, .4
b = lambda k, n: comb(n, k) * p ** k * (1 - p) ** (n - k)
acc = sum(min(x, 3) * b(x, K) for x in range(K + 1)); reads = sum(b(i, t) for t in range(K) for i in range(min(2, t) + 1))
read = reads * r / acc; assert abs(read - 4 / 3) < 1e-9 and abs(acc - 2.956) < 1e-3 and abs(.0144 / acc - .0049) < 1e-4 and abs(.0018 / acc - .0006) < 1e-4
P = [("draft 20", 0, "a", "0.49 cents"), ("check by code", 0, "g", "about 0"), ("judge ranks", 0, "a", "0.06 cents"), ("designer reads", read, "b", "1.33 min"), ("designer edits", 2.0, "b", "2.00 min"), ("second reader", .7, "c", "0.70 min")]
rows, t = [], 0
for lab, d, c, v in P: rows.append((lab, t, d or .02, c, v)); t += d
assert abs(t - 4.033) < .001
path("asd-cases-5-path", rows, 4.6, [0, 1, 2, 3, 4], "expert minutes",
     "Six steps from draft to approved exercise on an axis of expert minutes. The three machine steps take none and cost about half a cent; reading, editing and the second reader add up to 4 minutes.",
     "Expert minutes and model cost per accepted exercise in our design, 4.0 minutes in all. Writing by hand takes 8.7 with the same assumptions.", left=118, w=448)
