"""Figure of the lesson asd-cases-8 (path of a question and where it leaves to the engineer).   python tools/figs/asd_cases_8.py"""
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

rows, t = [], 0
for n, x, col in (("is it a question?", .30, "g"), ("search, 50 passages", .25, "mute"), ("rerank to 8", .25, "mute"), ("version check", .20, "b"), ("score: answer in it?", .50, "g"), ("write the answer", 4.30, "a"), ("links and commands", .40, "g"), ("post", .20, "mute")):
    rows.append((n, t, x, col)); t += x
assert abs(t - 6.4) < 1e-9 and abs(rows[5][1] - 1.5) < 1e-9
F = Fig("asd-cases-8-path", 460, 300, "Time chart of a question. Eight steps end at 6.4 seconds. After the score at 1.5 seconds a question with a score below 0.6 goes to the engineer.",
        "A question from the message to the post. Below the limit it leaves the path at 1.5 s, before the expensive step. Amber: the version check, 0.2 s. Assumed times of the text.")
q = F.ax((0, 0, 460, 300), (0, 460), (300, 0), equal=False); x0, k, top = 146, 45, 22
path(q, rows, x0, k, top); xs, ys = x0 + k * 1.5, top + 27 * 4
q.arrow((xs + 3, ys), (xs + 62, ys), "c", 1.8); q.text((xs + 62, ys), "score below 0.6:", "e", "c", 12, dy=-8); q.text((xs + 62, ys), "links to the engineer", "e", "c", 12, dy=7)
q.text((x0 + k * 6.2, top + 27 * 7), "posted at 6.4 s", "w", "ink", 12); axis(q, x0, k, 252, (0, 1, 2, 3, 4, 5, 6), 6.7); F.save(S)
