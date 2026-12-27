"""Figures of the lesson asd-deploy-monitor-9.   python tools/figs/asd_deploy_monitor_9.py"""
from itertools import chain, combinations
from figlib import *
S = "ai-system-design"

# ---------- joint failure of two components
p = .05; j = lambda r: p * p + r * p * (1 - p); assert abs(j(.5) - .02625) < 1e-12 and abs(j(1) - p) < 1e-12 and abs((p - j(.5)) / (p - j(0)) - .5) < 1e-12
F = Fig("asd-deploy-monitor-9-pair", 430, 270, "Probability that both components fail against their correlation, a line from 0.0025 to 0.05",
        "Two components, each wrong with probability 0.05. Independence is the left end of the line; at ρ = 0.5 the joint failure is already 0.026.")
q = F.ax((62, 26, 340, 196), (0, 1.05), (0, .058), equal=False); q.axes("", "P(both fail)", [0, .25, .5, .75, 1], [(.0025, "0.0025"), (.02625, "0.026"), (.05, "0.05")]); q.text((.52, 0), "correlation ρ", "s", dy=17)
q.line([(0, .05), (1, .05)], "ink", 1.3, True); q.line([(0, j(.5)), (.5, j(.5)), (.5, 0)], "mute", 1, True); q.line([(0, j(0)), (1, j(1))], "a", 2.4); q.dot((0, j(0)), "a", 4); q.dot((.5, j(.5)), "a", 4); q.dot((1, .05), "a", 4)
q.text((.62, .05), "one component alone", "n", "ink", dy=1); q.text((.78, j(.76)), "the pair", "se", "a"); F.save(S)

# ---------- fault tree; the minimal cut sets are computed from the gates
top = lambda s: "S" in s and ("M" in s or {"D", "W"} <= s or {"T", "N"} <= s)
sets = [set(x) for x in chain.from_iterable(combinations("SMDWTN", n) for n in range(7)) if top(set(x))]; mini = [s for s in sets if not any(t < s for t in sets)]
assert sorted("".join(sorted(s)) for s in mini) == ["DSW", "MS", "NST"]
F = Fig("asd-deploy-monitor-9-tree", 460, 370, "Fault tree. Top event no help before week 8, an and gate over S and an or gate; the or gate over M, an and gate with D and W, and an and gate with T and N.",
        "The provider's fault tree. Circles are basic events. Minimal cut sets, computed from the gates: {S, M}, {S, D, W}, {S, T, N}.")
q = F.ax((0, 0, 460, 370), (0, 460), (370, 0), equal=False)
def box(x, y, w, t, col="mute"): q.poly([(x - w / 2, y - 14), (x + w / 2, y - 14), (x + w / 2, y + 14), (x - w / 2, y + 14)], col, True, 1.3); q.text((x, y), t, "c", "ink")
def gate(x, y, t): q.poly([(x - 20, y - 11), (x + 20, y - 11), (x + 20, y + 11), (x - 20, y + 11)], "b", True, 1.4); q.text((x, y), t, "c", "ink", dy=-.5)
def leaf(x, y, n, *lab):
    q.dot((x, y), "a", 13, True); q.math((x, y), n, "c")
    for i, t in enumerate(lab): q.text((x, y + 29 + 15 * i), t, "c", "mute", 11.5)
def link(*P): q.line(P, "mute", 1.2)
link((230, 34), (230, 52)); link((230, 74), (230, 90), (70, 90), (70, 113)); link((230, 90), (290, 90), (290, 106)); link((290, 134), (290, 150))
link((290, 172), (290, 188), (70, 188), (70, 233)); link((290, 188), (218, 188), (218, 212)); link((290, 188), (376, 188), (376, 212))
for x in (218, 376): link((x, 234), (x, 250), (x - 38, 250), (x - 38, 281)); link((x, 250), (x + 38, 250), (x + 38, 281))
box(230, 20, 230, "no help before week 8"); gate(230, 63, "and"); leaf(70, 126, "S", "does not ask"); box(290, 120, 190, "provider misses the student"); gate(290, 161, "or")
leaf(70, 246, "M", "low score"); gate(218, 223, "and"); gate(376, 223, "and"); leaf(180, 294, "D", "stale", "data"); leaf(256, 294, "W", "check", "silent"); leaf(338, 294, "T", "tutor", "too busy"); leaf(414, 294, "N", "no", "follow-up"); F.save(S)
