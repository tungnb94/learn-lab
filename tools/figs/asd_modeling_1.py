"""Figures of the lesson asd-modeling-1.   python tools/figs/asd_modeling_1.py"""
from figlib import *
from scipy import integrate, stats
S = "ai-system-design"

# ---------- two learning curves
f, g = (lambda n: .400 + .9 / n ** .5), (lambda n: .370 + 2 / n ** .5); nx = (1.1 / .03) ** 2; assert abs(f(nx) - g(nx)) < 1e-12 and 1344 < nx < 1345 and g(1000) > f(1000) and g(2000) < f(2000)
L = lambda n: math.log2(n / 250); F = Fig("asd-modeling-1-curves", 460, 280, "Held-out log loss of logistic regression and of trees against the number of students, crossing at about 1,344 students.",
        "Both curves are a + b/√n with the numbers of the table. Dashed: beyond the 1,000 students available today.")
q = F.ax((52, 20, 380, 212), (-.15, 4.3), (.39, .505), equal=False); q.axes("", "log loss", [(L(n), t) for n, t in ((250, "250"), (500, "500"), (1000, "1,000"), (2000, "2,000"), (4000, "4,000"))], [(.4, "0.40"), (.44, "0.44"), (.48, "0.48")])
for h, col in ((f, "a"), (g, "b")):
    q.curve(lambda u: h(250 * 2 ** u), 0, 2, col, 2.4, n=50); q.curve(lambda u: h(250 * 2 ** u), 2, 4, col, 2.4, True, n=50)
q.line([(2, .39), (2, .485)], "mute", 1.2, True); q.text((2, .485), "today", "n", "mute"); q.dot((L(nx), f(nx)), "ink", 4.2); q.text((L(nx), f(nx)), "crossing", "ne", "ink", dy=-4)
q.text((.12, f(250)), "logistic", "s", "a", dx=22, dy=24); q.text((.55, g(366)), "trees", "ne", "b"); q.text((2.1, .39), "labeled students", "s", dy=19); F.save(S)

# ---------- gain and optimism of a search
E = lambda k: integrate.quad(lambda x: x * k * stats.norm.pdf(x) * stats.norm.cdf(x) ** (k - 1), -9, 9, limit=300)[0]
t, s = .004, .006; d = math.hypot(t, s); ks = sorted({round(10 ** (i / 12)) for i in range(0, 37)}); Ek = {k: E(k) if k > 1 else 0 for k in ks}
assert abs(t * t / d * E(50) - .005) < 2e-4 and abs(s * s / d * E(50) - .0112) < 2e-4 and abs((s / t) ** 2 - 9 / 4) < 1e-12
F = Fig("asd-modeling-1-search", 460, 280, "True gain and optimism in AUC against the number of trials on a logarithmic axis; optimism is larger throughout.",
        "Computed from Result 2 with τ = 0.004 and σ = 0.006. The top line is what the best validation score shows above the average.")
q = F.ax((52, 20, 380, 212), (0, 3.25), (0, .0265), equal=False); q.axes("", "AUC above average", [(0, "1"), (1, "10"), (2, "100"), (3, "1,000")], [(.005, "0.005"), (.01, "0.010"), (.02, "0.020")])
for c, col, dash in ((t * t / d, "g", False), (s * s / d, "c", False), (d, "ink", True)): q.line([(math.log10(k), c * Ek[k]) for k in ks], col, 2.3, dash)
q.text((2.45, t * t / d * E(280)), "true gain", "s", "g", dy=4); q.text((2.45, s * s / d * E(280)), "optimism", "s", "c", dy=5); q.text((2.3, d * E(200)), "best score shown", "nw", "ink"); q.text((1.6, 0), "trials k", "s", dy=19); F.save(S)
