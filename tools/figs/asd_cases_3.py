"""Figure of the lesson asd-cases-3 (time to the first token after each change).   python tools/figs/asd_cases_3.py"""
from asd_cases_2_5_lib import *
S = [("today", 3.6), ("short output", 1.6), ("+ faster model", .4 + 80 / 120), ("+ pre-check", .6 * (.4 + 80 / 120)), ("+ history", .6 * (.4 + 80 / 120))]
tot = [.4 + c + 1.0 + (.05 if i == 4 else 0) for i, (l, c) in enumerate(S)]; assert [round(x, 2) for x in tot] == [5.0, 3.0, 2.47, 2.04, 2.09]
n = len(S); F = Fig("asd-cases-3-path", 452, 236, "Five stacked bars of the mean time to the first token. The checker shrinks from 3.6 to 0.64 seconds while the other steps stay the same.",
    "Mean time to the first token after each change, in our design: routing and moderation, then the checker, then the tutor. Only the checker shrinks. The numbers are assumptions, not Khan Academy's measurements.")
a = F.ax((112, 44, 292, 30 * n), (0, 5.2), (0, n), equal=False); a.axes("", "", [0, 1, 2, 3, 4, 5], [], arrows=False); a.text((2.6, 0), "seconds", "s", "mute", 12.5, dy=17)
for i, (lab, c) in enumerate(S):
    y = n - i - .5; x = 0
    for d, col in ((.4, "g"), (c, "c"), (tot[i] - .4 - c, "a")): a.poly([(x, y - .3), (x + d, y - .3), (x + d, y + .3), (x, y + .3)], col); x += d
    a.text((0, y), lab, "w", "ink", 12.5); a.text((x, y), f"{tot[i]:.2f}", "e", "ink", 12, dx=-3)
a.text((0, n), "route", "ne", "g", 12.5, dx=-6); a.text((2.2, n), "checker", "n", "c", 12.5, dy=2); a.text((4.5, n), "tutor", "n", "a", 12.5, dy=2); F.save("ai-system-design")
