"""Figures for the lesson asd-infra-people-6 (fairness).   python tools/figs/asd_infra_people_6.py"""
from figlib import *
from scipy.stats import beta
S = "ai-system-design"; G = {"daytime": (1.5, 8.5, 1600), "evening": (2.8, 5.2, 400)}
def st(g, t):
    a, b, n = G[g]; p = a / (a + b); return n * beta.sf(t, a, b), n * p * beta.sf(t, a + 1, b), beta.sf(t, a + 1, b), beta.sf(t, a, b + 1)
D, E = st("daytime", .3), st("evening", .3); assert [round(v) for v in D[:2] + E[:2]] == [161, 61, 235, 107] and round(D[3], 2) == .07 and round(E[3], 2) == .49 and round(D[2], 2) == .25 and round(E[2], 2) == .76
assert [round(st("daytime", .24146)[2], 3), round(st("evening", .45714)[2], 3)] == [.405, .405] and round(st("daytime", .24146)[1] + st("evening", .45714)[1]) == 154
F = Fig("asd-infra-people-6-risk", 440, 300, "Densities of the true risk for daytime and evening students with one cutoff at 0.30", "Risk of failing in the two groups, each curve with area 1, and one cutoff at 0.30. The shaded parts are called: 10% of the daytime and 59% of the evening students, under the same rule.")
a = F.ax((20, 16, 404, 240), (0, 1), (0, 5.2), equal=False); d = lambda g: (lambda x: float(beta.pdf(x, *G[g][:2])))
for g, col in (("evening", "b"), ("daytime", "a")): a.poly([(.3, 0)] + [(.3 + .7 * i / 80, d(g)(.3 + .7 * i / 80)) for i in range(81)], col, False)
a.axes("", "", [0, (.3, "0.30"), .5, .75, 1], [], arrows=False); a.curve(d("daytime"), 0, 1, "a", 2.2); a.curve(d("evening"), 0, 1, "b", 2.2, True); a.line([(.3, 0), (.3, 4.6)], "ink", 1.4)
a.text((.3, 4.6), "cutoff: call from here on", "e", "ink", 12.5, dx=2, dy=2); a.text((.17, 4.05), "daytime", "e", "a", 13, dx=-16); a.text((.52, 1.75), "evening", "e", "b", 13, dx=4, dy=-4); a.text((.5, 0), "risk of failing without help", "s", "mute", 12.5, dy=18); F.save(S)

def wil(k, n, z=1.96): p = k / n; c = (p + z * z / 2 / n) / (1 + z * z / n); h = z * math.sqrt(p * (1 - p) / n + z * z / 4 / n / n) / (1 + z * z / n); return c - h, c + h
R = [("daytime", 180, 240), ("evening", 105, 140), ("first course", 42, 60), ("over 40", 15, 25), ("on a phone", 5, 8)]
assert tuple(round(v, 2) for v in wil(15, 25)) == (.41, .77); print([(r[0], r[1] / r[2], wil(*r[1:])) for r in R]); assert all(wil(*r[1:])[0] < .75 < wil(*r[1:])[1] for r in R)
F = Fig("asd-infra-people-6-bars", 440, 250, "Recall with 95 percent intervals for five groups of decreasing size", "Recall per group with 95% Wilson intervals; behind each name, failing students found out of all failing students (invented data). The estimates lie between 0.60 and 0.75, and every interval still contains 0.75.")
a = F.ax((150, 14, 272, 196), (.2, 1), (0, 5), equal=False); a.axes("", "", [.2, .4, .6, .8, 1], [], arrows=False); a.line([(.75, 0), (.75, 5)], "mute", 1.2, True)
for i, (nm, k, n) in enumerate(R):
    y = 4.5 - i; l, h = wil(k, n); a.line([(l, y), (h, y)], "a", 2.4); a.line([(l, y - .14), (l, y + .14)], "a", 1.6); a.line([(h, y - .14), (h, y + .14)], "a", 1.6); a.dot((k / n, y), "a", 4.4); a.text((.2, y), f"{nm} {k}/{n}", "w", "ink", 12.5)
a.text((.6, 0), "recall", "s", "mute", 12.5, dy=18); F.save(S)
