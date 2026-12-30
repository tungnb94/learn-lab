"""Figure of the lesson asd-prompt-rag-agents-5 (chunk size at a fixed token budget, own simulation).   python tools/figs/asd_prompt_rag_agents_5.py"""
from figlib import *
import numpy as np
# 60 documents x 240 sentences of 20 tokens; sentence = document + section (40 sentences) + paragraph (5) + own part, 64 dimensions; chunk = mean direction; query = mean of the needed sentences + noise
SIZES, BUDGET, NQ, D = (2, 5, 10, 20, 40), 120, 1500, 64
def world(g):
    r = np.repeat; doc = r(g.standard_normal((60, D)) * .6, 240, 0); sec = r(g.standard_normal((360, D)) * .7, 40, 0); par = r(g.standard_normal((2880, D)) * .7, 5, 0); return doc + sec + par + g.standard_normal((14400, D))
def run(seed, span):
    g = np.random.default_rng(seed); X = world(g); cs = np.vstack([np.zeros(D), np.cumsum(X, 0)]); st = g.integers(0, 60, NQ) * 240 + g.integers(0, 241 - span, NQ)
    Q = np.stack([X[s:s + span].mean(0) for s in st]); Q = Q + 2 * Q.std() * g.standard_normal(Q.shape); Q /= np.linalg.norm(Q, axis=1, keepdims=True); out = []
    for s in SIZES:
        a = np.arange(0, 14400, s); C = cs[a + s] - cs[a]; C /= np.linalg.norm(C, axis=1, keepdims=True); order = np.argsort(-(Q @ C.T), 1); row = []
        for k in (BUDGET // s, 4):
            top = a[order[:, :k]]; ok = np.ones(NQ, bool)
            for j in range(span): ok &= ((top <= st[:, None] + j) & (top + s > st[:, None] + j)).any(1)
            row.append(ok.mean())
        out.append(row)
    return out
R = {sp: np.array([run(sd, sp) for sd in range(5)]) for sp in (1, 6)}; M = {sp: r.mean(0) for sp, r in R.items()}
if __name__ == "__main__":
    for sp in M: print(sp, "tokens", [s * 20 for s in SIZES], "budget", M[sp][:, 0].round(3), "k=4", M[sp][:, 1].round(3), "sd", R[sp].std(0, ddof=1).max().round(3))
assert M[1][:, 0].argmax() == 0 and M[6][:, 0].argmax() >= 2 and M[6][:, 0][2:].min() > M[6][:, 0][:2].max() + .1 and M[6][:, 1].argmax() == 4 and np.ptp(M[1][:, 1]) < .1
F = Fig("asd-prompt-rag-agents-5-chunk", 800, 300, "Two panels against chunk size from 40 to 800 tokens. With the same 2,400 tokens delivered, one-sentence facts are found best with the smallest chunks and six-sentence passages with chunks of 200 tokens or more. With four chunks delivered at every size, the six-sentence curve rises to the largest chunks and the one-sentence curve is nearly flat.",
        "Our own simulation: 60 synthetic documents of 4,800 tokens, 1,500 questions, average of 5 seeds. First: 2,400 tokens delivered at every chunk size. Second: four chunks delivered at every size, so the largest chunks also deliver twenty times the text of the smallest.", (0, 400))
for i, (x0, t) in enumerate(((46, "same token budget"), (446, "same number of chunks"))):
    F.title(x0 + 166, 18, t); a = F.ax((x0, 32, 336, 220), (1.5, 3), (0, .95), equal=False); X = [math.log10(s * 20) for s in SIZES]
    a.axes("", "evidence complete" if i == 0 else "", [(x, str(s * 20)) for x, s in zip(X, SIZES)], [.2, .4, .6, .8]); a.text((2.25, 0), "tokens per chunk", "s", "mute", 12.5, dy=18)
    for sp, c, d in ((1, "a", False), (6, "b", True)):
        a.line(list(zip(X, M[sp][:, i])), c, 2.3, d)
        for p in zip(X, M[sp][:, i]): a.dot(p, c, 3.8)
    if i == 0: a.text((X[0], M[1][0, 0]), "one sentence", "ne", "a", 13, dx=4); a.text((X[3], M[6][3, 0]), "six sentences", "n", "b", 13, dx=14, dy=-4)
    else: a.text((X[0], M[1][0, 1]), "one sentence", "n", "a", 13, dx=30, dy=-8); a.text((X[1], M[6][1, 1]), "six sentences", "se", "b", 13, dx=4, dy=4)
F.save("ai-system-design")
