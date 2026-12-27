"""Figure for the lesson asd-infra-people-11 (how likely a row is unique).   python tools/figs/asd_infra_people_11.py"""
from figlib import *
S = "ai-system-design"; N = 2000; P = lambda k: (1 - 1 / k) ** (N - 1); K = [("age band", 200), ("year", 1600), ("year and month", 19200), ("full date", 584000)]
assert [round(P(k), 3) for _, k in K] == [0, .287, .901, .997] and P(.2 * N) < .01 and P(10 * N) > .9
F = Fig("asd-infra-people-11-unique", 440, 300, "Probability that a student is unique against the number of cells per student on a logarithmic scale", "Probability that one of 2,000 students is alone in a cell, against cells per student (logarithmic scale). The points are the four exports of the table: the same gender and district, age in different precision.")
a = F.ax((44, 34, 376, 214), (-1.3, 2.7), (0, 1.04), equal=False); a.axes("", "", [(-1, "0.1"), (0, "1"), (1, "10"), (2, "100")], [0, .25, .5, .75, 1], arrows=False)
a.curve(lambda u: P(N * 10 ** u), -1.3, 2.7, "a", 2.4)
for (nm, k), (at, dx, dy) in zip(K, (("n", 4, -6), ("e", 4, 4), ("e", 4, 12), ("s", -4, 6))): a.dot((math.log10(k / N), P(k)), "c", 4.6); a.text((math.log10(k / N), P(k)), nm, at, "ink", 12.5, dx=dx, dy=dy)
a.text((-1.3, 1.04), "probability of being unique", "e", "ink", 12.5, dx=-40, dy=-22); a.text((.7, 0), "cells per student, k/N", "s", "ink", 12.5, dy=18); F.save(S)
