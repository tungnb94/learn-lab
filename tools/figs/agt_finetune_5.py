"""Figures for the lesson agt-finetune-5 (when training goes wrong).   python tools/figs/agt_finetune_5.py   (about a minute on a CPU)

Toy model: a two-layer transformer that first learns to copy a string of digits (the "old" skill) and is then fine-tuned to
reverse it (the "new" skill). Prompt: mode token, 3-6 digits, separator. Reply: the digits, then an end token."""
import torch, torch.nn as nn, torch.nn.functional as nnF
import numpy as np
from figlib import *
S = "ai-agents"
END, SEP, COPY, REV, PAD = 10, 11, 12, 13, 14


def batch(n, mode, g):
    X = torch.full((n, 15), PAD); Y = torch.full((n, 15), -100)
    for i in range(n):
        m = int(torch.randint(3, 7, (1,), generator=g)); d = torch.randint(0, 10, (m,), generator=g); r = d if mode == COPY else d.flip(0)
        s = torch.cat([torch.tensor([mode]), d, torch.tensor([SEP]), r, torch.tensor([END])]); X[i, :len(s)] = s; Y[i, m + 1:len(s) - 1] = s[m + 2:]
    return X, Y


class Net(nn.Module):
    def __init__(s, d=64):
        super().__init__(); s.e = nn.Embedding(15, d); s.p = nn.Embedding(40, d); s.n = nn.LayerNorm(d); s.o = nn.Linear(d, 15)
        s.b = nn.ModuleList([nn.TransformerEncoderLayer(d, 4, 4 * d, 0., batch_first=True, norm_first=True) for _ in range(2)])
    def forward(s, x):
        T = x.shape[1]; h = s.e(x) + s.p(torch.arange(T)); m = torch.triu(torch.full((T, T), float("-inf")), 1)
        for b in s.b: h = b(h, src_mask=m)
        return s.o(s.n(h))


loss = lambda X, Y: nnF.cross_entropy(net(X).flatten(0, 1), Y.flatten(), ignore_index=-100)


@torch.no_grad()
def right(X, Y, skip_end=False):
    """share of replies that are right token by token (this equals greedy generation being right); skip_end ignores the end token"""
    ok = (net(X).argmax(-1) == Y) | (Y == -100) | ((Y == END) if skip_end else False); return ok.all(1).float().mean().item()


@torch.no_grad()
def stops(X, Y): return (net(X).argmax(-1) == END)[Y == END].float().mean().item()   # is END the first choice where the reply should stop


@torch.no_grad()
def ends(X, n=150):
    """share of greedy replies that produce the end token within 16 tokens"""
    st = (X[:n] == SEP).int().argmax(1); k = 0
    for L in st.unique():
        s = X[:n][st == L][:, :L + 1]; dn = torch.zeros(len(s), dtype=bool)
        for _ in range(16): t = net(s).argmax(-1)[:, -1:]; dn |= t[:, 0] == END; s = torch.cat([s, t], 1)
        k += dn.sum().item()
    return k / n


g = torch.Generator().manual_seed(0); torch.manual_seed(0); net = Net(); opt = torch.optim.AdamW(net.parameters(), 1e-3)
Xc, Yc = batch(20000, COPY, g); Xt, Yt = batch(4000, REV, g); Xd, Yd = batch(600, REV, g); Xo, Yo = batch(600, COPY, g)
for _ in range(1200): j = torch.randint(0, 20000, (128,), generator=g); l = loss(Xc[j], Yc[j]); opt.zero_grad(); l.backward(); opt.step()
base = {k: v.clone() for k, v in net.state_dict().items()}; print("base: old", right(Xo, Yo), "new", right(Xd, Yd), "ends", ends(Xd))


def run(name, n=4000, lr=5e-4, mask_end=False, mix=0, steps=360, every=20):
    net.load_state_dict(base); gg = torch.Generator().manual_seed(1); opt = torch.optim.AdamW(net.parameters(), lr); X, Y = Xt[:n], Yt[:n].clone(); H = []; win = []
    if mask_end: Y[Y == END] = -100
    for i in range(steps + 1):
        j = torch.randint(0, n, (32 - mix,), generator=gg); x, y = X[j], Y[j]
        if mix: j = torch.randint(0, 20000, (mix,), generator=gg); x, y = torch.cat([x, Xc[j]]), torch.cat([y, Yc[j]])
        l = loss(x, y); win.append(l.item())
        if i % every == 0:
            with torch.no_grad(): v = loss(Xd, Yd).item()
            H.append(dict(step=i, train=float(np.mean(win)), last=l.item(), val=v, new=right(Xd, Yd), digits=right(Xd, Yd, True), old=right(Xo, Yo), stop=stops(Xd, Yd))); win = []
        opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(net.parameters(), 1.); opt.step()
    print(name); [print("  ", {k: round(v, 3) for k, v in h.items()}) for h in H[::3]]; print("   ends within 16 tokens", ends(Xd)); return H


R = dict(ok=run("healthy"), few=run("40 examples", n=40), hot=run("step x60", lr=3e-2), noend=run("end token masked", mask_end=True), mix=run("8 of 32 old examples", mix=8))
C = lambda r, k: [(h["step"], h[k]) for h in R[r]]
f = R["few"]; i = min(range(len(f)), key=lambda k: f[k]["val"]); assert 0 < i < 8 and f[-1]["val"] > 1.2 * f[i]["val"] and f[-1]["new"] >= f[i]["new"] and f[-1]["train"] < .01
assert R["ok"][-1]["new"] > .9 and R["ok"][-1]["old"] < .1 and R["mix"][-1]["old"] > .9 and R["mix"][-1]["new"] > .95 and R["noend"][-1]["digits"] > .9 and R["noend"][-1]["stop"] < .8 and R["ok"][-1]["stop"] > .99

F = Fig("agt-finetune-5-losses", 780, 250, "Training and held-out loss of three toy runs: both fall; training loss falls while held-out loss rises; both jump about at a high level",
        "Our own run (toy transformer, 64 wide, 2 layers, batch 32, seed 1), log scale. Solid: held-out loss. Dashed: training loss, averaged over 20 steps.", panels=(0, 260, 520))
for k, (r, t) in enumerate((("ok", "4,000 examples"), ("few", "40 examples"), ("hot", "learning rate × 60"))):
    F.title(260 * k + 145, 16, t); a = F.ax((260 * k + 42, 26, 208, 186), (0, 365), (-3, 1), equal=False); a.axes("", "", (0, 180, 360), [(-3, "0.001"), (-2, "0.01"), (-1, "0.1"), (0, "1"), (1, "10")], arrows=False)
    lg = lambda P: [(x, max(-3, math.log10(y))) for x, y in P]; a.line(lg(C(r, "train")), "b", 2, True); a.line(lg(C(r, "val")), "a", 2.4); a.text((180, -3), "step", "s", "mute", 12, dy=16)
F.save(S)
F = Fig("agt-finetune-5-rates", 780, 262, "Three toy runs: new skill, old skill and share of replies that stop where they should. Healthy run loses the old skill; masked end token loses the ending; mixing old examples keeps everything",
        "Same toy. Solid: new skill right, the end token not counted. Dashed: old skill right. Dots: end token is the first choice where the reply should stop.", panels=(0, 260, 520))
for k, (r, t) in enumerate((("ok", "new task only"), ("noend", "end token not trained"), ("mix", "a quarter old examples"))):
    F.title(260 * k + 145, 16, t); a = F.ax((260 * k + 42, 28, 208, 186), (0, 365), (0, 1.06), equal=False); a.axes("", "", (0, 180, 360), [(0, "0"), (.5, "50%"), (1, "100%")], arrows=False)
    a.line(C(r, "digits"), "a", 2.4); a.line(C(r, "old"), "c", 2, True); [a.dot(p, "g", 2.6) for p in C(r, "stop")]; a.text((180, 0), "step", "s", "mute", 12, dy=16)
F.save(S)

# a pull toward the old weights: plain and weighted by the old curvature
Ho, gn = np.diag([100., 1.]), np.array([-1., -1.]); old = lambda d: float(d @ Ho @ d / 2); new = lambda d: float(gn @ d + d @ d / 2)
plain = lambda l: -np.linalg.solve(np.eye(2) * (1 + l), gn); ewc = lambda l: -np.linalg.solve(np.eye(2) + l * Ho, gn)
lo, hi = 1e-3, 1e3
for _ in range(200): mid = math.sqrt(lo * hi); lo, hi = (mid, hi) if old(ewc(mid)) > old(plain(9)) else (lo, mid)
p, q = plain(9), ewc(lo); print("same damage", old(p), old(q), "lambda", lo, "points", p, q, "new loss", new(p), new(q)); assert new(q) < 2 * new(p) < 0
F = Fig("agt-finetune-5-pull", 440, 270, "Narrow ellipse of the old loss, the unconstrained step at (1, 1), a straight path for the plain pull and a curved path along the ellipse for the weighted pull",
        "Moves δ away from the base weights as the pull λ grows from 0. Both dots lie on the same contour of the old loss: equal damage, but the weighted pull keeps far more of the new task.")
a = F.ax((30, 12, 395, 232), (-.32, 1.48), (-.18, 1.12), equal=False); a.axes("δ_1", "δ_2", (), (), (0, 0))
a.clip(); a.ellipse((0, 0), ((math.sqrt(2 * old(p) / 100), 0), (0, math.sqrt(2 * old(p)))), "mute"); a.ellipse((0, 0), ((1.005, 0), (0, 10.05)), "mute", False, 1.2, True); a.clip(False)
L = np.geomspace(1e-4, 1e4, 120); a.line([tuple(plain(l)) for l in L], "c", 2, True); a.line([tuple(ewc(l)) for l in L], "a", 2.4); a.dot((1, 1), "ink", 4.5); a.dot(tuple(p), "c", 4.5); a.dot(tuple(q), "a", 4.5)
a.text((1, 1), "no pull", "e", "ink", 12.5, dx=2); a.text((.52, .47), "plain pull", "se", "c", 12.5, dy=4); a.text((.5, .93), "weighted pull", "s", "a", 12.5); F.save(S)
