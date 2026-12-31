"""Figure of the lesson asd-cases-6 (one turn of the call on a time axis).   python tools/figs/asd_cases_6.py"""
from figlib import *
S = "ai-system-design"

def path(q, rows, x0, k, top, step=27, lab=8):
    """rows: (label, start, duration, colour); time axis starts at pixel x0 with k pixels per second"""
    for i, (t, s, d, c) in enumerate(rows):
        y = top + step * i; q.text((lab, y), t, "e", "ink", 12, dx=-8)
        q.poly([(x0 + k * s, y - 8), (x0 + k * (s + d), y - 8), (x0 + k * (s + d), y + 8), (x0 + k * s, y + 8)], c, True, 1.3)
def axis(q, x0, k, y, ticks, end):
    q.line([(x0, y), (x0 + k * end, y)], "mute", 1.1)
    for v in ticks: q.line([(x0 + k * v, y - 3), (x0 + k * v, y + 3)], "mute", 1); q.text((x0 + k * v, y), f"{v:g} s", "s", "mute", 11.5)

from math import log
mu, m, c, W, d = .9, 1.5, 8, 1.4, .1; beg = mu * log(c * m / mu); flu = max(.4 * log(c * .8 / .4), W); assert abs(beg - 2.331) < .001 and flu == W
main = [("silence noticed", .30, "mute"), ("final transcript", .15, "a"), ("answer, first token", .50, "a"), ("first sentence", .20, "a"), ("check in code", .05, "g"), ("first sound made", .20, "a")]
rows, t = [], 0
for n, x, col in main: rows.append((n, t, x, col)); t += x
assert abs(t - W) < 1e-9; rows.insert(2, ("label of what was said", .45, .45, "g")); assert .45 + .45 < 1.15
F = Fig("asd-cases-6-turn", 460, 292, "Time chart of one turn. Work starts after 0.3 seconds of silence and is finished at 1.4 seconds. The learner hears the answer at 1.5 seconds if fluent and at 2.43 seconds if a beginner.",
        "One turn, from the end of the learner's speech. Green: checks, both finished before any sound is heard. The answer is ready at 1.4 s; when it is played depends on the learner. Times are the assumptions of the text.")
q = F.ax((0, 0, 460, 292), (0, 460), (292, 0), equal=False); x0, k, top = 158, 112, 22
path(q, rows, x0, k, top); yb = top + 27 * 7 + 6
for v, y, col, lab in ((flu + d, yb, "b", "heard by a fluent learner"), (beg + d, yb + 24, "c", "heard by a beginner")):
    q.line([(x0 + k * v, top - 12), (x0 + k * v, y)], col, 1.5, True); q.dot((x0 + k * v, y), col, 4); q.text((x0 + k * v, y), f"{lab}, {v:.2f} s", "w", col, 12)
axis(q, x0, k, 252, (0, .5, 1, 1.5, 2, 2.5), 2.6); F.save(S)
