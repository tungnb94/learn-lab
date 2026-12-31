"""Figures of mt-hilb-2: unit balls with a linear functional, and what a matrix does to the unit circle."""
import numpy as np
from figlib import Fig

W = 210
F = Fig("mt-hilb-2-balls", 3 * W, 215, panels=(0, W, 2 * W), alt="The unit balls of the l1, l2 and l-infinity norms with the point of each where the same linear function is largest",
        cap="The same direction α = (2, 1) over three unit balls. The dot is the best point of each ball; the dashed line is the best level of αᵀw. Maximum: 2, √5 and 3, the dual norms of α.")
al = np.array([2., 1]); q = np.linspace(0, 2 * np.pi, 400001); cs = np.c_[np.cos(q), np.sin(q)]
balls = [("ℓ₁", [(1, 0), (0, 1), (-1, 0), (0, -1)], (1, 0), 2.0, 1), ("ℓ₂", None, tuple(al / 5 ** .5), 5 ** .5, 2), ("ℓ∞", [(1, 1), (-1, 1), (-1, -1), (1, -1)], (1, 1), 3.0, np.inf)]
for i, (nm, poly, best, val, r) in enumerate(balls):
    N = np.linalg.norm(cs, r, axis=1); assert abs((cs @ al / N).max() - val) < 1e-6 and abs(np.dot(al, best) - val) < 1e-12
    a = F.ax((i * W + 8, 26, W - 16, 180), x=(-1.55, 1.75), y=(-1.5, 1.6)); F.title(i * W + W / 2, 18, nm)
    a.line([(-1.4, 0), (1.6, 0)], "mute", 1); a.line([(0, -1.4), (0, 1.5)], "mute", 1)
    a.poly(poly, "a") if poly else a.ellipse((0, 0), ((1, 0), (0, 1)), "a")
    a.clip(); a.line([((val - 3) / 2, 3), ((val + 3) / 2, -3)], "b", 1.5, dash=True); a.clip(False)
    a.arrow((0, 0), (.8, .4), "c"); a.math((.45, .2), "α", "s", col="c", dy=2); a.dot(best)
F.save("mt")

A = np.array([[1., 2], [2, -2]]); U, S, Vt = np.linalg.svd(A); V = Vt.T
if V[0, 0] < 0: V[:, 0] *= -1; U[:, 0] *= -1
if V[0, 1] < 0: V[:, 1] *= -1; U[:, 1] *= -1
assert np.allclose(S, [3, 2]) and np.allclose(V[:, 0], np.array([1, -2]) / 5 ** .5) and np.allclose(A @ V, U * S)
F = Fig("mt-hilb-2-map", 560, 280, panels=(0, 230), alt="The unit circle with the two right singular vectors, and its image under A, an ellipse with half axes 3 and 2",
        cap="First: the unit circle and the right singular vectors of A. Second: the image is an ellipse with half axes 3 and 2. The longest image vector has length ‖A‖ = 3.")
a = F.ax((10, 60, 210, 180), x=(-1.5, 1.5), y=(-1.35, 1.35)); a.ellipse((0, 0), ((1, 0), (0, 1)), "a")
b = F.ax((240, 20, 310, 250), x=(-3.6, 3.6), y=(-3.1, 3.1)); b.ellipse((0, 0), tuple(map(tuple, A)), "a")
for j, col in ((0, "c"), (1, "g")):
    v, w = V[:, j], S[j] * U[:, j]; a.arrow((0, 0), tuple(v), col); b.arrow((0, 0), tuple(w), col)
    a.math(tuple(v), f"v_{j + 1}", "se" if j == 0 else "ne", col=col)
    b.math(tuple(w / 2), f"Av_{j + 1}", "w" if j == 0 else "nw", col=col, dx=-2 if j == 0 else 0, dy=0 if j == 0 else -2)
F.save("mt")
