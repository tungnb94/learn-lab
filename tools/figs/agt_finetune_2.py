"""Figures for the lesson agt-finetune-2 (what SFT optimises).   python tools/figs/agt_finetune_2.py   (needs torch, about 30 s)"""
from figlib import *
import torch, torch.nn as nn, torch.nn.functional as Fn
S = "ai-agents"; NP, NR, V, END, SEP = 30, 3, 24, 23, 20

F = Fig("agt-finetune-2-shift", 440, 250, "Input tokens above, targets one place to the left below; prompt targets masked, reply targets and the end token trained", "Each column is one position: the model reads the token above and must predict the token below. Grey targets are masked, blue ones are in the loss. The first trained prediction is made while reading the last prompt token.")
a = F.ax((8, 8, 424, 234), (0, 8), (0, 4.4), equal=False); T = ["…", "fall", "?", "assist.", "Which", "term", "?", "end", "\\n"]
a.text((0, 4.1), "read", "e", "ink", 13, dx=-6); a.text((0, 1.05), "predict", "e", "ink", 13, dx=-6)
for i in range(8):
    x = i + .5; m = i + 1 <= 3; box = lambda y0: [(i + .04, y0), (i + .96, y0), (i + .96, y0 + .8), (i + .04, y0 + .8)]
    a.poly(box(2.95), "mute" if i <= 3 else "a"); a.poly(box(1.45), "mute" if m else "a"); a.arrow((x, 2.9), (x, 2.32), "mute" if m else "a", 1.5)
    a.text((x, 3.35), T[i], "c", "ink", 12); a.text((x, 1.85), T[i + 1], "c", "mute" if m else "ink", 12)
a.text((1.5, .45), "masked (−100)", "c", "mute", 13); a.text((5.5, .45), "in the loss", "c", "a", 13); F.save(S)

def batch(n, g, tab): p = torch.randint(0, 20, (n, NP), generator=g); return torch.cat([p, torch.full((n, 1), SEP), tab[p[:, 0]], torch.full((n, 1), END)], 1)
class M(nn.Module):
    def __init__(s, d=32):
        super().__init__(); s.e = nn.Embedding(V, d); s.p = nn.Embedding(64, d); s.t = nn.TransformerEncoder(nn.TransformerEncoderLayer(d, 2, 64, 0.0, batch_first=True, norm_first=True), 2, enable_nested_tensor=False); s.n = nn.LayerNorm(d); s.o = nn.Linear(d, V)
    def forward(s, x): T = x.shape[1]; return s.o(s.n(s.t(s.e(x) + s.p(torch.arange(T)), mask=nn.Transformer.generate_square_subsequent_mask(T), is_causal=True)))
def run(masked, seed, steps=400):
    torch.manual_seed(seed); g = torch.Generator().manual_seed(seed); tab = torch.randint(0, 20, (20, NR), generator=g); m = M(); opt = torch.optim.Adam(m.parameters(), 3e-3); te = batch(512, torch.Generator().manual_seed(999), tab); H = []
    for i in range(steps + 1):
        if i % 20 == 0:
            with torch.no_grad(): H.append((i, float(Fn.cross_entropy(m(te[:, :-1]).transpose(1, 2), te[:, 1:], reduction="none")[:, NP:NP + NR].mean())))
        x = batch(32, g, tab); y = x.clone()
        if masked: y[:, :NP + 1] = -100
        loss = Fn.cross_entropy(m(x[:, :-1]).transpose(1, 2), y[:, 1:], ignore_index=-100); opt.zero_grad(); loss.backward(); opt.step()
    return H
A, B = [[run(k, s) for s in range(3)] for k in (True, False)]
first = lambda H: next(i for i, l in H if l < .1); print("steps to reply loss < 0.1: masked", [first(h) for h in A], "unmasked", [first(h) for h in B]); assert max(map(first, A)) < min(map(first, B))
F = Fig("agt-finetune-2-mask", 440, 280, "Loss on the reply tokens against training steps, with and without the prompt mask, three seeds each", "Our own run: a two-layer toy transformer, prompts of 30 random tokens, replies of 3 tokens fixed by the first prompt token, seeds 0 to 2. Loss on held-out reply tokens; solid with the mask, dashed without it.")
a = F.ax((42, 14, 384, 226), (0, 400), (0, 3.5), equal=False); a.axes("", "", [0, 100, 200, 300, 400], [0, 1, 2, 3], arrows=False)
for h in A: a.line(h, "a", 1.9)
for h in B: a.line(h, "c", 1.9, True)
a.text((62, .45), "mask", "w", "a", 13); a.text((215, 1.35), "no mask", "e", "c", 13); a.text((200, 0), "training steps", "s", "mute", 12, dy=18); a.text((400, 3.3), "loss on the reply", "w", "mute", 12.5); F.save(S)
