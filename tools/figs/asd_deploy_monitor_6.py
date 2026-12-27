"""Figures for asd-deploy-monitor-6.   python tools/figs/asd_deploy_monitor_6.py"""
from math import sqrt
from figlib import *
S = "ai-system-design"
C, C2, b, d, T = 600, 150, 12, 4, 10
A = lambda t, c: c / t + b * t / 2
assert sqrt(2 * C / b) == T and A(10, C) == 120 and A(4, C) == 174 and A(20, C) == 150 and A(5, C2) == 60
F = Fig("asd-deploy-monitor-6-age", 860, 290, "Sawtooth of model age over time, and average cost against the update interval", "First: age of the live model with an update every 10 weeks and labels that arrive 4 weeks late; the shaded part below the dashed line cannot be removed by updating. Second: average cost per week without delay, β = 12, for an update cost of 600 and of 150 USD.", (0, 430))
a = F.ax((40, 30, 370, 222), (0, 34), (0, 18), equal=False)
a.poly([(0, 0), (30, 0), (30, d), (0, d)], "c", edge=False)
a.axes("", "", [10, 20, 30], [(4, "4"), (14, "14")]); F.title(225, 16, "Age of the model (weeks)")
for k in range(3):
    a.line([(k * T, d), (k * T + T, d + T)], "a", 2.4)
    if k < 2: a.line([(k * T + T, d + T), (k * T + T, d)], "a", 1.4, True)
a.line([(0, d), (30, d)], "c", 1.6, True); a.text((15, 2), "label delay d", "c", "c"); a.text((34, 0), "week", "nw", "mute", dx=4)
a.text((10, 14), "update", "n", "a"); a.text((20, 14), "update", "n", "a")
a = F.ax((474, 30, 370, 222), (0, 25), (0, 260), equal=False); a.axes("", "", [5, 10, 15, 20], [60, 120, 200]); F.title(655, 16, "Cost per week (USD)")
a.text((25, 0), "update interval T (weeks)", "nw", "mute", dx=4)
a.line([(t / 4, A(t / 4, C)) for t in range(11, 97)], "a", 2.4); a.line([(t / 4, A(t / 4, C2)) for t in range(3, 97)], "b", 2.2, True)
a.dot((10, 120), "a"); a.dot((5, 60), "b"); a.text((10, 120), "T* = 10", "n", "a", dy=-2); a.text((5, 60), "T* = 5", "s", "b", dy=2)
a.text((5.6, 190), "C = 600", "e", "a"); a.text((17, 104), "C = 150", "se", "b", dy=6)
F.save(S)
