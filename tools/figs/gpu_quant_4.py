"""Figures for the lesson gpu-quant-4.   python tools/figs/gpu_quant_4.py
Histogram: PBO of pure noise, our own simulation, 2026-12-31 (T = 2,560, S = 16)."""
from figlib import *
from math import comb
from itertools import combinations
S = "gpu"
# eight blocks: a split, its complement, and the two halves of the subset tables
F = Fig("gpu-quant-4-blocks", 460, 250, "Eight blocks of rows, one split with four blocks in sample, its complement, and the same split divided into two halves of four blocks", "Eight blocks, four of them in sample (blue, solid). The complement needs no new sums: total minus blue. With subset tables the split is one row for blocks 1–4 plus one row for blocks 5–8.")
a = F.ax((112, 10, 340, 230), (-.1, 8.7), (-.35, 5.6), equal=False); pick = {0, 2, 3, 6}; other = set(range(8)) - pick; assert len(pick) == 4
def row(y, on, gap=0, col="a"):
    for s in range(8):
        x = s + (gap if s > 3 else 0); q = [(x + .04, y), (x + .94, y), (x + .94, y + .72), (x + .04, y + .72)]
        if s in on: a.poly(q, col, True, 2.4)
        else: a.line(q + q[:1], "mute", 1, True)
        a.text((x + .49, y + .36), str(s + 1), "c", "ink")
for y, on, nm in ((4.4, pick, "split"), (3.05, other, "complement")): row(y, on); a.text((0, y + .36), nm, "w", "ink", dx=-8)
row(1.3, pick, .5); a.text((0, 1.66), "two tables", "w", "ink", dx=-8)
one = [c for r in range(5) for c in combinations(range(4), r)]; assert len(one) == 16
a.text((2, .85), "one of 16 sums", "c", "ink"); a.text((6.5, .85), "one of 16 sums", "c", "ink"); a.text((4.25, .85), "+", "c", "ink")
a.text((4.25, .1), "all 70 splits of eight blocks from 2 × 16 stored sums", "c", "ink"); assert comb(8, 4) == 70; F.save(S)

h1 = [0, 14, 46, 136, 302, 505, 775, 931, 1162, 1226, 1257, 1091, 891, 733, 407, 286, 162, 58, 16, 2]; h2 = [0, 0, 1, 2, 3, 14, 52, 107, 113, 179, 169, 154, 133, 48, 20, 5, 0, 0, 0, 0]
assert sum(h1) == 10000 and sum(h2) == 1000
F = Fig("gpu-quant-4-null", 440, 290, "Histograms of the probability of backtest overfitting on pure noise, for 100 and for 1000 strategies, both centred at one half", "PBO of panels without any skill. Filled: 100 strategies, 10,000 panels. Red line: 1,000 strategies, 1,000 panels. The amber marks enclose 90% of the filled histogram.")
a = F.ax((50, 14, 375, 225), (0, 1), (0, 19), equal=False); a.axes("", "", [(j / 4, m) for j, m in enumerate(("0", "0.25", "0.5", "0.75", "1"))], [(5, "5%"), (10, "10%"), (15, "15%")], arrows=False)
for j, c in enumerate(h1):
    if c: a.poly([(j / 20, 0), ((j + 1) / 20, 0), ((j + 1) / 20, c / 100), (j / 20, c / 100)], "a", True, .8)
st = []
for j, c in enumerate(h2): st += [(j / 20, c / 10), ((j + 1) / 20, c / 10)]
a.line([p for p in st if .1 <= p[0] <= .8], "c", 1.8)
for q in (.25, .753): a.line([(q, 0), (q, 14)], "b", 1.6, True)
a.text((.25, 14.3), "5% point", "n", "ink"); a.text((.753, 14.3), "95% point", "n", "ink"); a.text((.5, 0), "PBO", "s", "ink", dy=20); F.save(S)
