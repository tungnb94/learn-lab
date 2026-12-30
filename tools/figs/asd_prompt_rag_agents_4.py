"""Figures of the lesson asd-prompt-rag-agents-4 (cost of long context against retrieval; recall after post-filtering).   python tools/figs/asd_prompt_rag_agents_4.py"""
from figlib import *
from math import comb, log10
S = "ai-system-design"; PIN, PREAD, PWRITE, POUT = 2e-6, .1e-6, 2.5e-6, 10e-6
common = 2000 * PREAD + 60 * PIN + 350 * POUT; rag = common + 3440 * PIN + 24500 * .05e-6; assert abs(rag - .011925) < 1e-9
cost = lambda L, h: common + L * (h * PREAD + (1 - h) * PWRITE); star = lambda h: (rag - common) / (h * PREAD + (1 - h) * PWRITE)
assert [round(star(h)) for h in (1, .9, 0)] == [81050, 23838, 3242]
F = Fig("asd-prompt-rag-agents-4-cost", 440, 300, "Cost per question against the size of the material on logarithmic axes. Three rising curves for cache hit rates of 100, 90 and 0 percent cross the flat line of retrieval at about 81, 24 and 3 thousand tokens.",
        "Cost of one question if all the material is in the prompt, by cache hit rate, against retrieval of eight passages (dashed). Prices of 30 December 2026 and the token counts of the text. Left of a dot, putting everything in is cheaper.")
a = F.ax((62, 24, 350, 222), (3, 6), (-2.5, .5), equal=False)
a.axes("", "USD per question", [(3, "1k"), (4, "10k"), (5, "100k"), (6, "1M")], [(-2, "0.01"), (-1, "0.1"), (0, "1")]); a.text((4.5, -2.5), "tokens of material", "s", "mute", 12.5, dy=18)
a.line([(3, log10(rag)), (6, log10(rag))], "ink", 1.8, True); a.text((3.05, log10(rag)), "retrieval", "ne", "ink", 12.5, dx=-4)
for h, c in ((1, "a"), (.9, "b"), (0, "c")):
    a.curve(lambda u: log10(cost(10 ** u, h)), 3, 6 if h else 5.95, c, 2.2); a.dot((log10(star(h)), log10(rag)), c, 4.4)
a.text((5.62, -1.62), "100%", "c", "a", 13); a.text((5.5, log10(cost(10 ** 5.5, .9))), "90%", "nw", "b", 13); a.text((4.9, log10(cost(10 ** 4.9, 0))), "0% cache hits", "nw", "c", 13); F.save(S)

def rec(m, s, k=8): return sum(min(x, k) * comb(m, x) * s ** x * (1 - s) ** (m - x) for x in range(m + 1)) / k
assert abs(rec(40, .1) - .497) < .001 and abs(rec(400, .02) - .862) < .001
F = Fig("asd-prompt-rag-agents-4-filter", 440, 300, "Recall at 8 after filtering a list of 40, 100 or 400 candidates, against the share of the collection that passes the filter. Each curve falls to zero as the share gets small, the shorter lists first.",
        "Share of the right eight passages that survive when the filter is applied after the search, for candidate lists of 40, 100 and 400. Exact values from the formula of the text, for a filter unrelated to the ranking.")
a = F.ax((50, 24, 364, 222), (-3, 0), (0, 1.1), equal=False)
a.axes("", "recall@8", [(-3, "0.1%"), (-2, "1%"), (-1, "10%"), (0, "100%")], [.25, .5, .75, 1]); a.text((-1.5, 0), "share of the collection that passes the filter", "s", "mute", 12.5, dy=18)
for m, c, d, x in ((40, "c", False, -1.08), (100, "b", True, -1.5), (400, "a", False, -2.1)):
    a.curve(lambda u: rec(m, 10 ** u), -3, 0, c, 2.2, d); a.text((x, rec(m, 10 ** x)), str(m), "nw" if m > 40 else "e", c, 13)
F.save(S)
