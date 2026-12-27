"""Figures for the lesson agt-finetune-4 (LoRA and QLoRA).   python tools/figs/agt_finetune_4.py"""
import numpy as np
from figlib import *
S = "ai-agents"
# code book of the NF4 data type: Dettmers et al. 2023, Appendix E (numbers, not artwork)
NF4 = np.array([-1.0, -0.6961928009986877, -0.5250730514526367, -0.39491748809814453, -0.28444138169288635, -0.18477343022823334, -0.09105003625154495, 0,
                0.07958029955625534, 0.16093020141124725, 0.24611230194568634, 0.33791524171829224, 0.44070982933044434, 0.5626170039176941, 0.7229568362236023, 1.0])
UNI = np.linspace(-1, 1, 16)


def quant(w, C=NF4, bs=64):
    b = w.reshape(-1, bs); s = np.abs(b).max(1, keepdims=True); i = np.searchsorted((C[1:] + C[:-1]) / 2, b / s); return (C[i] * s).reshape(w.shape), b / s


rng = np.random.default_rng(0); w = rng.normal(size=64 * 40000); qn, x = quant(w); qu, _ = quant(w, UNI); rel = lambda q: float(np.sqrt(((w - q) ** 2).mean() / (w ** 2).mean()))
assert round(rel(qn), 3) == .092 and round(rel(qu), 3) == .100
F = Fig("agt-finetune-4-nf4", 460, 235, "Histogram of scaled Gaussian weights with the sixteen NF4 levels, dense near zero, and sixteen equally spaced levels below",
        "Our own run: 40,000 blocks of 64 Gaussian weights, each block divided by its largest absolute value. Ticks: the 16 levels a stored code can stand for. NF4 puts more of them where the weights are.")
a = F.ax((20, 12, 420, 130), (-1.05, 1.05), (0, 1.25), equal=False); h, e = np.histogram(x[np.abs(x) < 1], bins=42, range=(-1, 1), density=True); h = h * 1.0 / h.max()
P = [(-1, 0)] + [p for k in range(42) for p in ((e[k], h[k]), (e[k + 1], h[k]))] + [(1, 0)]; a.poly(P, "mute", True, 1); a.text((-.98, .95), "scaled weights", "e", "mute", 12.5)
b = F.ax((20, 142, 420, 88), (-1.05, 1.05), (0, 1), equal=False)
for y, C, c, t in ((.78, NF4, "a", f"NF4: relative error {rel(qn) * 100:.1f}%"), (.28, UNI, "b", f"equal spacing: relative error {rel(qu) * 100:.1f}%")):
    b.line([(-1, y), (1, y)], "mute", 1)
    for v in C: b.line([(v, y - .1), (v, y + .12)], c, 2.4)
    b.text((0, y - .1), t, "s", c, 12.5, dy=-1)
F.save(S)

# what is left of an adapter after it is added to the 4-bit weights and rounded to 4 bits again
n = 1024; W = rng.normal(size=(n, n)) * .02; Q, _ = quant(W); nW = np.linalg.norm(W); G = rng.normal(size=(n, 16)) @ rng.normal(size=(16, n)); G /= np.linalg.norm(G)
E = [.002, .01, .02, .03, .04, .05, .06, .07, .08, .1, .12, .15, .2]; share = lambda R, D: float((R * D).sum() / (D * D).sum())
again = [share(quant(Q + e * nW * G)[0] - Q, e * nW * G) for e in E]; orig = [share(quant(W + e * nW * G)[0] - Q, e * nW * G) for e in E]
print([(e, round(p, 2), round(q, 2)) for e, p, q in zip(E, again, orig)]); assert again[2] < .03 < .2 < again[5] < .35 and again[9] > .8 and min(orig[1:]) > .97
F = Fig("agt-finetune-4-merge", 440, 250, "Share of the adapter that survives re-rounding against its relative size: near zero below three percent, about a quarter at five percent, above eighty percent at ten percent",
        "Our own run: Gaussian 1,024 × 1,024 matrix, rank-16 adapter, NF4 with blocks of 64. Share = projection of the realized change on the adapter.")
a = F.ax((46, 14, 380, 196), (0, .205), (0, 1.12), equal=False); a.axes("", "", [(v, f"{v * 100:.0f}%") for v in (.05, .1, .15, .2)], [(0, "0"), (.5, "50%"), (1, "100%")], arrows=False)
a.line(list(zip(E, again)), "c", 2.4); [a.dot(p, "c", 3) for p in zip(E, again)]; a.line(list(zip(E[1:], orig[1:])), "a", 2, True)
a.text((.1, 1.0), "round (original weights + adapter)", "n", "a", 12.5, dy=1); a.text((.105, .62), "round (4-bit weights + adapter)", "e", "c", 12.5); a.text((.1025, 0), "size of the adapter's change relative to the weights", "s", "mute", 12.5, dy=18); F.save(S)
