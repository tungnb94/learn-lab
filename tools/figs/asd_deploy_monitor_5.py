"""Figures of the lesson asd-deploy-monitor-5 (service levels and alerts).   python tools/figs/asd_deploy_monitor_5.py"""
import math
from figlib import *
S = "ai-system-design"
B = .005; L = math.log10
# time until an alert fires for a constant error rate e that starts now: window * threshold burn * budget / e
R = [("1 h, burn 14.4", 60, 14.4, "c", False), ("6 h, burn 6", 360, 6, "b", True), ("3 days, burn 1", 4320, 1, "a", False)]
T = lambda e, w, b: w * b * B / e
assert abs(T(1, 60, 14.4) - 4.32) < 1e-9 and abs(T(.2, 60, 14.4) - 21.6) < 1e-9 and T(.02, 4320, 1) == 1080
F = Fig("asd-deploy-monitor-5-burn", 460, 320, "Log-log plot: minutes until each of three alerts fires against the error rate. Three falling lines that start at error rates of 7.2, 3 and 0.5 percent.",
        "Service level 99.5% over 30 days. For an error rate that starts now and stays, the time until each rule fires, both axes logarithmic. A line starts (dot) at the lowest error rate its rule can see; the fastest rule sees only large failures.")
a = F.ax((62, 16, 372, 256), (L(.004), 0.02), (0, L(8000)), equal=False)
a.axes("", "", [(L(.005), "0.5%"), (L(.02), "2%"), (L(.1), "10%"), (0, "100%")], [(1, "10 min"), (L(60), "1 h"), (L(360), "6 h"), (L(1440), "1 d"), (L(4320), "3 d")], arrows=False)
for n, w, b, c, d in R: a.line([(L(b * B), L(w)), (0, L(T(1, w, b)))], c, 2.3, d); a.dot((L(b * B), L(w)), c)
a.text((L(.006), L(4900)), "3 days, burn 1", "e", "a", dx=8); a.text((L(.03), L(360)), "6 h, burn 6", "w", "b", dy=6); a.text((L(.072), L(60)), "1 h, burn 14.4", "w", "c", dy=6); a.text((L(.07), 0), "error rate", "s", dy=17)
F.save(S)

P = lambda pi, t, f: pi * t / (pi * t + (1 - pi) * f)
assert abs(P(.02, .9, .05) - .269) < 1e-3 and abs(P(.02, .9, .018367) - .5) < 1e-3
F = Fig("asd-deploy-monitor-5-precision", 460, 300, "Share of alerts that are real against the share of checks with a real problem, for false positive rates 5, 1 and 0.1 percent; all curves fall toward zero for rare problems.",
        "Share of alerts that are real when the check catches 90% of real problems, for three false-positive rates. The horizontal axis (share of checks at which something is really wrong) is logarithmic. Dot: the weekly drift check of the text, 27%.")
a = F.ax((48, 16, 390, 236), (-3, -.3), (0, 1.08), equal=False); a.axes("", "", [(-3, "0.1%"), (-2, "1%"), (-1, "10%")], [(.25, "25%"), (.5, "50%"), (.75, "75%"), (1, "100%")], arrows=False)
for f, c, d in ((.05, "c", False), (.01, "b", True), (.001, "a", False)): a.curve(lambda x: P(10 ** x, .9, f), -3, -.3, c, 2.2, d)
a.dot((L(.02), P(.02, .9, .05)), "c"); a.text((-2.62, .9), "FPR 0.1%", "c", "a"); a.text((-2.12, .54), "FPR 1%", "w", "b"); a.text((-1.25, .44), "FPR 5%", "se", "c"); a.text((-.75, 0), "real problems", "s", dy=17)
F.save(S)
