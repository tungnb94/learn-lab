"""Checks behind two passages of the lesson asd-finetune-data-2 (no figure is drawn).   python tools/figs/asd_finetune_data_2_check.py

1. Activation memory of one block with the shape of Qwen3-8B (width 4096, 32 heads of 128, 8 key-value heads, inner width 12288,
   normalization of queries and keys per head), written after the layer in Hugging Face Transformers: normalization computed in
   float32, rotary positions, keys and values repeated to 32 heads, scaled_dot_product_attention, gated feed-forward. Random
   weights, BF16, CPU, one sequence. WHAT IS COUNTED: after one forward pass, every tensor that the backward graph holds in a
   _saved_ field, each distinct storage once, in bytes; weights and the rotary tables are left out. Not counted: the temporary
   tensors of the backward pass itself, the allocator's overhead, and whatever a GPU attention kernel keeps. "adapter" = all
   weights frozen, rank-16 LoRA on the seven linear layers; the block's input needs a gradient in both cases, as it does behind
   an earlier trained block.
2. The toy for quantization-aware training: 16 weights, 3-bit grid, straight-through estimator.
"""
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
H, NH, NKV, HD, FF, R = 4096, 32, 8, 128, 12288, 16

class RMS(nn.Module):
    def __init__(s, d): super().__init__(); s.weight = nn.Parameter(torch.ones(d))
    def forward(s, x):
        y = x.to(torch.float32); y = y * torch.rsqrt(y.pow(2).mean(-1, keepdim=True) + 1e-6)
        return s.weight * y.to(x.dtype)

class Lin(nn.Module):
    def __init__(s, i, o, r):
        super().__init__(); s.l = nn.Linear(i, o, bias=False); s.r = r
        if r: s.A = nn.Linear(i, r, bias=False); s.B = nn.Linear(r, o, bias=False); s.l.weight.requires_grad_(False)
    def forward(s, x): return s.l(x) + s.B(s.A(x)) if s.r else s.l(x)

def rot(x): return torch.cat((-x[..., HD // 2:], x[..., :HD // 2]), -1)

class Block(nn.Module):
    def __init__(s, r=0):
        super().__init__(); s.n1, s.n2, s.qn, s.kn = RMS(H), RMS(H), RMS(HD), RMS(HD)
        s.q, s.k, s.v, s.o = Lin(H, NH * HD, r), Lin(H, NKV * HD, r), Lin(H, NKV * HD, r), Lin(NH * HD, H, r)
        s.g, s.u, s.d = Lin(H, FF, r), Lin(H, FF, r), Lin(FF, H, r)
        if r:
            for n in (s.n1, s.n2, s.qn, s.kn): n.weight.requires_grad_(False)
    def forward(s, x, cos, sin):
        b, t, _ = x.shape; h = s.n1(x)
        q = s.qn(s.q(h).view(b, t, NH, HD)).transpose(1, 2); k = s.kn(s.k(h).view(b, t, NKV, HD)).transpose(1, 2)
        v = s.v(h).view(b, t, NKV, HD).transpose(1, 2)
        q = q * cos + rot(q) * sin; k = k * cos + rot(k) * sin
        rep = lambda z: z[:, :, None].expand(b, NKV, NH // NKV, t, HD).reshape(b, NH, t, HD)
        a = F.scaled_dot_product_attention(q, rep(k), rep(v), is_causal=True)
        x = x + s.o(a.transpose(1, 2).reshape(b, t, -1)); h = s.n2(x)
        return x + s.d(F.silu(s.g(h)) * s.u(h))

def saved_bytes(out, skip):
    seen, stack, store = set(), [out.grad_fn], {}
    while stack:
        f = stack.pop()
        if f is None or f in seen: continue
        seen.add(f)
        for a in dir(f):
            if not a.startswith("_saved_"): continue
            try: v = getattr(f, a)
            except Exception: continue
            for t in (v if isinstance(v, (tuple, list)) else [v]):
                if torch.is_tensor(t) and t.data_ptr() not in skip: store[t.untyped_storage().data_ptr()] = t.untyped_storage().nbytes()
        stack += [g for g, _ in f.next_functions]
    return sum(store.values())

def count(r, T):
    torch.manual_seed(0); m = Block(r).to(torch.bfloat16); cos, sin = torch.randn(2, T, HD).to(torch.bfloat16)
    x = torch.randn(1, T, H).to(torch.bfloat16).requires_grad_(True)
    return saved_bytes(m(x, cos, sin).float().pow(2).sum(), {p.data_ptr() for p in m.parameters()} | {cos.data_ptr(), sin.data_ptr()})

def activations():
    full, lora, half = count(0, 1024), count(R, 1024), count(0, 512)
    print(f"saved for backward, 1,024 tokens: all weights trained {full:,} bytes = {full / (1024 * H):.1f} sbh; adapter only {lora:,} bytes = {lora / (1024 * H):.1f} sbh")
    assert half * 2 == full, "not proportional to the length"          # no s-by-s attention matrix is saved
    assert round(full / 1e6) == 250 and round(lora / 1e6) == 223
    return full, lora

def qat(rho, draws=40, d=16, n=4000, steps=2000, lr=.01, c=2.0):
    """Target y = w.x, w ~ N(0,1); grid of spacing c/3 with levels -3..3. Trained weights start at w; plain gradient steps on the
    training loss of the rounded weights, gradient passed straight through; the rounded vector with the lowest training loss is
    kept. Error on new data = e'Σe with the true Σ. Returns mean error of rounding, of training, draws without any gain, and the mean squared distance of both from w."""
    D = c / 3; quant = lambda v: np.clip(np.round(v / D), -3, 3) * D
    Sig = (1 - rho) * np.eye(d) + rho * np.ones((d, d)); Lc = np.linalg.cholesky(Sig); out = []
    for s in range(draws):
        g = np.random.default_rng(s); w = g.standard_normal(d); X = g.standard_normal((n, d)) @ Lc.T; S = X.T @ X / n
        tr = lambda q: (q - w) @ S @ (q - w); te = lambda q: (q - w) @ Sig @ (q - w)
        v = w.copy(); best = quant(v); q0 = best.copy()
        for _ in range(steps):
            q = quant(v)
            if tr(q) < tr(best): best = q
            v = v - lr * 2 * S @ (q - w)
        out.append((te(q0), te(best), bool((best == q0).all()), ((q0 - w) ** 2).sum(), ((best - w) ** 2).sum()))
    o = np.array(out, float); return o[:, 0].mean(), o[:, 1].mean(), int(o[:, 2].sum()), o[:, 3].mean(), o[:, 4].mean()

if __name__ == "__main__":
    activations()
    want = {0: (.802, .807, 30), .5: (.678, .440, 15), .9: (.578, .122, 13)}
    for rho in (0, .5, .9):
        a, b, k, da, db = qat(rho); print(f"correlation {rho}: rounded afterwards {a:.3f}, trained with rounding {b:.3f}, no gain in {k} of 40 draws; squared distance from the true weights {da:.2f} and {db:.2f}")
        assert (round(a, 3), round(b, 3), k) == want[rho] and db >= da
