"""Figure of the lesson asd-deploy-monitor-11 (testing).   python tools/figs/asd_deploy_monitor_11.py"""
from figlib import *
S = "ai-system-design"
assert abs(.98 ** 40 - .446) < 1e-3 and abs(.95 ** 40 - .129) < 1e-3 and abs(.99 ** 40 - .669) < 1e-3
F = Fig("asd-deploy-monitor-11-suite", 460, 300, "Probability that every task of a suite passes, against the number of tasks, for per-task pass rates of 99.9, 99, 98 and 95 percent.",
        "Chance that a suite passes completely when nothing is wrong and every task passes independently with the probability at the curve. Dot: 40 tasks at 98% give 45%.")
a = F.ax((48, 16, 390, 236), (0, 100), (0, 1.08), equal=False); a.axes("", "", [0, 20, 40, 60, 80, 100], [(.25, "25%"), (.5, "50%"), (.75, "75%"), (1, "100%")], arrows=False)
for p, c, d in ((.999, "g", False), (.99, "a", True), (.98, "b", False), (.95, "c", True)): a.curve(lambda x: p ** x, 0, 100, c, 2.2, d)
a.dot((40, .98 ** 40), "b")
for x, p, t, c in ((78, .999, "99.9%", "g"), (72, .99, "99%", "a"), (62, .98, "98%", "b"), (30, .95, "95%", "c")): a.text((x, p ** x), t, "ne" if p < .999 else "s", c)
a.text((86, 0), "tasks", "s", dy=17, dx=6)
F.save(S)
