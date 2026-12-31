"""Figure of the lesson asd-cases-9 (path of a request, code side and model side).   python tools/figs/asd_cases_9.py"""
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

steps = [("feature on? 100 fields", .15, "g"), ("model writes an object", 2.14, "a"), ("parse, repair, check", .02, "g"), ("run with the user's rights", .50, "g"), ("draw", .10, "g")]; t, st = 0, []
for n, x, col in steps: st.append((n, t, x, col)); t += x
assert abs(t - 2.91) < 1e-9
F = Fig("asd-cases-9-path", 460, 330, "Flow from code to model and back to code with cumulative times 0.15, 2.29, 2.31, 2.81 and 2.91 seconds. A dashed line separates the model, which has no tools, from the code that holds schema, rights and data.",
        "What crosses the line: names and a question on the way out, an object on the way back. Everything with an effect happens in code. The numbers are seconds since the click, by the assumed budget of the text.")
q = F.ax((0, 0, 460, 330), (0, 460), (330, 0), equal=False)
def box(x, y, w, a, b, col): q.poly([(x - w / 2, y - 21), (x + w / 2, y - 21), (x + w / 2, y + 21), (x - w / 2, y + 21)], col, True, 1.4); q.text((x, y - 8), a, "c", "ink", 12); q.text((x, y + 9), b, "c", "mute", 11.5)
q.text((118, 16), "code", "c", "ink", 13); q.text((372, 16), "model, no tools", "c", "ink", 13); q.line([(268, 8), (268, 322)], "c", 1.5, True)
ys = (56, 120, 180, 240, 300); L = [(ys[0], st[0]), (ys[2], st[2]), (ys[3], st[3]), (ys[4], st[4])]
for y, (n, s, x, col) in L: box(118, y, 180, n, f"done at {s + x:.2f} s", col)
box(372, 120, 160, st[1][0], f"done at {st[1][1] + st[1][2]:.2f} s", "a")
q.arrow((208, 56), (340, 97), "ink", 1.5); q.text((330, 62), "names, types, question", "c", "ink", 12, dx=16)
q.arrow((340, 143), (210, 176), "ink", 1.5); q.text((345, 176), "object, form enforced", "c", "ink", 12)
for a, b in ((201, 217), (261, 277)): q.arrow((118, a), (118, b), "ink", 1.5)
q.text((372, 250), "never here: event values,", "c", "mute", 12); q.text((372, 266), "other customers, keys", "c", "mute", 12); F.save(S)
