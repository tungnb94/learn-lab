"""Figures for the lesson asd-prompt-rag-agents-6 (success over steps, retries on mixed tasks).   python tools/figs/asd_prompt_rag_agents_6.py"""
from figlib import *
S = "ai-system-design"
def step(p, d, f, m):
    r = p * f + (1 - p) * d; g = (1 - r ** m) / (1 - r); return p * (1 - f) * g, (1 - p) * (1 - d) * g, r ** m
a0, a1, a2 = .95, step(.95, .8, .02, 2)[0], step(.95, .95, .02, 2)[0]
assert abs(a0 ** 10 - .599) < 1e-3 and abs(a1 ** 10 - .868) < 1e-3 and abs(a2 ** 10 - .931) < 1e-3 and a1 ** 7 > .9 > a1 ** 8 and a0 ** 2 > .9 > a0 ** 3
F = Fig("asd-prompt-rag-agents-6-steps", 440, 330, "Probability of a completely right run against the number of steps for three designs", "Probability that every step is right, for p = 0.95 per attempt. Without a check it falls to 0.60 at ten steps; one retry behind a check that finds 80% or 95% of the errors keeps it at 0.87 or 0.93.")
a = F.ax((50, 34, 370, 250), (0, 25), (0, 1), equal=False)
a.axes("", "", [0, 5, 10, 15, 20, 25], [0, .25, .5, .75, 1], arrows=False)
a.line([(0, .9), (25, .9)], "mute", 1.1, True)
for s, c, dash in ((a0, "c", False), (a1, "a", False), (a2, "g", True)):
    a.curve(lambda n, s=s: s ** n, 0, 25, c, 2.2, dash); a.dot((10, s ** 10), c, 4)
a.text((25, a0 ** 25), "no check", "ne", "c", 12.5, dx=-62, dy=-16); a.text((25, a1 ** 25), "check finds 80%", "s", "a", 12.5, dx=-52, dy=16); a.text((21, .8), "95%", "c", "g", 12.5); a.text((0, .9), "0.9", "s", "mute", 12, dx=16, dy=2)
a.text((12.5, 0), "steps in the run", "s", "ink", 12.5, dy=18); a.text((0, 1), "every step right", "e", "ink", 12.5, dx=-46, dy=-17)
F.save(S)
def mix(m):
    s, w, r = step(.7, .8, 0, m); s0, w0, r0 = step(0, .8, 0, m); return .85 * s, .85 * w + .15 * w0, .85 * r + .15 * r0
M = [mix(m) for m in range(1, 9)]; share = [w / (s + w) for s, w, r in M]
assert all(abs(sum(x) - 1) < 1e-12 for x in M) and all(x[1] < y[1] for x, y in zip(M, M[1:])) and M[7][0] - M[2][0] < .012 and [round(share[i], 2) for i in (0, 2, 7)] == [.12, .15, .20]
F = Fig("asd-prompt-rag-agents-6-retry", 440, 330, "Shares of right results, hidden errors and stopped runs against the maximum number of attempts", "15% of the tasks cannot be solved. Right results level off after about three attempts. Stopped runs then turn into hidden errors.")
a = F.ax((50, 34, 370, 250), (1, 8), (0, 1), equal=False)
a.axes("", "", list(range(1, 9)), [0, .25, .5, .75, 1], arrows=False)
for i, c, dash in ((0, "g", False), (1, "c", False), (2, "b", True)):
    P = [(m + 1, M[m][i]) for m in range(8)]; a.line(P, c, 2.2, dash); [a.dot(q, c, 3.4) for q in P]
a.text((6, M[5][0]), "right", "n", "g", 12.5, dy=-6); a.text((6, M[5][1]), "hidden error", "n", "c", 12.5, dy=-6); a.text((1, M[0][2]), "stopped", "ne", "b", 12.5, dx=14, dy=-2)
a.text((4.5, 0), "attempts allowed", "s", "ink", 12.5, dy=18); a.text((1, 1), "share of all tasks", "e", "ink", 12.5, dx=-46, dy=-17)
F.save(S)
