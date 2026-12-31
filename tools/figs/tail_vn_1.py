"""Figures for the lesson tail-vn-1.   python tools/figs/tail_vn_1.py"""
import numpy as np
from scipy.stats import t as student
from figlib import *
S = "tail"; LO, UP = 100 * np.log(.93), 100 * np.log(1.07)      # log returns in %

def limited(X):
    gap, R = np.zeros(X.shape[1:]), np.empty_like(X)
    for i, x in enumerate(X): w = gap + x; R[i] = np.clip(w, LO, UP); gap = w - R[i]
    return R

# ---------- one shock, three limit days
x = np.array([.5, -.8, -25, .6, -.4, 1.0, .3, -.5]); r = limited(x)
assert np.allclose(r[2:5], LO) and abs(r[5] + 2.0289) < .001 and abs(r[2:6].sum() - x[2:6].sum()) < 1e-9 and np.allclose(r[6:], x[6:])
F = Fig("tail-vn-1-run", 460, 250, "A true log price falls by 25 points in one day; the observed price falls by the daily limit on days 3, 4 and 5 and meets the true price again on day 6", "One shock of −25 on day 3 (log price in points of 1%). Solid: observed closing price. Dashed: true price. Between days 3 and 5 the distance is the hidden gap; on day 6 it is gone.")
A = F.ax((40, 14, 404, 196), (-.2, 8.3), (-28, 3), equal=False); A.axes("day", "", [(i, str(i)) for i in range(1, 9)], [-25, -20, -15, -10, -5, 0])
A.line([(i, v) for i, v in enumerate(np.r_[0, x.cumsum()])], "b", 1.8, True); A.line([(i, v) for i, v in enumerate(np.r_[0, r.cumsum()])], "a", 2.2)
for i, v in enumerate(np.r_[0, r.cumsum()]): A.dot((i, v), "a", 3)
A.arrow((3, r[:3].sum() - .8), (3, x[:3].sum() + .5), "c"); A.text((3, -21.2), "hidden gap", "e", "c"); A.text((4.35, -11.4), "observed", "e", "a"); F.save(S)

# ---------- Hill estimates against k: median over 1,000 simulated ten-year series
rng = np.random.default_rng(5); X = 3 / 3**.5 * rng.standard_t(3, (2700, 1000)); R = limited(X)[200:]; X = X[200:]; K = np.unique(np.geomspace(10, 300, 45).astype(int))
def hills(L): Z = np.log(np.sort(L, axis=0)[::-1][:400].clip(1e-9)); C = Z.cumsum(0); return np.array([np.median(C[k - 1] / k - Z[k]) for k in K])
hx, hr = hills(-X), hills(-R); assert hr[K <= 30].max() < 1e-9 and abs(hx[np.searchsorted(K, 50)] - .37) < .02 and abs(np.interp(100, K, hr) - .275) < .012
F = Fig("tail-vn-1-hill", 460, 240, "Hill estimates of the inverse tail index against the number of tail days: for the true daily moves the curve falls towards one third, for the observed returns it drops to zero below about 40 days", "Hill estimate H against k, median of 1,000 simulated ten-year series of t₃ moves with volatility 3%. Below about 40 tail days the observed series has only limit days, and H = 0. Thin line: the true value ⅓.")
A = F.ax((40, 14, 404, 190), (0, 305), (0, .55), equal=False); A.axes("k", "H", [50, 100, 150, 200, 250, 300], [.1, .2, .3, .4, .5])
A.line([(0, 1 / 3), (305, 1 / 3)], "mute", 1.1); A.line(list(zip(map(float, K), hx)), "b", 1.9, True); A.line(list(zip(map(float, K), hr)), "a", 2.2)
A.text((60, .415), "true moves", "n", "b"); A.text((72, .12), "observed returns", "e", "a"); F.save(S)

# ---------- fitted tails: medians of the experiment in the text (200 series), scale in % and index
FIT = {"b": (1.916, 4.24), "c": (1.742, 2.73), "a": (1.727, 3.01)}; g = np.geomspace(3, 40, 60)
sf = lambda s, nu: 100 * student.sf(g / s, nu); T = sf(3 / 3**.5, 3); assert np.all(sf(*FIT["b"])[g > 8] < T[g > 8]) and np.all(sf(*FIT["c"])[g > 5] > T[g > 5]) and np.max(np.abs(np.log(sf(*FIT["a"]) / T))) < .05
F = Fig("tail-vn-1-fits", 460, 270, "Probability of a true daily loss beyond a level on logarithmic axes: the fit that ignores limits lies below the truth, the Tobit fit on all days above it, the fit on restart days on the truth", "Probability (in %) that the true daily loss exceeds x, on log axes, x in %. Fits are medians over 200 simulated series. The fit on restart days cannot be told from the truth.")
A = F.ax((46, 14, 398, 214), (np.log10(3), np.log10(40)), (-2.4, 1.05), equal=False)
A.axes("x", "", [(np.log10(v), str(v)) for v in (3, 5, 7, 10, 20, 40)], [(-2, "0.01"), (-1, "0.1"), (0, "1"), (1, "10")])
A.line([(np.log10(-LO), -2.4), (np.log10(-LO), 1.05)], "mute", 1.1); A.text((np.log10(-LO), .85), "limit", "e")
for c, dash in (("b", True), ("c", True), ("a", False)): A.clip(); A.line(list(zip(np.log10(g), np.log10(sf(*FIT[c])))), c, 2, dash); A.clip(False)
A.text((np.log10(12), -1.75), "limits ignored", "w", "b"); A.text((np.log10(20), -.72), "Tobit, all days", "e", "c"); A.text((np.log10(9.5), -.02), "truth and restart days", "e", "a"); F.save(S)
