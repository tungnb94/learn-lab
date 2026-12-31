"""Figures of the lesson asd-fm-eval-4 (perplexity against bytes per token; cosine similarity of true and false versions).   python tools/figs/asd_fm_eval_4.py"""
from figlib import *
from math import log
S = "ai-system-design"; bpb = lambda n, l: n * l / log(2) / 60000; bA, bB = bpb(12500, 2.2), bpb(18750, 1.76)
assert abs(bA - .6612) < 1e-4 and abs(bB - .7935) < 1e-4
F = Fig("asd-fm-eval-4-bytes", 440, 300, "Perplexity against bytes per token. Two rising curves of constant bits per byte, 0.66 and 0.79. Model A sits on the lower curve at 4.8 bytes per token and perplexity 9.0, model B on the upper curve at 3.2 bytes and perplexity 5.8.",
        "Perplexity as a function of the bytes per token, for two fixed values of the bits per byte. Model B has the lower perplexity and lies on the worse curve. The example of the text, invented numbers.")
a = F.ax((50, 24, 360, 222), (1, 6), (0, 20), equal=False)
a.axes("", "perplexity", [(i, str(i)) for i in range(1, 7)], [5, 10, 15, 20]); a.text((3.5, 0), "bytes per token", "s", "mute", 12.5, dy=18)
a.curve(lambda b: 2 ** (bA * b), 1, 6, "a", 2.2); a.curve(lambda b: 2 ** (bB * b), 1, 5.4, "b", 2.2, True)
A, B = (4.8, 2 ** (bA * 4.8)), (3.2, 2 ** (bB * 3.2)); assert A[1] > B[1] and abs(A[1] - 9.03) < .01 and abs(B[1] - 5.81) < .01
a.dot(A, "a", 5); a.dot(B, "b", 5); a.text(A, "model A: 9.0", "se", "a", 13); a.text(B, "model B: 5.8", "nw", "b", 13)
a.text((5.62, 2 ** (bA * 5.62)), "0.66", "se", "a", 12.5); a.text((5.05, 2 ** (bB * 5.05)), "0.79 bits per byte", "nw", "b", 12.5); F.save(S)

# measured once with onnxruntime 1.27: Xenova/all-MiniLM-L6-v2 (mean pooling), Xenova/bge-small-en-v1.5 (first token); texts in the lesson
D = [("revenue", ((.874, .834), .639), ((.865, .867), .894)), ("lease", ((.878,), .492), ((.903,), .742)), ("bond price", ((.983,), .459), ((.908,), .737)),
     ("duration", ((.966,), .681), ((.973,), .826)), ("loan", ((.735,), .524), ((.887,), .803))]
fa, tr = [[x for r in D for x in r[m][0]] for m in (1, 2)], [[r[m][1] for r in D] for m in (1, 2)]
assert min(fa[0]) > max(tr[0]) and sum(t > f for t in tr[1] for f in fa[1]) == 3
F = Fig("asd-fm-eval-4-cosine", 860, 262, "Two panels, one per embedding model. For each of five statements the cosine similarity of false versions, filled, and of a true rewording, open. In the first panel all filled dots are to the right of all open ones; in the second nearly all.",
        "Cosine similarity to the original statement: filled dots are false versions, open circles are correct rewordings. First panel: all-MiniLM-L6-v2, second panel: bge-small-en-v1.5. Our own run, eleven pairs.", panels=(0, 430))
for m, x0, name in ((1, 0, "MiniLM"), (2, 430, "bge")):
    a = F.ax((x0 + 88, 40, 320, 180), (.4, 1), (0, 5), equal=False); F.title(x0 + 248, 22, name)
    a.axes("", "", [(.4, "0.4"), (.6, "0.6"), (.8, "0.8"), (1, "1")], []); a.text((.7, 0), "cosine similarity", "s", "mute", 12.5, dy=18)
    for i, r in enumerate(D):
        y = 4.5 - i; a.line([(.4, y), (1, y)], "mute", .5, True); a.text((.4, y), r[0], "w", "ink", 12.5)
        for f in r[m][0]: a.dot((f, y), "c", 5)
        a.dot((r[m][1], y), "g", 5, True)
F.save(S)
