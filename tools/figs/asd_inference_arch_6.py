"""Figures of the lesson asd-inference-arch-6 (switching models inside a conversation; value of a semantic cache).   python tools/figs/asd_inference_arch_6.py"""
from figlib import *
from statistics import NormalDist as N
S = "ai-system-design"; PR = {"L": (2.5, .10, 10), "S": (.125, .01, .5)}
def conv(seq):
    seen, ctx, tot, out = {"L": 4000, "S": 4000}, 4000, 0, [0]
    for m in seq: w, r, o = PR[m]; ctx += 3100; tot += (seen[m] * r + (ctx - seen[m]) * w + 600 * o) / 1e4; seen[m] = ctx; ctx += 600; out.append(tot)
    return out
C = {s: conv(s) for s in ("LLLLLL", "SLSLSL", "SSSSSL", "SSSSSS")}; assert [round(v[-1], 2) for v in C.values()] == [9.77, 7.87, 6.47, .53]
F = Fig("asd-inference-arch-6-switch", 440, 300, "Cumulated cost of a conversation of six questions under four routes. Always large rises evenly to 9.8 cents. Alternating reaches 7.9. Five small and one large at the end stays near half a cent and then jumps to 6.5. Always small ends at 0.5.",
        "Cumulated cost in US cents of six questions, prices of 30 December 2026, caches still warm. S is the small model, L the large one. The jump is the large model reading the whole conversation for the first time.")
a = F.ax((44, 24, 330, 222), (0, 6), (0, 10.5), equal=False); a.axes("", "cents, cumulated", [1, 2, 3, 4, 5, 6], [2, 4, 6, 8, 10]); a.text((3, 0), "question", "s", "mute", 12.5, dy=32)
for s, c, d in (("LLLLLL", "ink", False), ("SLSLSL", "b", True), ("SSSSSL", "c", False), ("SSSSSS", "g", True)): a.line(list(enumerate(C[s])), c, 2.2, d); a.text((6, C[s][-1]), s, "e", c, 12.5, dx=-4)
F.save(S)

c, pi, P, Q = .0107, .6, N(.93, .03), N(.86, .04)
hit = lambda t: (pi * (1 - P.cdf(t)), (1 - pi) * (1 - Q.cdf(t))); V = lambda t, l: 1000 * (c * sum(hit(t)) - l * hit(t)[1]); eta = lambda t: (1 - pi) * Q.pdf(t) / ((1 - pi) * Q.pdf(t) + pi * P.pdf(t))
G = [.80 + .0001 * i for i in range(2000)]; best = {l: max(G, key=lambda t: V(t, l)) for l in (.1, .5, 2)}
print({l: (round(b, 4), round(V(b, l), 3), round(eta(b), 4), [round(h, 4) for h in hit(b)]) for l, b in best.items()}, round(V(.93, .5), 2), [round(h, 4) for h in hit(.93)])
print('zero .5', next(t for t in G if t > .9 and V(t, .5) > 0), 'range .1', next(t for t in G if V(t, .1) > 0)); F = Fig("asd-inference-arch-6-semantic", 440, 300, "Value of a semantic cache per 1,000 questions against the similarity threshold for three costs of a wrong answer. At 0.10 dollars the curve has a clear maximum near a threshold of 0.93. At 0.50 dollars it is negative up to about 0.97 and close to zero after. At 2 dollars it is never positive.",
        "Value per 1,000 questions for three prices of a wrong answer. Synthetic similarities: 60% of the questions have a stored neighbor with the same answer (normal, mean 0.93, sd 0.03), 40% one with another answer (mean 0.86, sd 0.04).")
a = F.ax((50, 24, 330, 222), (.85, 1), (-10, 6), equal=False); a.axes("", "USD per 1,000 questions", [(.87, "0.87"), (.90, "0.90"), (.93, "0.93"), (.96, "0.96"), (.99, "0.99")], [-8, -4, 0, 4]); a.text((.925, -10), "similarity threshold", "s", "mute", 12.5, dy=32)
a.line([(.85, 0), (1, 0)], "mute", 1.1); a.clip()
for l, k, d in ((.1, "g", False), (.5, "b", True), (2, "c", False)): a.curve(lambda t: V(t, l), .85, 1, k, 2.2, d)
a.clip(False); a.text((.905, 2.6), "wrong answer USD 0.10", "e", "g", 12.5); a.text((.923, -6), "USD 0.50", "w", "b", 12.5); a.text((.955, -5.4), "USD 2", "e", "c", 12.5); F.save(S)
