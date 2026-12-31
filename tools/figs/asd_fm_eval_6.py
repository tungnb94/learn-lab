"""Figures of the lesson asd-fm-eval-6 (claim rate and answer rate; Pareto set and weighted sums).   python tools/figs/asd_fm_eval_6.py"""
from figlib import *
S = "ai-system-design"
c = .01; ind = lambda n: 100 * (1 - (1 - c) ** n)
assert abs(ind(12) - 11.36) < .01 and all(1 <= ind(n) <= n + 1e-9 for n in range(1, 31)) and abs(100 * c * 12 / 2.5 - 4.8) < 1e-9
F = Fig("asd-fm-eval-6-claims", 440, 300, "Share of answers with at least one unsupported claim against the number of claims per answer, at a claim error rate of 1 percent. A straight upper line, a curve slightly below it, and a flat lower line at 1 percent. A dot at 12 claims and 4.8 percent lies between them.",
        "Answers with an unsupported claim if 1% of all claims are unsupported. Everything between the two outer lines is possible for answers of equal length.")
a = F.ax((50, 24, 364, 222), (0, 30), (0, 32), equal=False)
a.axes("", "% of answers", [6, 12, 18, 24, 30], [1, 10, 20, 30]); a.text((15, 0), "claims per answer", "s", "mute", 12.5, dy=18)
a.line([(1, 1), (30, 30)], "c", 1.8, True); a.curve(ind, 1, 30, "a", 2.2); a.line([(1, 1), (30, 1)], "g", 1.8, True); a.dot((12, 4.8), "ink", 4.4)
a.text((19, 19.6), "one error per bad answer", "nw", "c", 12.5); a.text((22, ind(22)), "independent errors", "se", "a", 12.5, dx=-6, dy=8); a.text((20, 1), "errors all together", "n", "g", 12.5, dy=1); a.text((12, 4.8), "our test", "e", "ink", 12.5); F.save(S)

A, B, C = (.18, 76), (.60, 80), (1.07, 90); f = lambda x: 76 + 14 * (x - .18) / .89
assert f(.6) > 82.6 > B[1] and all(max(q * v - k for k, q in (A, C)) > B[1] * v - B[0] for v in (i / 1000 for i in range(1, 2000)))
F = Fig("asd-fm-eval-6-pareto", 440, 300, "Share of questions settled against cost per question for three configurations A, B and C. A broken line joins A and C. B lies below it. A point on the line at 47 percent C has the same cost as B and a higher share.",
        "Higher and further left is better. The open circle is the mixture that sends 47% of the questions to C: it costs as much as B and settles more.")
a = F.ax((54, 24, 356, 222), (0, 1.3), (72, 94), equal=False)
a.axes("", "% settled", [.2, .4, .6, .8, 1, 1.2], [75, 80, 85, 90]); a.text((.65, 72), "cents per question", "s", "mute", 12.5, dy=18)
a.line([(0, f(0)), (1.3, f(1.3))], "mute", 1.5, True); a.line([(.6, 80), (.6, f(.6))], "b", 1.4)
for n, p, col, at in (("A", A, "a", "se"), ("B", B, "b", "se"), ("C", C, "a", "se")): a.dot(p, col, 4.8); a.text(p, n, at, col, 14)
a.dot((.6, f(.6)), "ink", 4.6, open=True); a.text((.6, f(.6)), "mixture of A and C", "nw", "ink", 12.5); F.save(S)
