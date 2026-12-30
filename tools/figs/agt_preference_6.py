"""Figures for agt-preference-6.   python tools/figs/agt_preference_6.py"""
import numpy as np
from figlib import *
S = "ai-agents"


def plot(F, box, x, y, xl="", yl="", xt=(), yt=(), **k):
    a = F.ax(box, x, y, equal=False); a.axes("", yl, xt, yt, **k)
    if xl: a.text(((x[0] + x[1]) / 2, y[0]), xl, "s", "mute", dy=19)
    return a


# ---------- the mask: which tokens of a trajectory carry a term of the policy gradient
F = Fig("agt-preference-6-mask", 460, 176, "One trajectory as a strip of tokens: task, model turns and tool results, with the loss mask below", "One trajectory as the trainer sees it. The model reads every token, but only the tokens it wrote (mask 1) enter the loss. The bracket under the strip marks what all of them share: one return.")
a = F.ax((10, 10, 440, 156), (0, 440), (0, 156), equal=False)
segs = [(0, 52, "task", "mute", "–"), (52, 116, "turn 1", "a", "1"), (116, 216, "result 1", "c", "0"), (216, 276, "turn 2", "a", "1"), (276, 376, "result 2", "c", "0"), (376, 440, "answer", "a", "1")]
for x0, x1, t, c, m in segs:
    a.poly([(x0 + 1, 84), (x1 - 1, 84), (x1 - 1, 124), (x0 + 1, 124)], c); a.text(((x0 + x1) / 2, 104), t, "c", "ink"); a.text(((x0 + x1) / 2, 66), m, "c", c if c != "mute" else "mute", 14)
a.text((0, 146), "written by the model (turns, answer) or by the environment (results)", "e", "mute", dx=-6)
a.text((0, 44), "loss mask: 1 = trained on, 0 = read only", "e", "mute", dx=-6)
a.line([(53, 26), (53, 18), (439, 18), (439, 26)], "ink", 1.4); a.text((246, 8), "one return R for all turns", "c", "ink"); F.save(S)

# ---------- share of groups with a signal against the reliability of one turn
G = 8; m = lambda p, H: 1 - p ** (H * G) - (1 - p ** H) ** G
lo = .0829959573
assert abs(m(lo, 1) - .5) < 1e-6 and abs(m(lo ** (1 / 20), 20) - .5) < 1e-6 and round(lo ** (1 / 20), 3) == .883
P = np.r_[np.linspace(0, .8, 50), np.linspace(.8, 1, 90)[1:]]
F = Fig("agt-preference-6-window", 460, 290, "Share of groups of eight with mixed rewards against per-turn reliability, for 1, 5 and 20 turns", "Share of groups of 8 rollouts that contain both a success and a failure, if every turn must go right and each does so with probability p. With more turns the useful range of p becomes narrow and moves toward 1.")
a = plot(F, (44, 14, 400, 222), (0, 1.03), (0, 1.06), "reliability of one turn, p", "mixed groups", [(.25, "0.25"), (.5, "0.5"), (.75, "0.75"), (1, "1")], [(.5, "0.5"), (1, "1")])
a.line([(0, .5), (1, .5)], "mute", 1, True)
for H, c, d in ((1, "b", False), (5, "a", False), (20, "c", True)): a.line([(float(p), float(m(p, H))) for p in P], c, 2.3, d)
a.text((.16, .74), "1 turn", "nw", "b", dy=-6); a.text((.62, .56), "5 turns", "nw", "a", dy=-4); a.text((.845, .17), "20 turns", "w", "c", dx=-6); F.save(S)

# ---------- toy: error of five estimators of the same gradient
H, K = 8, 6; pg, pb = .8, .3          # turns, steps of progress needed; P(progress | good action), P(progress | bad action)


def exact(P):
    V = np.zeros((H + 1, H + 2)); V[H, K:] = 1; g = np.zeros((H, H + 1)); d = np.zeros((H + 1, H + 2)); d[0, 0] = 1; Q = np.zeros((H, H + 1, 2))
    for t in range(H - 1, -1, -1):
        for k in range(t + 1):
            for a, p in ((0, pb), (1, pg)): Q[t, k, a] = p * V[t + 1, k + 1] + (1 - p) * V[t + 1, k]
            V[t, k] = (1 - P) * Q[t, k, 0] + P * Q[t, k, 1]
    for t in range(H):
        for k in range(t + 1):
            u = (1 - P) * pb + P * pg; d[t + 1, k + 1] += d[t, k] * u; d[t + 1, k] += d[t, k] * (1 - u); g[t, k] = d[t, k] * P * (1 - P) * (Q[t, k, 1] - Q[t, k, 0])
    return V, g.ravel()


def run(M=40000, seed=0):
    rng = np.random.default_rng(seed); V, g = exact(.5); Vh = np.clip(V + rng.normal(0, .15, V.shape), 0, 1); Vh[H] = V[H]      # the wrong critic
    k = np.zeros((M, G), int); ks, A = [k], []
    for t in range(H):
        a = (rng.random((M, G)) < .5).astype(int); k = k + (rng.random((M, G)) < np.where(a, pg, pb)); A.append(a); ks.append(k)
    ks, A, R, T = np.stack(ks, -1), np.stack(A, -1), (k >= K).astype(float), np.arange(H); s, st, nx = A - .5, ks[..., :-1], ks[..., 1:]
    same = st[:, :, None] == st[:, None]; n = same.sum(2); mean = (same * R[:, None, :, None]).sum(2) / n
    W = {"trajectory": np.repeat(((R - R.mean(1, keepdims=True)) * G / (G - 1))[..., None], H, -1), "state": np.where(n > 1, (R[..., None] - mean) * n / np.maximum(n - 1, 1), 0),
         "exact": V[T + 1, nx] - V[T, st], "baseline": R[..., None] - Vh[T, st], "bootstrap": Vh[T + 1, nx] - Vh[T, st]}
    out = {}; gn = g @ g; I, TT = np.broadcast_to(np.arange(M)[:, None, None], st.shape), np.broadcast_to(T, st.shape)
    for name, w in W.items():
        x = np.zeros((M, H, H + 1)); np.add.at(x, (I, TT, st), s * w / G); x = x.reshape(M, -1); v = x.var(0).sum() / gn
        out[name] = (max(((x.mean(0) - g) ** 2).sum() / gn - v / M, 0), v)       # squared bias (Monte Carlo noise removed) and variance, relative to |g|^2
    return V[0, 0], out


v0, E = run(); print("success", round(v0, 3), {k: (round(b ** .5, 2), round(v, 1)) for k, (b, v) in E.items()})
err = lambda k, M: np.sqrt(E[k][0] + E[k][1] / M); assert err("bootstrap", 8) < err("trajectory", 8) and err("bootstrap", 100) > err("trajectory", 100) and err("exact", 8) < err("bootstrap", 8)
print("crossing", (E["trajectory"][1] - E["bootstrap"][1]) / E["bootstrap"][0])
F = Fig("agt-preference-6-error", 460, 300, "Relative error of the gradient estimate against the number of groups for three ways of giving credit", "Our own run (toy, 8 turns, groups of 8, seed 0): root-mean-square error of the estimated gradient relative to its length, against the number of groups averaged; both axes logarithmic. The bootstrapped wrong critic is better at first and then stops improving.")
X = np.linspace(0, 3, 70); L = lambda k: [(float(x), float(np.log10(err(k, 10 ** x)))) for x in X]
a = plot(F, (48, 14, 396, 234), (0, 3.04), (-1.45, .7), "groups averaged", "error", [(0, "1"), (1, "10"), (2, "100"), (3, "1000")], [(-1, "0.1"), (0, "1"), (np.log10(.3), "0.3"), (np.log10(3), "3")])
a.line(L("trajectory"), "b", 2.3); a.line(L("exact"), "g", 2.3); a.line(L("bootstrap"), "c", 2.3, True)
a.text((.75, float(np.log10(err("trajectory", 10 ** .75)))), "whole trajectory", "ne", "b", dx=2, dy=-2); a.text((2.45, float(np.log10(err("bootstrap", 300)))), "wrong critic, bootstrapped", "n", "c", dx=-14, dy=-4); a.text((1.0, float(np.log10(err("exact", 10)))), "exact critic", "sw", "g", dx=-2, dy=4); F.save(S)
