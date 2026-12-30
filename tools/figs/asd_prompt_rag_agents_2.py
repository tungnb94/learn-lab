"""Figures of the lesson asd-prompt-rag-agents-2.   python tools/figs/asd_prompt_rag_agents_2.py"""
from figlib import *
import numpy as np
from scipy import integrate, stats
S = "ai-system-design"

# ---------- the best of 40 prompts: shown gain and true gain against the size of the development set
# pass probability f(a_q + u_i + v_iq): mean .80, two runs of one prompt disagree on 8%, two prompts on about 11%
MU, SA, SV, SU = 5.889, 6.558, 1.646, .515; x, w = np.polynomial.hermite_e.hermegauss(200); w = w / w.sum(); f = lambda t: 1 / (1 + np.exp(-t))
true = lambda u: float((w * f(MU + u + math.hypot(SA, SV) * x)).sum()); rng = np.random.default_rng(7)
grid = np.linspace(-3, 3, 301); tg = np.array([true(u) for u in grid]); T = lambda u: np.interp(u, grid, tg)
t = T(SU * rng.standard_normal(200000)); base, tau = t.mean(), t.std(); assert abs(tau - .02) < 6e-4 and abs(base - .8) < .002
E40 = integrate.quad(lambda z: z * 40 * stats.norm.pdf(z) * stats.norm.cdf(z) ** 39, -9, 9, limit=300)[0]
def theory(n): s = math.sqrt(.11 / n / 2); d = math.hypot(s, .02); return .0004 / d * E40, d * E40
res = {}
for n in (30, 60, 120, 300, 600):
    R = 1500 if n <= 120 else 500; a = []
    for _ in range(R):
        u = SU * rng.standard_normal(40); P = f(MU + SA * rng.standard_normal(n)[None] + u[:, None] + SV * rng.standard_normal((40, n))); X = (rng.random((40, n)) < P).mean(1)
        i = rng.choice(np.flatnonzero(X == X.max())); a.append((X[i] - X.mean(), T(u[i]) - base))
    res[n] = tuple(np.mean(a, 0)); print(n, "sim shown %.4f true %.4f" % res[n], "theory true %.4f shown %.4f" % theory(n))
L = lambda n: math.log2(n / 30); F = Fig("asd-prompt-rag-agents-2-best40", 460, 290, "Gain of the best of 40 prompts over the average prompt, as shown on the development set and in truth, against the number of development questions.",
        "Dots: our own simulation (40 prompts; 1,500 repetitions up to 120 questions, 500 above; seed 7). Curves: the formula with τ = 2 points.")
q = F.ax((52, 20, 380, 222), (-.2, 4.55), (0, .125), equal=False); q.axes("", "points above average", [(L(n), f"{n}") for n in res], [(.02, "2"), (.04, "4"), (.08, "8"), (.12, "12")])
for j, col, name in ((1, "ink", "shown"), (0, "g", "true")): q.curve(lambda z: theory(30 * 2 ** z)[j], 0, 4.4, col, 2.2, j == 1, n=60)
for n, (sh, tr) in res.items(): q.dot((L(n), sh), "ink"); q.dot((L(n), tr), "g")
q.text((1.5, .082), "what the score shows", "e", "ink"); q.text((.55, .0125), "true gain", "e", "g"); q.text((2.2, 0), "development questions", "s", dy=19); F.save(S)

# ---------- when a split helps
a, b = .80, .86; acc = lambda e, r: (1 - e) * b + e * r; e1, e0 = (b - a) / (b - .4), (b - a) / b
assert abs(acc(e1, .4) - a) < 1e-12 and abs(acc(e0, 0) - a) < 1e-12 and abs(acc(.05, .4) - .837) < 1e-12 and .130 < e1 < .131 and .069 < e0 < .070
F = Fig("asd-prompt-rag-agents-2-split", 460, 280, "Accuracy of the router chain against the router's error rate for two recovery rates, compared with the single call at 80 percent.",
        "The chain wins left of the dot. A wrong route that never leads to a right answer about halves the error the router may make.")
q = F.ax((52, 20, 380, 212), (0, .2), (.68, .88), equal=False); q.axes("", "accuracy", [(.05, "5%"), (.1, "10%"), (.15, "15%")], [(.7, "70%"), (.8, "80%"), (.86, "86%")])
q.line([(0, a), (.2, a)], "mute", 1.8, True); q.curve(lambda e: acc(e, .4), 0, .2, "a", 2.4, n=2); q.curve(lambda e: acc(e, 0), 0, .2, "c", 2.4, n=2)
q.dot((e1, a), "a", 4.2); q.dot((e0, a), "c", 4.2); q.text((.004, a), "one call", "se", "mute"); q.text((.165, acc(.165, .4)), "r = 0.4", "sw", "a"); q.text((.128, acc(.128, 0)), "r = 0", "sw", "c"); q.text((.1, .68), "router error e", "s", dy=19); F.save(S)
