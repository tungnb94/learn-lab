"""Figure of the lesson agt-preference-1.   python tools/figs/agt_preference_1.py"""
import math
import numpy as np
from figlib import *
S = "ai-agents"
sg = lambda t: 1 / (1 + math.exp(-t))

# expected loss of one pair, and gradient descent on the 10 + 10 + 10 comparisons of the lesson (summed loss, step 0.05)
loss = lambda p: (lambda D: p * math.log1p(math.exp(-D)) + (1 - p) * math.log1p(math.exp(D)))
W = np.array([[0, 8, 10], [2, 0, 10], [0, 0, 0]], float); r = np.zeros(3); keep = set(np.unique(np.round(np.logspace(0, 5, 60)).astype(int)).tolist()); T = []
for t in range(1, 100001):
    G = W / (1 + np.exp(r[:, None] - r[None, :])); r = r + .05 * (G.sum(1) - G.sum(0))
    if t in keep: T.append((math.log10(t), float(r[0] - r[1]), float(r[1] - r[2])))
assert abs(T[-1][1] - math.log(4)) < 1e-3 and abs(T[-1][2] - 11.45) < .02
f = loss(.8); g = loss(1.0); x = np.linspace(-1, 6, 700); assert abs(x[np.argmin([f(v) for v in x])] - math.log(4)) < .02 and all(g(a) > g(b) for a, b in zip(x, x[1:]))

F = Fig("agt-preference-1-separable", 760, 290, "First: expected loss against the gap for a pair won 80 percent of the time, with a minimum, and for a pair always won, which only falls. Second: during training the first gap settles and the second keeps growing.",
        "First: the expected loss of one pair. If the winner wins 80% of the time there is a best gap, log 4 ≈ 1.39 (dot); if it always wins, the curve falls for ever. Second: our own run, the two gaps of the table during gradient descent; the step axis is logarithmic.", (0, 380))
a = F.ax((34, 16, 330, 236), (-1, 6), (0, 1.75), equal=False); a.axes("", "loss", [0, 2, 4, 6], [.5, 1, 1.5]); a.text((6, 0), "gap Δ", "s", dx=-20, dy=17)
a.clip(); a.curve(g, -1, 6, "c", 2.2, True); a.curve(f, -1, 6, "a", 2.2); a.clip(False); a.dot((math.log(4), f(math.log(4))), "a")
a.text((4.3, 1.3), "wins 80%", "w", "a", dx=-6); a.text((4.4, .06), "always wins", "n", "c")
b = F.ax((414, 16, 330, 236), (0, 5.2), (0, 12.6), equal=False); b.axes("", "gap", [(0, "1"), (1, "10"), (2, "100"), (3, "1,000"), (4, "10^4"), (5, "10^5")], [2, 4, 6, 8, 10, 12]); b.text((5.2, 0), "step", "s", dx=-14, dy=17)
b.line([(u, v) for u, v, _ in T], "a", 2.2); b.line([(u, v) for u, _, v in T], "c", 2.2, True); b.text((3.3, 1.4), "good over vague", "s", "a", dy=4); b.text((3.2, 7.4), "vague over leak", "nw", "c")
F.save(S)
