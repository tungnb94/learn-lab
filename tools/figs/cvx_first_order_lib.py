"""Helpers shared by the cvx_first_order_*.py figure scripts: thinned long curves, log-scale plots, random instances."""
from figlib import *
import numpy as np
S = "convex-opt"


def thin(P, a, cap=150, tol=.35):
    """drop points of a long polyline that move the drawn line by less than tol pixels (Douglas-Peucker); at most cap points"""
    Q = np.array([a.px(p) for p in P])
    while True:
        keep = np.zeros(len(P), bool); keep[[0, -1]] = True; st = [(0, len(P) - 1)]
        while st:
            i, j = st.pop()
            if j - i < 2: continue
            d = Q[j] - Q[i]; L = np.hypot(*d); R = Q[i + 1:j] - Q[i]; t = np.clip(R @ d / (L * L or 1), 0, 1); e = np.hypot(*(R - t[:, None] * d).T); k = int(e.argmax())
            if e[k] > tol: k += i + 1; keep[k] = True; st += [(i, k), (k, j)]
        if keep.sum() <= cap: return [P[i] for i in np.flatnonzero(keep)]
        tol *= 1.3


def lg(v): return np.log10(np.maximum(np.asarray(v, float), 1e-300))
def series(a, k, v, col="a", w=1.8, dash=False, cap=150): a.line(thin(list(zip(map(float, k), map(float, v))), a, cap), col, w, dash)


def plot(F, box, x, y, xl, yl, xt, yt):
    """axes with the y label above the y axis and the x label under the ticks"""
    X, Y, W, H = box; a = F.ax((X, Y + 6, W, H - 6), x, y, equal=False); a.axes("", "", xt, yt)
    a.math((x[0], y[1]), yl, "ne", "mute", dx=-34, dy=-4); a.math(((x[0] + x[1]) / 2, y[0]), xl, "s", "mute", dy=17); return a


def semilog(F, box, x, dec, xl, yl, xt, step=1):
    """like plot, for log10 data: dec = (lowest, highest) power of ten; ticks 0.001 ... 1000, then powers"""
    X, Y, W, H = box; a = plot(F, (X, Y + 2, W, H - 2), x, dec, xl, yl, xt, [])
    for e in range(int(np.ceil(dec[0])), int(np.floor(dec[1])) + 1):
        if e % step: continue
        if e > dec[0]: a.line([(x[0], e), (x[1], e)], "mute", .35)
        x0, y0 = a.px((x[0], e)); a._add(f'<path class="s-mute" stroke-width="1" d="M{r1(x0 - 3)} {r1(y0)}H{r1(x0 + 3)}"/>')
        if -3 <= e <= 3: a.math((x[0], e), f"{10. ** e:g}", "w", "mute", 11.5)
        else: a.math((x[0], e), "10^{%s}" % str(e).replace("-", "−"), "w", "mute", 14)
    return a


def mi(v, f=".1f"): return format(v, f).replace("-", "−")
def best(v): return np.minimum.accumulate(v)


def pwl(seed=15, n=20, m=100):
    """minimize f(x) = max_i(a_i.x + b_i), normal data: A, b, f*, x* (from the LP). Seed 15 of 0..199 is closest to the f* = 1.1, |x*| = 0.91 of the lesson."""
    from scipy.optimize import linprog
    r = np.random.default_rng(seed); A, b = r.normal(size=(m, n)), r.normal(size=m); q = linprog(np.r_[np.zeros(n), 1], A_ub=np.c_[A, -np.ones(m)], b_ub=-b, bounds=[(None, None)] * (n + 1), method="highs"); assert q.status == 0
    return A, b, q.fun, q.x[:n]


def submax(A, b, K, step, noise=None, record=None):
    """subgradient method for max_i(a_i.x + b_i) from x = 0; step(k, f, fbest, g) -> length; returns f(x(k)), k = 1..K"""
    x = np.zeros(A.shape[1]); out = np.empty(K); fb = np.inf
    for k in range(1, K + 1):
        v = A @ x + b; j = v.argmax(); f = out[k - 1] = v[j]; fb = min(fb, f); g = A[j]; x = x - step(k, f, fb, g) * (g if noise is None else g + noise(k))
    return out


def completion(p, seed=1, n=50):
    """a PSD matrix T = B B' (B is n x p, normal) and the mask of its known entries: the diagonal and about half of the rest"""
    r = np.random.default_rng(seed); B = r.normal(size=(n, p)); M = np.triu(r.random((n, n)) < .5, 1); return B @ B.T, M | M.T | np.eye(n, dtype=bool)
def psd(X): w, V = np.linalg.eigh(X); return (V * np.maximum(w, 0)) @ V.T


FB = "f_{best}^{(k)} − f*"
KT = [0, (1000, "1000"), (2000, "2000"), (3000, "3000")]
SRC = " The numbers in the text are the source’s."
