"""Figures of the lesson asd-deploy-monitor-3.   python tools/figs/asd_deploy_monitor_3.py"""
from figlib import *
S = "ai-system-design"

# ---------- the flag that switches itself off
c, tau, p = .30, .40, .40; hi = c / (1 - tau); assert abs(hi - .5) < 1e-12
f, rows = False, []
for t in range(1, 9): r = (1 - tau) * p if f else p; rows.append((t, r, f)); f = r >= c
assert [x[2] for x in rows] == [False, True] * 4 and {round(x[1], 3) for x in rows} == {.4, .24}
F = Fig("asd-deploy-monitor-3-loop", 800, 290, "First panel: observed failure rate against risk without help, one line for unhelped and one for helped students, threshold and unstable band. Second panel: observed rate over eight cohorts, alternating.",
        "First: what the next training set shows; between 0.30 and 0.50 neither state can last. Second: the type with p = 0.40; filled dots are cohorts in which it was flagged and helped. c = 0.30, τ = 0.4.", (0, 400))
F.title(210, 18, "one step of the loop"); q = F.ax((44, 34, 330, 212), (0, .84), (0, .84), equal=False)
q.poly([(c, 0), (hi, 0), (hi, .8), (c, .8)], "b", False); q.axes("", "observed rate", [.3, .5, .8], [.3, .8]); q.text((.42, 0), "risk without help, p", "s", dy=17)
q.line([(0, c), (.82, c)], "ink", 1.5, True); q.line([(0, 0), (.8, .8)], "a", 2.4); q.line([(0, 0), (.8, .48)], "g", 2.4)
q.dot((p, p), "a", 4, True); q.dot((p, .24), "g", 4); q.text((.6, .64), "no help", "nw", "a", dx=-6); q.text((.70, .35), "helped", "c", "g"); q.text((.02, c), "threshold c", "ne", "ink")
F.title(610, 18, "p = 0.40 over eight cohorts"); q = F.ax((444, 34, 330, 212), (.4, 8.6), (0, .5), equal=False); q.axes("", "", list(range(1, 9)), [(.24, "0.24"), (.3, "0.30"), (.4, "0.40")]); q.text((4.5, 0), "cohort", "s", dy=17)
q.line([(.4, c), (8.5, c)], "ink", 1.5, True); q.line([(a, b) for a, b, _ in rows], "mute", 1.3)
for a, b, h in rows: q.dot((a, b), "g" if h else "a", 5, not h)
q.text((1.1, .4), "80 fail", "n", "a"); q.text((2, .24), "48 fail", "s", "g"); F.save(S)
