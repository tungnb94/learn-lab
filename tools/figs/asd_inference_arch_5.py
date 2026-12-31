"""Figures of the lesson asd-inference-arch-5 (static against continuous batching; time per token against load).   python tools/figs/asd_inference_arch_5.py"""
from figlib import *
import heapq
import numpy as np
S = "ai-system-design"
LEN = [100, 200, 300, 1000, 500, 100, 300, 200, 400, 100, 200, 300]
def static():
    out, t = [], 0
    for i in range(0, 12, 4): out += [(j, t, t + LEN[i + j]) for j in range(4)]; t += max(LEN[i:i + 4])
    return out, t
def cont():
    h = [(0, j) for j in range(4)]; heapq.heapify(h); out = []
    for n in LEN: t, j = heapq.heappop(h); out.append((j, t, t + n)); heapq.heappush(h, (t + n, j))
    return out, max(e for _, _, e in out)
(A, TA), (B, TB) = static(), cont(); assert sum(LEN) == 3700 and TA == 1900 and TB == 1000 and round(3700 / 4 / TA, 3) == .487
F = Fig("asd-inference-arch-5-slots", 640, 236, "Two timelines of four slots serving the same twelve requests. In fixed groups of four the slots stand empty behind the longest request of each group and the work takes 1,900 steps. With replacement at every step it takes 1,000 steps.",
        "Twelve answers of 100 to 1,000 tokens in four slots; the number is the length in tokens. First: fixed groups. Second: a free slot is filled at once. Computed for steps of equal duration.", panels=(0, 320))
for x0, ev, T, ttl in ((0, A, TA, "fixed groups"), (320, B, TB, "continuous")):
    F.title(x0 + 160, 18, ttl); a = F.ax((x0 + 14, 30, 292, 172), (0, 2000), (0, 4), equal=False)
    for j, s, e in ev:
        a.poly([(s + 6, 3 - j + .12), (e - 6, 3 - j + .12), (e - 6, 3 - j + .88), (s + 6, 3 - j + .88)], "a" if x0 else "b", w=1.2)
        if e - s >= 200: a.text(((s + e) / 2, 3 - j + .5), str(e - s), "c", "ink", 11.5)
    a.line([(T, 0), (T, 4)], "c", 1.6, True); a.text((T, 0), f"{T:,} steps", "s", "c", 12.5, dx=-14 if T > 1500 else 0)
F.save(S)

a0, kb, R = 16e9 / 3.35e12, 131072 / 3.35e12, 25000.
def sim(lam, Pu, chunk=512, T=1500, seed=1, P=3000, O=400, warm=200):
    g = np.random.default_rng(seed); n = int(lam * T * 1.4) + 50; arr = np.cumsum(g.exponential(1 / lam, n)); out = g.geometric(1 / O, n)
    q, t, age, rem, left, cur, num, den = 0, 0., np.zeros(0), np.zeros(0, int), 0., -1, 0., 0
    while t < T:
        if cur < 0 and arr[q] <= t: cur = q; q += 1; left = Pu
        if cur < 0 and len(rem) == 0: t = arr[q]; continue
        c = min(left, chunk) if cur >= 0 else 0; dt = a0 + kb * (P * len(age) + age.sum()) + c / R; t += dt
        if t > warm: num += dt * len(rem); den += len(rem)
        k = rem > 1; age, rem = age[k] + 1, rem[k] - 1
        if cur >= 0:
            left -= c
            if left <= 0:
                if out[cur] > 1: age, rem = np.append(age, 1), np.append(rem, out[cur] - 1)
                cur = -1
    return 1e3 * num / den
lm = {Pu: 1 / (Pu / R + kb * 3400 * 400) for Pu in (3000, 1612)}; th = lambda l, Pu: a0 * 1e3 / (1 - l / lm[Pu])
assert round(lm[3000], 2) == 5.77 and round(lm[1612], 2) == 8.50
F = Fig("asd-inference-arch-5-load", 440, 300, "Mean time per output token against questions per second. Both curves start at 4.8 milliseconds and rise without limit, without prefix cache near 5.8 questions a second, with it near 8.5. Simulated points lie slightly above the curves.",
        "Mean time per output token: formula (lines) and our own simulation of the same model (dots; 1,300 s of random arrivals, seed 1). It is a model of a card with 3.35 TB/s, not a measurement on one.")
a = F.ax((50, 24, 360, 222), (0, 9), (0, 40), equal=False); a.axes("", "ms per output token", [2, 4, 6, 8], [10, 20, 30]); a.text((4.5, 0), "questions per second on one card", "s", "mute", 12.5, dy=18)
for Pu, c, ls, d in ((3000, "c", (1, 2, 3, 4), True), (1612, "a", (1, 2, 3, 4, 5, 6), False)):
    a.curve(lambda l: th(l, Pu), 0, lm[Pu] * (1 - a0 * 1e3 / 38), c, 2.2, d)
    for l in ls: v = sim(l, Pu); assert 0 < v / th(l, Pu) - 1 < .13, (l, Pu, v, th(l, Pu)); a.dot((l, v), c, 3.8)
a.text((4.75, 30), "no prefix cache", "w", "c", 13); a.text((7.1, 24), "1,388 of 3,000", "e", "a", 12.5, dx=4, dy=16); a.text((7.1, 24), "tokens reused", "e", "a", 12.5, dx=4, dy=31); F.save(S)
