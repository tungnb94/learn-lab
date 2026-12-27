"""Figures of the lesson asd-deploy-monitor-8.   python tools/figs/asd_deploy_monitor_8.py"""
from figlib import *
S = "ai-system-design"

# ---------- cascade: cost against the forwarded share; error as area
c1 = .2; q0 = 1 - c1; assert abs(c1 + q0 - 1) < 1e-12
k, eS, eLk, eLf = .65, .06, .05, .15; eL = k * eLk + (1 - k) * eLf; casc = k * eS + (1 - k) * eLf
assert abs(eL - .085) < 1e-12 and abs(casc - .0915) < 1e-12 and abs(casc - eL - k * (eS - eLk)) < 1e-12
F = Fig("asd-deploy-monitor-8-cascade", 800, 290, "First panel: cost of a cascade as a rising line that crosses the cost of the large model at a forwarded share of 0.8. Second panel: error rates of both models on kept and forwarded questions.",
        "First: cost per question in units of c₂, for c₁ = 0.2 c₂. Second: invented error rates; areas are shares of all questions. Dashed: the large model's average, 8.5%, the wrong number to compare with.", (0, 400))
F.title(210, 18, "cost"); q = F.ax((44, 34, 330, 212), (0, 1.05), (0, 1.35), equal=False); q.axes("", "", [0, .2, .4, .6, .8, 1], [(.2, "c_1"), (1, "c_2")]); q.text((.52, 0), "share forwarded, q", "s", dy=17)
q.poly([(0, .2), (.8, 1), (0, 1)], "g", False); q.line([(0, 1), (1.02, 1)], "ink", 1.8, True); q.line([(0, c1), (1.02, c1 + 1.02)], "a", 2.4); q.dot((q0, 1), "a", 4)
q.text((.02, 1), "large model always", "ne", "ink"); q.text((.46, .56), "cascade", "e", "a"); q.text((.25, .78), "cheaper", "c", "g")
F.title(610, 18, "error rate"); q = F.ax((444, 34, 330, 212), (0, 1.03), (0, .185), equal=False); q.axes("", "", [], [(.05, "5%"), (.1, "10%"), (.15, "15%")])
q.poly([(0, 0), (k, 0), (k, eLk), (0, eLk)], "a"); q.poly([(0, eLk), (k, eLk), (k, eS), (0, eS)], "c"); q.poly([(k, 0), (1, 0), (1, eLf), (k, eLf)], "a")
q.line([(0, eL), (1, eL)], "ink", 1.5, True); q.text((.32, 0), "kept, 65%", "s"); q.text((.83, 0), "forwarded, 35%", "s")
q.text((.32, .025), "large model: 5%", "c", "ink"); q.text((.32, eS), "small model: 6%", "n", "c", dy=2); q.text((.825, .115), "large: 15%", "c", "ink"); q.text((.02, eL), "large model, average", "ne", "ink")
F.save(S)
