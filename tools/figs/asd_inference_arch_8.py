"""Figures of the lesson asd-inference-arch-8 (share of thumbs up against satisfaction; training on approval).   python tools/figs/asd_inference_arch_8.py"""
from figlib import *
S = "ai-system-design"; q = lambda s, r: s * r / (s * r + 1 - s); assert round(q(.7, .25), 3) == .368 and round(q(.7, 1 / 3), 4) == .4375
F = Fig("asd-inference-arch-8-thumbs", 440, 300, "Share of thumbs up against true satisfaction for three ratios of response rates. For ratio 1 it is the diagonal. For one quarter the curve lies far below it: 70 percent satisfaction shows as 37 percent. For ratio 2 it lies above.",
        "What the dashboard shows for a true satisfaction, by the ratio of the response rates of satisfied and unsatisfied students. The dot is the example: 70% satisfied, 37% thumbs up.")
a = F.ax((50, 24, 340, 222), (0, 1), (0, 1.06), equal=False); a.axes("", "share of thumbs up", [(.25, "25%"), (.5, "50%"), (.75, "75%"), (1, "100%")], [(.25, "25%"), (.5, "50%"), (.75, "75%"), (1, "100%")]); a.text((.5, 0), "students truly satisfied", "s", "mute", 12.5, dy=32)
for r, c, d in ((1, "ink", True), (2, "g", False), (.25, "c", False)): a.curve(lambda s: q(s, r), 0, 1, c, 2.2, d)
a.line([(.7, 0), (.7, q(.7, .25)), (0, q(.7, .25))], "mute", 1.1, True); a.dot((.7, q(.7, .25)), "c", 4.4)
a.text((.36, q(.36, 2)), "ratio 2", "nw", "g", 13); a.text((.5, .5), "1", "se", "ink", 13); a.text((.8, q(.8, .25)), "1/4", "se", "c", 13); F.save(S)

def path(m, n=12):
    x = [.05]
    for _ in range(n): o = x[-1] / (1 - x[-1]) * m; x.append(o / (1 + o))
    return x
g = .75 / .45; U = {"no check": path(g), "check finds 20%": path(g * .8), "60%": path(g * .4)}; assert [round(100 * U["no check"][k]) for k in (5, 6, 10)] == [40, 53, 90] and round(100 * U["check finds 20%"][10]) == 48
F = Fig("asd-inference-arch-8-loop", 440, 300, "Share of agreeing answers to students with a misconception over twelve rounds of training on approved answers. Without a check it grows from 5 percent to over 90. With a check that finds 20 percent of the wrong answers it grows more slowly. With 60 percent it falls toward zero.",
        "Share of answers that agree with a student's mistake, after each round of training on approved answers. Computed from the formula of the text with approval 75% against 45%. A checker removes the given share of the wrong answers first.")
a = F.ax((50, 24, 340, 222), (0, 12), (0, 1.06), equal=False); a.axes("", "agreeing share", [2, 4, 6, 8, 10, 12], [(.25, "25%"), (.5, "50%"), (.75, "75%"), (1, "100%")]); a.text((6, 0), "rounds of training", "s", "mute", 12.5, dy=32)
for (k, v), c, d in zip(U.items(), ("c", "b", "g"), (False, True, False)): a.line(list(enumerate(v)), c, 2.2, d); [a.dot((i, y), c, 2.6) for i, y in enumerate(v)]
a.text((5.6, .62), "no check", "w", "c", 13); a.text((9.6, .38), "finds 20%", "e", "b", 13, dy=6); a.text((7, .06), "finds 60%", "n", "g", 13); F.save(S)
