"""Figures for the lesson agt-project-analyst-2 (tools and the store).   python tools/figs/agt_project_analyst_2.py"""
from figlib import *
S = "ai-agents"
F = Fig("agt-project-analyst-2-restate", 440, 250, "Reported profit for the fourth quarter against the date of the question, for a store with versions and a store that overwrites", "The Q4 profit a tool returns, against the as-of date of the question. A store with versions steps from 110 to 95 on the day of the restatement; a store that overwrites answers 95 for February too.")
a = F.ax((48, 20, 376, 180), (0, 120), (85, 120), equal=False)      # days from 15 Jan 2026
R0, R1 = 15, 75; ticks = [(R0, "30 Jan"), (45, "1 Mar"), (R1, "31 Mar"), (106, "1 May")]; a.axes("", "", [(v, "") for v, _ in ticks], [90, 100, 110], arrows=False)
for v, t in ticks: a.text((v, 85), t, "s", "mute", 11.5)
from datetime import date
assert (date(2026, 1, 30) - date(2026, 1, 15)).days == R0 and (date(2026, 3, 31) - date(2026, 1, 15)).days == R1 and (date(2026, 5, 1) - date(2026, 1, 15)).days == 106 and (date(2026, 3, 1) - date(2026, 1, 15)).days == 45
a.line([(R0, 110), (R1, 110)], "a", 2.6); a.line([(R1, 95), (120, 95)], "a", 2.6); a.dot((R0, 110), "a", 4.2); a.dot((R1, 110), "a", 4.2, open=True); a.dot((R1, 95), "a", 4.2)
a.line([(R0, 95), (R1, 95)], "c", 2.2, True); a.dot((R0, 95), "c", 4.2)
a.text((45, 110), "with versions", "n", "a", 12.5); a.text((45, 95), "overwritten: look-ahead", "s", "c", 12.5); F.save(S)

def dcf(f, gs, gt, r):
    pv, c = 0, f
    for t, g in enumerate(gs, 1): c *= 1 + g; pv += c / (1 + r) ** t
    return pv, c * (1 + gt) / (r - gt) / (1 + r) ** len(gs)
ps = lambda g, r: (sum(dcf(200, [.1] * 5, g, r)) - 300) / 100       # thousand VND per share: VND bn over 100 mn shares, times 10
assert round(ps(.03, .12) * 1000) == 27394 and round(ps(.04, .11) * 1000) == 35133
sh = lambda g, r: dcf(200, [.1] * 5, g, r)[1] / sum(dcf(200, [.1] * 5, g, r)); assert abs(sh(.03, .12) - .688) < .001
F = Fig("agt-project-analyst-2-dcf", 760, 260, "Toy DCF: value per share and terminal share of value against terminal growth, for discount rates of 11, 12 and 13 percent", "The toy DCF. First panel: value per share in thousand VND against terminal growth, for three discount rates. Second panel: the share of enterprise value that comes from the terminal year. The dots mark the base case.", (0, 380))
for x0, ttl, f, yr, yt in ((0, "Value per share", ps, (15, 50), [20, 30, 40, 50]), (380, "Terminal share of value", sh, (.5, .9), [(v / 10, f"{10 * v}%") for v in (5, 6, 7, 8, 9)])):
    F.title(x0 + 190, 16, ttl); a = F.ax((x0 + 46, 28, 286, 182), (0, 6), yr, equal=False); a.axes("", "", [(v, f"{v}%") for v in (0, 2, 4, 6)], yt, arrows=False)
    for r, c, d in ((.11, "c", True), (.12, "a", False), (.13, "b", True)): a.curve(lambda g: f(g / 100, r), 0, 6, c, 2.4 if not d else 1.8, d, 60); a.text((6, f(.06, r)), f"{round(100 * r)}%", "e", c, 12, dx=-3)
    a.dot((3, f(.03, .12)), "a", 4.4); a.text((3, yr[0]), "terminal growth", "s", "mute", 12, dy=18)
F.save(S)
