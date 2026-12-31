"""Shared by asd_cases_2.py ... asd_cases_5.py: a request path as rows of bars on one axis (time or money)."""
from figlib import *


def path(name, rows, xmax, ticks, unit, alt, cap, marks=(), left=158, w=452):
    """rows: (label, start, length, colour, value text); marks: (x, text) as dashed vertical lines"""
    n = len(rows); h = 30 * n + 72; F = Fig(name, w, h, alt, cap); W = w - left - 46
    a = F.ax((left, 26, W, 30 * n), (0, xmax), (0, n), equal=False)
    a.axes("", "", ticks, [], arrows=False); a.text((xmax / 2, 0), unit, "s", "mute", 12.5, dy=17)
    for x, t in marks: a.line([(x, 0), (x, n)], "mute", 1.3, True); a.text((x, n), t, "n", "ink", 12.5, dy=3)
    for i, (lab, s, d, c, v) in enumerate(rows):
        y = n - i - .5; a.poly([(s, y - .3), (s + d, y - .3), (s + d, y + .3), (s, y + .3)], c)
        a.text((0, y), lab, "w", "ink", 12.5); a.text((s + d, y), v, "e", "mute", 12, dx=-3)
    F.save("ai-system-design")
