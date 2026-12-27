"""Figures for the lesson agt-project-analyst-0 (specification, golden set).   python tools/figs/agt_project_analyst_0.py"""
from figlib import *
from datetime import date
from statistics import NormalDist
S = "ai-agents"; N = NormalDist()

# when is a period visible? default lags 30 and 90 days, analysis date T
day = lambda y, m, d: (date(y, m, d) - date(2025, 12, 31)).days
rows = [("2025", 0, 90, "b"), ("Q1", day(2026, 3, 31), 30, "a"), ("Q2", day(2026, 6, 30), 30, "a"), ("Q3", day(2026, 9, 30), 30, "a")]; T = day(2026, 8, 10)
vis = {n: e + l for n, e, l, _ in rows}; assert vis["Q2"] == day(2026, 7, 30) and vis["2025"] == day(2026, 3, 31) and [n for n in vis if vis[n] <= T] == ["2025", "Q1", "Q2"]
F = Fig("agt-project-analyst-0-visible", 460, 230, "For four reporting periods, the wait between the end of the period and the default publication date, with the analysis date T on 10 August 2026", "Each dashed bar runs from the end of a period to the first day the store shows it (dot). On 10 August 2026 the year 2025, Q1 and Q2 can be read; Q3 has not even ended.")
a = F.ax((52, 26, 392, 170), (0, 320), (0, 4), equal=False)
months = [(day(2026, m, 1), t) for m, t in ((1, "Jan"), (3, "Mar"), (5, "May"), (7, "Jul"), (9, "Sep"), (11, "Nov"))]; a.axes("", "", [(v, "") for v, _ in months], arrows=False)
for v, t in months: a.text((v, 0), t, "s", "mute", 11.5)
for i, (n, e, l, c) in enumerate(rows):
    y = 3.5 - i; ok = e + l <= T; a.line([(e, y), (e + l, y)], c if ok else "mute", 2, True); a.dot((e, y), "mute", 3, open=True); a.dot((e + l, y), c if ok else "mute", 4.4, open=not ok); a.text((0, y), n, "w", "ink", 12.5)
    a.text((e + l / 2, y), "visible" if ok else "hidden", "n", c if ok else "mute", 12)
a.line([(T, 0), (T, 4)], "c", 1.6); a.math((T, 4), "T", "n", "c", 13); F.save(S)

# best of m equally good variants
def emax(m, n=4000): h = 16 / n; return sum((-8 + h * i) * m * N.pdf(-8 + h * i) * N.cdf(-8 + h * i) ** (m - 1) for i in range(n + 1)) * h
assert abs(emax(10) - 1.539) < .002 and all(emax(m) <= math.sqrt(2 * math.log(m)) for m in range(2, 31))
F = Fig("agt-project-analyst-0-select", 440, 270, "Expected lead of the best of m equally good variants, in standard errors, against m", "Expected score of the best of m variants that are all equally good, in standard errors of one variant's mean. Dots: exact value for normal noise. Dashed: the bound √(2 ln m).")
a = F.ax((44, 18, 380, 208), (0, 30), (0, 2.8), equal=False); a.axes("", "", [1, 5, 10, 20, 30], [0, 1, 2], arrows=False)
a.curve(lambda m: math.sqrt(2 * math.log(m)), 1, 30, "mute", 1.6, True); a.line([(m, emax(m)) for m in range(1, 31)], "a", 1.4)
for m in (1, 2, 3, 5, 10, 20, 30): a.dot((m, emax(m)), "a", 4)
a.text((16, 2.45), "bound", "n", "mute", 12.5); a.text((20, 1.86), "exact", "s", "a", 12.5); a.text((15, 0), "number of variants tried, m", "s", "mute", 12, dy=18); F.save(S)
