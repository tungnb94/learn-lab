"""Figures of the lesson asd-inference-arch-3 (speed-up from compression; from speculative decoding).   python tools/figs/asd_inference_arch_3.py"""
from math import log2
from figlib import *
S = "ai-system-design"; P, K, W, F_ = 8.03e9, 131072, .8 * 3.35e12, .5 * 989e12          # 8B model, 128 KiB of cache per token, assumed effective bandwidth and arithmetic
bytes_ = lambda B, s, w=2, kv=1: P * w + B * s * K * kv
gain = lambda B, s, w, kv: bytes_(B, s) / bytes_(B, s, w, kv)
assert [round(gain(B, 3200, .5625, 1), 2) for B in (1, 16, 64, 128)] == [3.34, 2.03, 1.37, 1.2] and [round(gain(B, 3200, 2, .5), 2) for B in (1, 16, 64, 128)] == [1.01, 1.17, 1.46, 1.63]
assert all(2 * P * B / F_ < bytes_(B, 3200, .5625, .5) / W for B in (1, 16, 64, 128))      # still limited by bandwidth
F = Fig("asd-inference-arch-3-compress", 440, 290, "Speed-up of a decoding step against the number of requests in the batch. The curve for 4-bit weights starts at 3.3 and falls to 1.2. The curve for an 8-bit cache starts at 1 and rises to 1.6. The curve for both falls from 3.5 to 2.2.",
        "Speed-up of one decoding step for the 8B model with 3,200 tokens per request, by the ratio of bytes read. 4-bit weights are counted with 4.5 bits per parameter, scales included.")
a = F.ax((44, 20, 372, 222), (0, 7.2), (.8, 3.8), equal=False); a.axes("", "speed-up", [(i, str(2**i)) for i in range(0, 8)], [1, 2, 3]); a.text((3.6, .8), "requests in the batch", "s", "mute", 12.5, dy=18)
for w, kv, c, d, x, t, at in ((.5625, 1, "a", False, 3.1, "4-bit weights", "sw"), (2, .5, "b", True, 5.2, "8-bit cache", "se"), (.5625, .5, "g", False, 4.4, "both", "ne")):
    a.curve(lambda u: gain(2**u, 3200, w, kv), 0, 7, c, 2.2, d); a.text((x, gain(2**x, 3200, w, kv)), t, at, c, 13)
F.save(S)

E = lambda al, g: (1 - al**(g + 1)) / (1 - al)
def spec(B, s, g, al=.6, c=.06): by = bytes_(B, s) / W; f = 2 * P * B / F_; pl = max(by, f); return E(al, g) * pl / (g * c * pl + max(by, f * (g + 1)))
assert [round(spec(B, 500, 3), 2) for B in (1, 32, 64, 128, 256)] == [1.84, 1.84, 1.70, 1.09, .75] and round(spec(128, 500, 1), 2) == 1.51 and round(spec(100, 4000, 3), 2) == 1.84
F = Fig("asd-inference-arch-3-batch", 440, 290, "Speed-up from speculative decoding against the batch size. With 500 tokens per request, three draft tokens gain 1.84 up to batch 57 and lose from about 150; one draft token gains 1.51 for longer. With 4,000 tokens per request the gain of 1.84 stays until memory is full at about 114 requests.",
        "Speed-up from speculative decoding in the model of the text (acceptance 0.6, drafting 6% of a step per token). Below 1 it slows the server down. The dashed curve lies on the level of the other one (drawn a little higher) and ends where 60 GB of cache are full.")
a = F.ax((44, 20, 372, 222), (0, 8.2), (.5, 2.1), equal=False); a.axes("", "speed-up", [(i, str(2**i)) for i in range(0, 9)], [.5, 1, 1.5, 2]); a.text((4.1, .5), "requests in the batch", "s", "mute", 12.5, dy=18); a.line([(0, 1), (8.1, 1)], "mute", 1.1)
a.curve(lambda u: spec(2**u, 500, 3), 0, 8, "c", 2.2); a.curve(lambda u: spec(2**u, 500, 1), 0, 8, "a", 2.2); m = log2(60e9 / (4000 * K)); assert 6.8 < m < 6.9
a.curve(lambda u: spec(2**u, 4000, 3) + .035, 0, m, "g", 2.2, True); a.dot((m, spec(2**m, 4000, 3) + .035), "g", 3.6)
a.text((3.2, 1.88), "3 drafts, 4,000 tokens", "n", "g", 13, dy=-1); a.text((3.2, 1.84), "3 drafts, 500 tokens", "s", "c", 13, dy=2); a.text((3.2, 1.51), "1 draft, 500 tokens", "s", "a", 13); a.text((.2, 1), "no gain", "se", "mute", 12.5); F.save(S)
