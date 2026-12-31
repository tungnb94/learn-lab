"""Figures of the lesson asd-finetune-data-7 (similarity after a few changed words; S-curves of banding with our own MinHash run).   python tools/figs/asd_finetune_data_7.py"""
import numpy as np
from figlib import *
S = "ai-system-design"
def shingles(w, s): return {tuple(w[i:i + s]) for i in range(len(w) - s + 1)}
J = lambda w, c, s=5: (w - s + 1 - s * c) / (w - s + 1 + s * c)
for w, c, s in ((40, 1, 5), (40, 3, 5), (40, 3, 3), (100, 3, 5), (400, 8, 5), (400, 9, 5)):
    x = list(range(w)); y = x[:]
    for k in range(c): y[(w * (2 * k + 1)) // (2 * c)] = -1 - k
    A, B = shingles(x, s), shingles(y, s); assert abs(len(A & B) / len(A | B) - J(w, c, s)) < 1e-12
assert J(400, 8) > .8 > J(400, 9) and round(J(40, 1), 2) == .76
F = Fig("asd-finetune-data-7-length", 440, 300, "Jaccard similarity of a text with a copy in which one, two or three words were changed, against the length of the text. All curves rise with length. At 40 words the similarity is 0.76, 0.57 and 0.41, below the dashed line at 0.8.",
        "Similarity of five-word shingles between a text and a copy with one, two or three changed words, by length of the text (Result 2). Dashed: the usual threshold of 0.8. Dots: a 40-word exam item.")
a = F.ax((46, 24, 366, 222), (20, 210), (0, 1.12), equal=False)
a.axes("", "similarity J", [(40, "40"), (80, "80"), (120, "120"), (160, "160"), (200, "200")], [.2, .4, .6, .8, 1]); a.text((115, 0), "words in the text", "s", "mute", 12.5, dy=18)
a.line([(20, .8), (207, .8)], "ink", 1.5, True)
for c, col, x0 in ((1, "a", 24), (2, "b", 30), (3, "c", 36)):
    a.curve(lambda w: J(w, c), x0, 205, col, 2.2); a.dot((40, J(40, c)), col, 4)
a.text((62, .97), "1 word changed", "c", "a", 13, dx=2); a.text((130, .66), "3 words changed", "c", "c", 13, dx=10); F.save(S)

P = lambda j, b, r: 1 - (1 - j ** r) ** b
rng = np.random.default_rng(7); p = np.uint64(2 ** 31 - 1); dots = []
for inter in (20, 50, 62, 67, 72, 80, 89, 95):                   # |A| = |B| = 100
    hit, est = 0, []
    for _ in range(1000):
        u = np.unique(rng.integers(0, 2 ** 31 - 1, 230)); u = rng.permutation(u)[:200 - inter].astype(np.uint64); assert len(u) == 200 - inter
        A, B = (rng.integers(1, 2 ** 31 - 1, (128, 1)).astype(np.uint64) for _ in "ab"); H = (A * u + B) % p
        eq = H[:, :100].min(1) == H[:, 100 - inter:].min(1); hit += eq.reshape(16, 8).all(1).any(); est.append(eq.mean())
    j = inter / (200 - inter); dots.append((j, hit / 1000)); se = (P(j, 16, 8) * (1 - P(j, 16, 8)) / 1000) ** .5
    print(round(j, 3), hit / 1000, round(P(j, 16, 8), 3), "estimate", round(np.mean(est), 3), "sd", round(np.std(est), 4), round((j * (1 - j) / 128) ** .5, 4)); assert abs(hit / 1000 - P(j, 16, 8)) < 4 * se + .002
F = Fig("asd-finetune-data-7-scurve", 440, 300, "Probability that a pair becomes a candidate against its similarity, for 32 bands of 4 rows, 16 of 8 and 8 of 16. All are S-shaped; more rows move the curve to the right. Dots of our simulation lie on the middle curve.",
        "Probability of becoming a candidate for three ways to divide 128 minimum hashes into bands × rows. Dots: our own run for 16 × 8, 1,000 pairs of sets of 100 elements each, seed 7.")
a = F.ax((46, 24, 366, 222), (0, 1.04), (0, 1.12), equal=False)
a.axes("", "P(candidate)", [.2, .4, .6, .8, 1], [.25, .5, .75, 1]); a.text((.5, 0), "similarity J", "s", "mute", 12.5, dy=18)
a.curve(lambda j: P(j, 32, 4), 0, 1, "a", 2.2); a.curve(lambda j: P(j, 16, 8), 0, 1, "b", 2.2); a.curve(lambda j: P(j, 8, 16), 0, 1, "c", 2.2, True)
for d in dots: a.dot(d, "ink", 3.4)
a.text((.38, P(.38, 32, 4)), "32 × 4", "nw", "a", 13); a.text((.62, .3), "16 × 8", "w", "b", 13); a.text((.87, .36), "8 × 16", "e", "c", 13, dx=-2, dy=18); F.save(S)
