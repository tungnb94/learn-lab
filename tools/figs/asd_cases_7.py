"""Figure of the lesson asd-cases-7 (time to the first visible words, without and with reasoning).   python tools/figs/asd_cases_7.py"""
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

def build(hidden):
    rows, t = [], 0
    for n, x, col in [("gateway", .05, "mute"), ("router", .15, "g"), ("choice of services", .35, "g"), ("slowest service", .60, "mute"), ("first token", .60, "a")] + ([("200 hidden tokens", 200 * .03, "c")] if hidden else []) + [("20 tokens, checked", .60, "a"), ("network", .10, "mute")]:
        rows.append((n, t, x, col)); t += x
    return rows, t
r0, t0 = build(False); r1, t1 = build(True); assert abs(t0 - 2.45) < 1e-9 and abs(t1 - 8.45) < 1e-9
F = Fig("asd-cases-7-path", 460, 488, "Two time charts on the same axis. Without reasoning the first words appear after 2.45 seconds, with 200 hidden tokens after 8.45 seconds.",
        "From click to first visible words, on one time scale. Above: no reasoning. Below: with 200 hidden tokens at 30 ms (red). Green: small models, blue: large model, gray: everything else. Assumed times of the text.")
q = F.ax((0, 0, 460, 488), (0, 460), (488, 0), equal=False); x0, k = 142, 33
for rows, t, top, y, lab in ((r0, t0, 40, 226, "easy question"), (r1, t1, 276, 470, "hard question")):
    q.text((8, top - 24), lab, "e", "ink", 13, dx=-8); path(q, rows, x0, k, top, 24); yy = top + 24 * (len(rows) - 1)
    q.text((x0 + k * t, yy), f"{t:.2f} s", "e" if t < 5 else "w", "ink", 12.5, dx=0 if t < 5 else -8)
    if t < 5: axis(q, x0, k, y - 14, (0, 2, 4, 6, 8), 9)
axis(q, x0, k, 462, (0, 2, 4, 6, 8), 9); F.save(S)
