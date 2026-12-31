"""Figures of mt-hilb-3: kernel ridge by hand with the kernel min(s, t), and the length-scale of a Gaussian kernel."""
import numpy as np
from figlib import Fig

x, y = np.array([1., 2, 3]), np.array([2., 0, 3]); K = np.minimum.outer(x, x)
F = Fig("mt-hilb-3-three", 430, 270, alt="Three data points and the kernel ridge fits with kernel min(s,t) for three penalties: broken lines that flatten as the penalty grows",
        cap="Kernel min(s, t), three observations. The fit is a broken line from the origin, flat after the last point. λ = 1 is the calculation in the text.")
a = F.ax((34, 12, 380, 228), x=(0, 4.6), y=(-.35, 3.4), equal=False); a.axes("x", "", xt=(1, 2, 3, 4), yt=(1, 2, 3), origin=(0, 0))
for lam, col, d, lab in ((1e-9, "mute", True, "λ → 0"), (1, "a", False, "λ = 1"), (10, "b", False, "λ = 10")):
    al = np.linalg.solve(K + lam * np.eye(3), y); f = lambda t: float(np.minimum(t, x) @ al)
    a.line([(t, f(t)) for t in (0, 1, 2, 3, 4.1)], col, 2.2, d); a.math((4.12, f(3)), lab, "e", col=col, dx=-6)
    if lam == 1: assert np.allclose(al, [1, -1, 1]) and np.allclose([f(1), f(2), f(3)], [1, 1, 2])
for p in zip(x, y): a.dot(p, "ink", 4.2)
F.save("mt")

g = np.random.default_rng(3); X = np.sort(g.uniform(0, 10, 30)); f0 = lambda t: np.sin(t) + .15 * t; Y = f0(X) + .45 * g.normal(size=30); T = np.linspace(-2, 12, 150)
F = Fig("mt-hilb-3-length", 860, 250, panels=(0, 430), alt="Kernel ridge fits with a short and a long length-scale on the same thirty points", cap="Our own run: 30 simulated points, Gaussian kernel, λ = 0.5 in both. First: ℓ = 0.3. Second: ℓ = 1.5. Dashed: the true function. Far from the data both fits return to zero.")
k = lambda u, v, l: np.exp(-np.subtract.outer(u, v) ** 2 / (2 * l * l)); err = []
for i, l in enumerate((.3, 1.5)):
    a = F.ax((i * 430 + 28, 24, 390, 205), x=(-2, 12), y=(-1.9, 3.3), equal=False); F.title(i * 430 + 215, 16, f"ℓ = {l}")
    al = np.linalg.solve(k(X, X, l) + .5 * np.eye(30), Y); fit = k(T, X, l) @ al; err.append(np.mean((k(X, X, l) @ al - f0(X)) ** 2)); nrm = al @ k(X, X, l) @ al; print(l, "norm^2", nrm, "err", err[-1])
    a.axes("x", "", xt=(0, 5, 10), yt=(-1, 0, 1, 2, 3), origin=(-2, -1.9)); a.line([(t, f0(t)) for t in T if 0 <= t <= 10], "mute", 1.5, True)
    a.line(list(zip(T, fit)), "a", 2.2); [a.dot(p, "ink", 2.8) for p in zip(X, Y)]
    assert abs(fit[0]) < .45 and abs(fit[-1]) < .5
assert err[1] < err[0]; F.save("mt")
