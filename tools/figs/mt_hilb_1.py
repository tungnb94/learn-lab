"""Figures of mt-hilb-1: projection on a convex set, and neutralising one factor at a time."""
import numpy as np
from figlib import Fig

# 1. nearest point of an ellipse-shaped set (found by dense search over the boundary)
F = Fig("mt-hilb-1-convex", 420, 270, alt="A point y outside a closed convex set C, its nearest point p, and an obtuse angle at p towards any other point c of the set",
        cap="The residual y − p meets every direction from p into C at 90° or more. The dashed line is the supporting line at p.")
a = F.ax((10, 10, 400, 250), x=(-2.6, 4.4), y=(-1.9, 2.5))
A = np.array([[2.1, 0.0], [0.35, 1.25]])
t = np.linspace(0, 2 * np.pi, 200001); B = (A @ np.c_[np.cos(t), np.sin(t)].T).T
y = np.array([3.4, 1.7]); p = B[np.argmin(((B - y) ** 2).sum(1))]; c = np.array([-0.9, -0.7]); n = y - p
assert ((B - p) @ n).max() < 1e-6 and (c - p) @ n < 0 and np.linalg.norm(np.linalg.solve(A, c)) < 1
a.ellipse((0, 0), ((A[0, 0], A[0, 1]), (A[1, 0], A[1, 1])), "a")
d = np.array([-n[1], n[0]]) / np.linalg.norm(n)
a.line([tuple(p - 1.9 * d), tuple(p + 1.7 * d)], "mute", 1.3, dash=True)
a.arrow(tuple(p), tuple(y), "c"); a.arrow(tuple(p), tuple(c), "b")
a.right(tuple(p), tuple(n), tuple(d))
a.dot(tuple(p)); a.dot(tuple(y)); a.dot(tuple(c))
a.math(tuple(y), "y", "ne"); a.math(tuple(p), "p", "s", dx=2, dy=4); a.math(tuple(c), "c", "w"); a.math((-1.35, 0.35), "C", "c", col="a", size=17)
a.math(tuple((p + y) / 2), "y − p", "nw", col="c")
F.save("mt")

# 2. the plane of two factors with correlation 1/sqrt 2: projecting on a-perp and b-perp in turn
F = Fig("mt-hilb-1-zigzag", 420, 300, alt="In the plane of two factors, projecting first on the line orthogonal to a and then on the line orthogonal to b zigzags towards the origin",
        cap="The part of the signal inside the plane of the two factors of the four-stock example. The joint projection removes all of it at once (the origin). Each single step lands on one line and is again exposed to the other factor.")
ax = F.ax((10, 10, 400, 280), x=(-3.6, 5.6), y=(-2.2, 5.6))
f1 = np.array([1., 1, -1, -1]); f2 = np.array([1., 0, 0, -1]); s = np.array([2., -1, 3, -4])
e1 = f1 / 2; e2 = f2 - (f2 @ e1) * e1; e2 /= np.linalg.norm(e2); co = lambda v: np.array([v @ e1, v @ e2])
u, v = co(f1) / np.linalg.norm(co(f1)), co(f2) / np.linalg.norm(co(f2)); assert abs(u @ v - 2 ** -.5) < 1e-12
P = [co(s)]
for k in range(5): P.append(P[-1] - (P[-1] @ (u, v)[k % 2]) * (u, v)[k % 2])
assert np.linalg.norm(P[-1]) < np.linalg.norm(P[-3]) and abs(np.linalg.norm(P[4]) / np.linalg.norm(P[2]) - .5) < 1e-9
pu, pv = np.array([-u[1], u[0]]), np.array([-v[1], v[0]])
ax.clip(); ax.line([tuple(-9 * pu), tuple(9 * pu)], "mute", 1.2, dash=True); ax.line([tuple(-9 * pv), tuple(9 * pv)], "mute", 1.2, dash=True); ax.clip(False)
ax.arrow((0, 0), tuple(2 * u), "a"); ax.arrow((0, 0), tuple(2 * v), "g")
for q, r in zip(P[:4], P[1:]): ax.arrow(tuple(q), tuple(r), "c", 1.6)
ax.dot(tuple(P[0])); ax.dot((0, 0), "ink", 4.2)
ax.math(tuple(2 * u), "a", "se", col="a"); ax.math(tuple(2 * v), "b", "e", col="g"); ax.text(tuple(P[0]), "start", "e", col="ink")
ax.math((0, -1.9), "⊥ a", "e", col="mute"); ax.math(tuple(-3.0 * pv if pv[1] > 0 else 3.0 * pv), "⊥ b", "ne", col="mute", dx=4)
F.save("mt"); print([q.round(3) for q in P])
