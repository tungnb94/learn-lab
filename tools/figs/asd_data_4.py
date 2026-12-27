"""Figures of the lesson asd-data-4.   python tools/figs/asd_data_4.py"""
from figlib import *
S = "ai-system-design"

# ---------- majority vote: independent errors against a quarter of ambiguous messages
P = lambda a, n: sum(math.comb(n, k) * a ** k * (1 - a) ** (n - k) for k in range((n + 1) // 2, n + 1)); N = range(1, 16, 2)
ind, mix = [(n, P(.8, n)) for n in N], [(n, .75 * P(.9, n) + .25 * .5) for n in N]
assert abs(ind[0][1] - mix[0][1]) < 1e-12 and [round(ind[1][1], 3), round(mix[1][1], 3)] == [.896, .854] and all(b < .875 for _, b in mix)
F = Fig("asd-data-4-vote", 440, 290, "Accuracy of a majority vote against the number of annotators: with independent errors it approaches 1, with a quarter of ambiguous messages it stops below 0.875", "Accuracy of the majority of n annotators who are each right 80% of the time. The two curves differ only in where the errors fall.")
q = F.ax((44, 34, 376, 206), (0, 16.4), (.76, 1.01), equal=False); q.axes("", "", list(range(1, 16, 2)), [.8, .9, 1], arrows=False)
q.line([(0, .875), (16, .875)], "mute", 1.3, True); q.line(ind, "a", 2.2); q.line(mix, "b", 2.2)
for p in ind: q.dot(p, "a", 4)
for p in mix: q.dot(p, "b", 4)
q.text((9, .985), "errors independent", "s", "a", dy=22); q.text((10.4, .875), "a quarter ambiguous", "s", "b", dy=10); q.text((16, .875), "0.875", "nw", "mute", dx=4)
q.text((0, 1.01), "accuracy of the majority", "ne", "ink", 12.5, dx=-36, dy=-10); q.text((8, .76), "number of annotators n", "s", "ink", 12.5, dy=18); F.save(S)

# ---------- window length: what a window misses, what it costs in fresh data
F_ = lambda H: 1 - math.exp(-H / 21); hid = lambda H: .2 * (1 - F_(H)) / (1 - .2 * F_(H)); assert [round(hid(H), 3) for H in (14, 28, 56)] == [.114, .062, .017]
F = Fig("asd-data-4-window", 440, 290, "Against the window length: share of rows labeled zero that belong to later dropouts falls, share of the term's snapshot days without a final label rises", "Both prices of the window H. Falling: share of the rows labeled 0 that drop out later in the term. Rising: share of a 120-day term whose rows have no final label yet.")
q = F.ax((44, 34, 376, 206), (0, 64), (0, .56), equal=False); q.axes("", "", [7, 14, 28, 42, 56], [(.1, "10%"), (.2, "20%"), (.3, "30%"), (.4, "40%"), (.5, "50%")], arrows=False)
q.curve(hid, 0, 62, "c", 2.4); q.curve(lambda H: H / 120, 0, 62, "a", 2.4)
for H in (14, 28, 56): q.dot((H, hid(H)), "c", 4); q.dot((H, H / 120), "a", 4)
q.text((44, .06), "missed dropouts", "n", "c", dy=-2); q.text((40, .36), "rows without a label", "nw", "a", dx=16); q.text((0, .56), "share", "ne", "ink", 12.5, dx=-6, dy=-8); q.text((32, 0), "window H in days", "s", "ink", 12.5, dy=18); F.save(S)
