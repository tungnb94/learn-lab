"""Figures for the subject rl-theory.   python tools/figs/rlt.py"""
from figlib import *
S = "rl-theory"


def node(a, p, t, r=.2, col="mute"): a.ellipse(p, ((r, 0), (0, r)), col, True, 1.5, n=40); a.math(p, t, "c")


def arc(a, p, q, bend, col, dash=False):
    """curved arrow from p to q; bend = height of the arc to the left of the direction"""
    m = ((p[0] + q[0]) / 2 - 2 * bend * (q[1] - p[1]) / math.dist(p, q), (p[1] + q[1]) / 2 + 2 * bend * (q[0] - p[0]) / math.dist(p, q)); B = lambda t: tuple((1 - t) ** 2 * p[i] + 2 * t * (1 - t) * m[i] + t * t * q[i] for i in (0, 1)); a.line([B(t / 20) for t in range(19)], col, 1.8, dash); a.arrow(B(.9), q, col, 1.8)


def loop(a, p, r, col, dash=False):
    """arrow from the top of the node back to it"""
    P = [(p[0] + .17 * math.sin(t) * 1.0, p[1] + r + .17 - .2 * math.cos(t)) for t in [math.pi * 2 * (.06 + .8 * i / 30) for i in range(31)]]; a.line(P, col, 1.8, dash); a.arrow(P[-1], (p[0] - .07, p[1] + r), col, 1.8)


POS = {"s_1": (0, 0), "s_2": (1.3, 0), "s_5": (2.6, 0), "s_3": (0, 1.2), "s_4": (1.3, 1.2)}
MOVE = {("s_1", "a_1"): "s_3", ("s_1", "a_2"): "s_2", ("s_2", "a_1"): "s_4", ("s_2", "a_2"): "s_5"}
F = Fig("rlt-pg-2-mdp", 440, 260, "Five states with deterministic moves up and right; only the move up from s2 pays", "Up is a₁, right is a₂. Only the move from s₂ up to s₄ pays; s₃, s₄, s₅ are absorbing.")
a = F.ax((10, 10, 420, 240), (-.55, 3.0), (-.45, 1.6)); r = .21
for (s, u), t in MOVE.items():
    p, q = POS[s], POS[t]; d = math.dist(p, q); k = ((q[0] - p[0]) / d, (q[1] - p[1]) / d); assert k == ((0, 1) if u == "a_1" else (1, 0)); pay = t == "s_4"; a.arrow((p[0] + r * k[0], p[1] + r * k[1]), (q[0] - (r + .03) * k[0], q[1] - (r + .03) * k[1]), "g" if pay else "ink", 2.6 if pay else 1.8); m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); a.math(m, u, "w" if u == "a_1" else "s", "g" if pay else "ink")
    a.math(m, "r > 0" if pay else "0", "e" if u == "a_1" else "n", "g" if pay else "mute")
for s, p in POS.items(): node(a, p, s, r, "a" if s in ("s_1", "s_2") else "mute")
F.save(S)

F = Fig("rlt-pg-3-chain", 460, 210, "A chain of states: one action moves right, three actions move left", "Action a₁ (solid) moves right, a₂, a₃, a₄ (dashed) move left, or stay in s₀. Only the absorbing end state pays, 1 per step.")
a = F.ax((6, 10, 448, 190), (-.38, 4.72), (-1.0, 1.2)); X = [0, .95, 1.9, 3.15, 4.25]; r = .235; names = ["s_0", "s_1", "s_2", "s_H", "s_{H+1}"]
for i in range(4):
    p, q = (X[i], 0), (X[i + 1], 0)
    if i == 2: a.text(((p[0] + q[0]) / 2, 0), "· · ·", "c", "ink"); arc(a, (p[0] + r * .8, r * .62), (p[0] + .56, r * .7), .07, "a"); arc(a, (q[0] - r * .8, -r * .62), (q[0] - .56, -r * .7), .07, "c", True); continue
    arc(a, (p[0] + r * .8, r * .62), (q[0] - r * .8, r * .7), .13, "a")
    if i < 3: arc(a, (q[0] - r * .8, -r * .62), (p[0] + r * .8, -r * .7), .13, "c", True)
loop(a, (X[0], 0), r, "c", True); loop(a, (X[4], 0), r, "a")
for x, n in zip(X, names): node(a, (x, 0), n, r, "g" if n == "s_{H+1}" else "mute")
a.text((X[4], .62), "reward 1", "n", "g", dx=-4, dy=-2); a.math(((X[0] + X[1]) / 2, .42), "a_1", "n", "a", dx=4); a.math(((X[0] + X[1]) / 2, -.42), "a_2, a_3, a_4", "s", "c"); F.save(S)
