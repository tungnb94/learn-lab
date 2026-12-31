"""Figures of the lesson asd-inference-arch-4 (cache size by model; reserved and paged memory).   python tools/figs/asd_inference_arch_4.py"""
from math import ceil, log10
from figlib import *
S = "ai-system-design"
def cache(s, full, heads, dim, slide=0, window=0): return 2 * 2 * heads * dim * (full * s + slide * min(s, window))        # bytes, 16-bit numbers; full and sliding layers
M = {"8B: 32 heads": ((32, 32, 128), "c", True), "8B: 8 heads": ((32, 8, 128), "a", False), "30B: 2 heads, windows": ((13, 2, 128, 39, 2048), "g", False), "20B: 8 small heads, windows": ((12, 8, 64, 12, 128), "b", True)}
assert [round(cache(128000, *m) / 1e9, 1) for m, _, _ in M.values()] == [67.1, 16.8, 1.8, 3.1]
F = Fig("asd-inference-arch-4-size", 440, 300, "Size of the cache of one request against its length, both on logarithmic axes. Four rising lines. At 128,000 tokens an 8B model with full multi-head attention would need 67 gigabytes, with 8 key-value heads 17, a 20B model with windows 3.1 and a 30B model with 2 heads and windows 1.8.",
        "Cache of one request in 16-bit numbers, from the published configurations; heads are key-value heads. The top line is the 8B model as it would be with one key-value head per query head. Models with windows bend at the window length.")
a = F.ax((56, 22, 360, 226), (3, 5.2), (-2, 2.1), equal=False); a.axes("", "GB", [(3, "1k"), (4, "10k"), (log10(32000), "32k"), (log10(128000), "128k")], [(-1, "0.1"), (0, "1"), (1, "10"), (2, "100")]); a.text((4.05, -2), "tokens in the request", "s", "mute", 12.5, dy=18)
for t, (m, c, d) in M.items(): a.curve(lambda u: log10(cache(10**u, *m) / 1e9), 3, log10(128000), c, 2.2, d)
for t, x, at, dx, dy in (("8B: 32 heads", 4.2, "nw", 0, 0), ("8B: 8 heads", 4.3, "se", 0, 1), ("30B: 2 heads, windows", 4.2, "se", 0, 8), ("20B: 8 small heads, windows", 3.2, "se", 0, 8)):
    m, c, d = M[t]; a.text((x, log10(cache(10**x, *m) / 1e9)), t, at, c, 12.5, dx, dy)
F.save(S)

# reserved against paged: three requests, 40 slots of 1 block each
use = [(5, "a"), (3, "b"), (9, "g")]; cap = 40; res = 16
F = Fig("asd-inference-arch-4-pages", 440, 210, "Two rows of forty memory blocks. In the upper row two requests reserve sixteen blocks each and fill five and three of them; the third request does not fit. In the lower row the three requests occupy seventeen blocks scattered over the row, and twenty-three are free.",
        "Forty blocks of cache memory. Above, each request reserves the maximum of 16 blocks: two fit, and 8 blocks are used. Below, blocks are handed out when needed: all three fit, and 23 blocks are still free.")
a = F.ax((14, 10, 412, 190), (0, 40), (0, 10), equal=False); assert res * 2 <= cap < res * 3 and sum(n for n, _ in use) == 17
a.text((0, 9.2), "Reserved for the longest possible request", "e", "ink", 12.5, dx=-8); a.text((0, 4.3), "Paged", "e", "ink", 12.5, dx=-8)
def cell(x, y, c=None): a.poly([(x + .08, y), (x + .92, y), (x + .92, y + 1.5), (x + .08, y + 1.5)], c, w=1) if c else a.line([(x + .08, y), (x + .92, y), (x + .92, y + 1.5), (x + .08, y + 1.5), (x + .08, y)], "mute", .7)
for x in range(cap):
    j = x // res; cell(x, 6.6, use[j][1] if j < 2 and x - j * res < use[j][0] else None)
for j in range(2): a.line([(j * res + .1, 6.2), ((j + 1) * res - .1, 6.2)], use[j][1], 2.2); a.text((j * res + 8, 6.2), f"request {j + 1}", "s", use[j][1], 12.5, dy=-2)
a.text((36, 6.2), "3 does not fit", "s", "mute", 12, dy=-2, dx=-4)
own = dict(zip([0, 1, 4, 11, 12], "a" * 5)) | dict(zip([2, 3, 13], "b" * 3)) | dict(zip([5, 6, 7, 8, 9, 10, 14, 15, 16], "g" * 9)); assert len(own) == 17
for x in range(cap): cell(x, 1.8, own.get(x))
a.text((8.5, 1.8), "requests 1, 2 and 3", "s", "ink", 12.5, dy=-2); a.text((28.5, 1.8), "free", "s", "mute", 12.5, dy=-2); F.save(S)
