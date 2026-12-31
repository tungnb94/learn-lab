"""Checks behind the numbers of the lesson tail-vn-1 whose code is not in the lesson (no figure is drawn).
python tools/figs/tail_vn_1_check.py [part ...]
Parts (each runs in under a minute; no part named = a b c):
a  hand calculations: the shock of -25, v(a), the clipped t3 variance, Hill under a limit, table (9), the exponential example, problems x1, x2, x3
b  simulations of the text, t3 with volatility 3%: variance of h-day returns, autocorrelations, limit days, runs, one-day VaR table, ten-day VaR
c  recursion (5) against simulated blocks for k = 2; the exponential market as a queue (text: Tobit on all days; problem x4)
d  the larger run, 200 series, seed 1: six fits.  "d 0 50" does series 0 to 49 only and prints the fits, so that the run can be split
e  GARCH(1,1) moves with t6 shocks, 40 series of 20,000 days, seed 3: fitted 99% quantile of the true move
f  question q1: tail and second moment of the hidden gap for a tail index of 2.5; variance of the sum of observed returns
g  project p2 (Das): the limiting formulas and a simulation.  project p1 is checked by "h" (slow: "h 0 8", "h 8 16", "h 16 24")
All moves are log returns in per cent unless said otherwise.
"""
import sys, numpy as np
from scipy.optimize import minimize, brentq
from scipy.stats import norm, t as student
from scipy.special import zeta
args = sys.argv[1:]; parts = [a for a in args if a.isalpha()] or list("abc"); nums = [int(a) for a in args if a.isdigit()]
LO, UP = 100 * np.log(.93), 100 * np.log(1.07); S3 = 3 / 3 ** .5

def limited(X, keep=1.0, lo=LO, up=UP, gaps=False):
    gap, R, G = np.zeros(X.shape[1:]), np.empty_like(X), np.empty_like(X) if gaps else None
    for i, x in enumerate(X):
        w = keep * gap + x; R[i] = np.clip(w, lo, up); gap = w - R[i]
        if gaps: G[i] = gap
    return (R, G) if gaps else R

def t_sum_quantile(s, nu, a, n=10):                       # quantile of the sum of n days by FFT, as in the lesson
    dx = .05; x = dx * (np.arange(2 ** 15) - 2 ** 14); F = np.fft.fft(np.fft.ifftshift(student.pdf(x / s, nu) / s * dx))
    return x[np.searchsorted(np.cumsum(np.fft.fftshift(np.fft.ifft(F ** n).real)), a)]

if "a" in parts:
    x = np.array([-25, .6, -.4, 1.0]); r, g = limited(x, gaps=True); print("a. shock: observed", r.round(3), "gaps", g.round(3), "sums %.3f %.3f" % (r.sum(), x.sum()))
    v = lambda a: 2 * norm.cdf(a) - 1 - 2 * a * norm.pdf(a) + 2 * a * a * norm.sf(a); print("   v(2) %.4f root %.4f | v(1.5) %.3f v(1) %.3f" % (v(2), v(2) ** .5, v(1.5), v(1)))
    z = np.linspace(-400, 400, 4_000_001); p = student.pdf(z / S3, 3) / S3; dz = z[1] - z[0]
    for lo, up in ((-7, 7), (LO, UP)): c = np.clip(z, lo, up); m = (c * p).sum() * dz; print("   t3, volatility 3, clipped at %.2f, %.2f: variance ratio %.3f, volatility ratio %.3f" % (lo, up, ((c - m) ** 2 * p).sum() * dz / 9, (((c - m) ** 2 * p).sum() * dz / 9) ** .5))
    print("   Hill: (5/l)^3 = %.3f, mean %.4f, index %.2f | mean excess l/2 = %.2f | (9):" % ((5 / -LO) ** 3, (1 - (5 / -LO) ** 3) / 3, 3 / (1 - (5 / -LO) ** 3), -LO / 2), [round((k / (k + 1)) ** 3, 3) for k in range(1, 6)])
    L = np.array([1, 2, 7, 7, 3, .5, 1.5, 7, 4, 2]); lim = L == 7; rest = np.r_[True, ~lim[:-1]]
    print("   exponential example: exact %.2f, Tobit on all days %.2f, restart days" % (L.sum() / len(L), L.sum() / (~lim).sum()), L[rest], "%.2f" % (L[rest].sum() / (rest & ~lim).sum()))
    b = 3.5 / 2 ** .5; q = 1 - (1 + 7 / b) * np.exp(-7 / b); print("   x1: b %.3f c/b %.3f ratio %.3f root %.3f | c: %.2f %.2f" % (b, 7 / b, q, q ** .5, 9 * 1.32, (9 * 1.32) ** .5))
    c = [20000, 18600, 17300, 16100, 15900]; fl = [int(np.ceil(.93 * p / 50 - 1e-9) * 50) for p in c[:-1]]; print("   x2: floors", fl, "returns %", [round(100 * (b / a - 1), 4) for a, b in zip(c, c[1:])], "total log %.2f simple %.2f | 15,350: floor %d, %.2f%%" % (100 * np.log(c[-1] / c[0]), 100 * (c[-1] / c[0] - 1), np.ceil(.93 * 15350 / 50) * 50, 100 * (np.ceil(.93 * 15350 / 50) * 50 / 15350 - 1)))
    for lam in (.5, 1):
        gap, out = 0, []
        for e in [-30] + [0] * 6: w = lam * gap + e; out.append(float(np.clip(w, -7, 7))); gap = w - out[-1]
        print("   x3: lambda", lam, [o for o in out if o], "sum", sum(out), "| thresholds", [7 * sum(lam ** -m for m in range(k)) for k in (1, 2, 3)])
    print("   x3 c: %.3f %.3f" % ((7 / 21) ** 3, (21 / 49) ** 3))

if "b" in parts:
    rng = np.random.default_rng(11); X = S3 * rng.standard_t(3, (20200, 400)); R = limited(X)[200:]; R5 = limited(X, .5)[200:]; X = X[200:]
    hv = lambda R, h: R[: len(R) // h * h].reshape(-1, h, R.shape[1]).sum(1).var() / h
    print("b. variance of h-day returns per day, observed / true, h = 1, 5, 20, 250:", [round(float(hv(R, h) / hv(X, h)), 3) for h in (1, 5, 20, 250)], "| against 9:", [round(float(hv(R, h) / 9), 3) for h in (1, 5, 20, 250)])
    print("   half of the gap carried over:", [round(float(hv(R5, h) / hv(X, h)), 3) for h in (1, 5, 20, 250)], "| autocorrelations 1 to 3:", [round(float(np.mean((R[k:] - R.mean()) * (R[:-k] - R.mean())) / R.var()), 3) for k in (1, 2, 3)])
    print("   limit-down days in 2,500 days: %.1f, first days of a run %.1f (exact for one day: %.1f)" % (2500 * (R <= LO + 1e-9).mean(), 2500 * ((R[1:] <= LO + 1e-9) & (R[:-1] > LO + 1e-9)).mean(), 2500 * student.cdf(LO / S3, 3)))
    def runs(R):
        d = (R <= LO + 1e-9); n = np.zeros(R.shape[1], dtype=int); reach = np.zeros(12)
        for row in d: n = np.where(row, n + 1, 0); reach += np.bincount(n.clip(max=11), minlength=12)   # reach[k]: days that are the k-th limit-down day of a run
        return [round(float(reach[k + 1] / reach[k]), 3) for k in range(1, 6)], reach[1:7].astype(int)
    print("   one more limit-down day, t3:", *runs(R)); Z = limited(4 * rng.standard_normal((20000, 5000)).astype(np.float32).astype(float)); print("   normal, volatility 4 (100 million days):", *runs(Z)); del Z
    L = -R.ravel(); T = lambda a: -S3 * student.ppf(1 - a, 3); q = np.quantile(L, [.95, .975, .99, .999]); qt = student.ppf(.975, 3)
    print("   one-day VaR 95, 97.5, 99, 99.9: true", [round(float(T(a)), 2) for a in (.95, .975, .99, .999)], "observed", q.round(2), "| ES 97.5: true %.2f observed %.2f" % (S3 * student.pdf(qt, 3) / .025 * (3 + qt * qt) / 2, L[L >= q[1]].mean()))
    t10 = [t_sum_quantile(S3, 3, a) for a in (.99, .999)]; ten = lambda R: -R[: len(R) // 10 * 10].reshape(-1, 10, R.shape[1]).sum(1)
    R8 = R.reshape(8, 2500, -1).transpose(1, 0, 2).reshape(2500, -1); Y = ten(R8); ov = np.lib.stride_tricks.sliding_window_view(R8, 10, axis=0).sum(-1)      # 3,200 samples of ten years
    print("   ten days: true 99%% %.1f, 99.9%% %.1f | root 10 times %.2f = %.1f, times %.2f = %.1f (%.1f%% above) | limit below the true one-day VaR by %.1f%%" % (*t10, -LO, 10 ** .5 * -LO, T(.99), 10 ** .5 * T(.99), 100 * (10 ** .5 * T(.99) / t10[0] - 1), 100 * (1 + LO / T(.99))))
    print("   99%% quantile of observed ten-day losses in ten-year samples, median: %.1f (250 separate blocks), %.1f (overlapping); all days pooled %.1f" % (np.median(np.quantile(Y, .99, axis=0)), np.median(np.quantile(-ov, .99, axis=0)), np.quantile(ten(R), .99)))
    rng = np.random.default_rng(5); X = S3 * rng.standard_t(3, (2700, 1000)); Rr = limited(X)[200:]; X = X[200:]; hc, ht, ho = [], [], []          # the series of the Hill figure
    for j in range(1000):
        r = Rr[:, j]; L = np.sort(-r[np.r_[True, (r[:-1] > LO + 1e-9) & (r[:-1] < UP - 1e-9)]])[::-1]; y = np.log(L[:100] / L[100]); hc.append(y.sum() / (L[:100] < -LO - 1e-9).sum())
        T = np.sort(-X[:, j])[::-1]; ht.append(np.log(T[:100] / T[100]).mean()); O = np.sort(-r)[::-1]; ho.append(np.log(O[:100] / O[100]).mean())
    print("   Hill, k = 100, medians of 1,000 ten-year series: corrected on restart days %.3f, true moves %.3f, observed returns %.3f" % (np.median(hc), np.median(ht), np.median(ho)))

if "c" in parts:
    s, D = S3, .03; G = -D * np.arange(4000); W = np.full(4000, D); W[0] = D / 2; f = lambda x: student.pdf(x / s, 3) / s     # gap grid g <= 0
    q1 = f(G + LO); q2 = (f(G[:, None] - G[None, :] + LO) * W) @ q1; Lk = lambda r, q: float(W @ (q * f(r - G)))
    rng = np.random.default_rng(2); n = 30_000_000; X = s * rng.standard_t(3, (3, n)); k2 = (X[0] <= LO) & (X[0] + X[1] <= 2 * LO); r = X.sum(0)[k2] - 2 * LO; h = .25
    print("c. recursion (5), k = 2, density of (two limit-down days, then r), times 1e6, at r = -5, -2, 0, 3:")
    print("   grid      ", [round(1e6 * Lk(x, q2), 3) for x in (-5, -2, 0, 3)]); print("   simulation", [round(1e6 * np.mean(np.abs(r - x) < h) * len(r) / n / (2 * h), 3) for x in (-5, -2, 0, 3)], "from %d blocks; standard error about %.0f%%" % (len(r), 100 / (np.mean(np.abs(r) < h) * len(r)) ** .5))
    print("   k = 1 at r = 0: grid %.3f, simulation %.3f (times 1e4)" % (1e4 * Lk(0, q1), 1e4 * np.mean((X[0] <= LO) & (np.abs(X[0] + X[1] - LO) < h)) / (2 * h)))
    b, l, n = 3.5, 7., 4_000_000; rho = brentq(lambda r: r - np.exp(-(1 - r) * l / b), 1e-9, .9); X = rng.exponential(b, n); gap = 0.; Lo = np.empty(n)
    for i in range(n): w = gap + X[i]; Lo[i] = w if w < l else l; gap = w - Lo[i]
    lim = Lo >= l; rest = np.r_[True, ~lim[:-1]]; first = lim[1:] & ~lim[:-1]; idx = np.flatnonzero(lim[:-1]); run = np.zeros(n, dtype=int)
    for i in range(1, n): run[i] = run[i - 1] + 1 if lim[i] else 0
    print("   queue, l/b = 2: rho %.4f, simulated share of limit days %.4f | Tobit on all days -> %.3f, theory b/(1-rho) = %.3f | exact %.3f" % (rho, lim.mean(), Lo.sum() / (~lim).sum(), b / (1 - rho), Lo.sum() / n))
    print("   restart days: share %.4f, estimate %.3f | information ratio %.3f, variance %.2f, standard error +%.0f%%" % (rest.mean(), Lo[rest].sum() / (rest & ~lim).sum(), (1 - rho) * (1 - np.exp(-2)), 1 / ((1 - rho) * (1 - np.exp(-2))), 100 * (((1 - rho) * (1 - np.exp(-2))) ** -.5 - 1)))
    print("   P(limit | limit yesterday): balance %.3f, simulated %.3f | after a run of 1, 2, 3, 4 days:" % ((rho - (1 - rho) * np.exp(-2)) / rho, lim[idx + 1].mean()), [round(float(lim[1:][run[:-1] == k].mean()), 3) for k in (1, 2, 3, 4)], "| 3 exp(-2) = %.3f, P(X >= l) = %.3f" % (3 * np.exp(-2), np.exp(-2)))
    e = np.array([Lo[i * 4000:(i + 1) * 4000] for i in range(1000)]); m = np.array([lim[i * 4000:(i + 1) * 4000] for i in range(1000)]); rs = np.c_[np.ones(1000, bool), ~m[:, :-1]]
    print("   1,000 samples of 4,000 days: variance of the restart-day estimate / variance of the exact one = %.2f" % (((e * rs).sum(1) / (rs & ~m).sum(1)).var() / (e.sum(1) / 4000).var()))

# ---------- the fits of the lab (same functions, in units of 1, as in the lesson)
lo, up = np.log(.93), np.log(1.07)
side = lambda r: (r >= up - 1e-9).astype(int) - (r <= lo + 1e-9)
logf = lambda x, s, nu: student.logpdf(x / s, nu) - np.log(s)
def tobit(p, r):
    s, nu = np.exp(p); d = side(r); return logf(r[d == 0], s, nu).sum() + (d < 0).sum() * student.logcdf(lo / s, nu) + (d > 0).sum() * student.logsf(up / s, nu)
restart_days = lambda r: r[np.r_[True, side(r)[:-1] == 0]]
D = .006; G = D * np.arange(200); W = np.full(200, D); W[0] = D / 2; I, J = np.ogrid[:200, :200]
def split(r):
    d, free, runs, path = side(r), [], [], ()
    for x, b in zip(r, d):
        if b: path += (int(b),)
        elif path: runs.append((path, x)); path = ()
        else: free.append(x)
    return np.array(free), runs
def exact(p, free, runs, keep=1.0):                      # keep < 1: recursion of project p1 (the gap is multiplied by keep each night)
    if len(p) == 3: keep = p[2]; p = p[:2]
    s, nu = np.exp(p); f = lambda x: np.exp(logf(x, s, nu)); lim = {1: up, -1: lo}
    move = {(b, c): f(b * G[:, None] - keep * c * G[None, :] + lim[b]) * W for b in lim for c in lim}; first = {b: f(b * G + lim[b]) for b in lim}
    def dens(path): return first[path[0]] if len(path) == 1 else move[path[-1], path[-2]] @ dens(path[:-1])
    return logf(free, s, nu).sum() + sum(np.log(W @ (dens(q) * f(x - keep * q[-1] * G))) for q, x in runs)
def totals(p, free, runs):                               # density of the total of a run, the second factor of (6) dropped
    s, nu = np.exp(p); dx = .001; x = dx * (np.arange(2 ** 13) - 2 ** 12); F = np.fft.fft(np.fft.ifftshift(np.exp(logf(x, s, nu)) * dx)); out = logf(free, s, nu).sum()
    for q, r in runs:
        tot = r + sum(lo if b < 0 else up for b in q); out += np.log(max(np.interp(tot, x, np.fft.fftshift(np.fft.ifft(F ** (len(q) + 1)).real) / dx), 1e-300))
    return out
plain = lambda p, r: logf(r, *np.exp(p)).sum()
fit = lambda loglik, *data: np.exp(minimize(lambda p: -loglik(p, *data), np.log([.015, 4]), method="Nelder-Mead", options={"xatol": 1e-3, "fatol": 1e-3}).x)
def ten_day_var(s, nu, a=.99):
    dx = .0005; x = dx * (np.arange(2 ** 15) - 2 ** 14); F = np.fft.fft(np.fft.ifftshift(np.exp(logf(x, s, nu)) * dx)); return x[np.searchsorted(np.cumsum(np.fft.fftshift(np.fft.ifft(F ** 10).real)), a)]

if "d" in parts:
    rng = np.random.default_rng(1); X = .03 / 3 ** .5 * rng.standard_t(3, (2700, 200)); R = limited(X, lo=lo, up=up)[200:]; X = X[200:]; a, b = nums or (0, 200); truth = ten_day_var(.03 / 3 ** .5, 3)
    M = (("true moves, no limit", plain, lambda j: (X[:, j],)), ("limits ignored", plain, lambda j: (R[:, j],)), ("Tobit, all days", tobit, lambda j: (R[:, j],)), ("total of runs, factor dropped", totals, lambda j: split(R[:, j])),
         ("Tobit, restart days", tobit, lambda j: (restart_days(R[:, j]),)), ("exact likelihood", exact, lambda j: split(R[:, j])))
    print("d. series %d to %d of 200, seed 1; scale in %%, index, relative error of the ten-day VaR" % (a, b - 1))
    for name, f, data in M:
        P = np.array([fit(f, *data(j)) for j in range(a, b)]); V = np.array([ten_day_var(*p) for p in P]) / truth - 1
        print("   %-30s scale %.3f index %.2f (%.2f to %.2f)  VaR error: rms %.1f%%, median %+.1f%%" % (name, 100 * np.median(P[:, 0]), np.median(P[:, 1]), *np.quantile(P[:, 1], [.05, .95]), 100 * (V ** 2).mean() ** .5, 100 * np.median(V)))
        if nums: print("      FITS", name, "|", " ".join("%.5f,%.3f" % tuple(p) for p in P))

if "e" in parts:
    rng = np.random.default_rng(3); n, m = 20200, 40; Z = rng.standard_t(6, (n, m)) / 1.5 ** .5; X = np.empty((n, m)); h = np.full(m, 9e-4)
    for i in range(n): X[i] = h ** .5 * Z[i]; h = 9e-4 * .02 + .08 * X[i] ** 2 + .90 * h
    R = limited(X, lo=lo, up=up)[200:]; X = X[200:]; q = lambda p: -100 * p[0] * student.ppf(.01, p[1]); out = {}
    for name, f, data in (("true moves", plain, lambda j: (X[:, j],)), ("restart days", tobit, lambda j: (restart_days(R[:, j]),)), ("Tobit, all days", tobit, lambda j: (R[:, j],)), ("limits ignored", plain, lambda j: (R[:, j],))):
        out[name] = np.median([q(fit(f, *data(j))) for j in range(m)])
    print("e. GARCH, volatility %.2f%%, share of limit days %.4f; fitted 99%% quantile, median of 40 series:" % (100 * X.std(), (side(R) != 0).mean()), {k: round(float(v), 2) for k, v in out.items()}, "| empirical 99%% quantile of the true moves %.2f" % (-100 * np.quantile(X, .01)))

if "f" in parts:
    al, s = 2.5, 3 * (.5 / 2.5) ** .5; rng = np.random.default_rng(4); K = student.sf(1e4 / s, al) * 1e4 ** al; n, m = 4000, 5000       # P(X > x) ~ K x^-al
    X = s * rng.standard_t(al, (n, m)); R, G = limited(X, gaps=True); g = G[500:].ravel(); C = K / (UP * (al - 1)); xs = (20, 50, 100, 200, 400)
    print("f. t with 2.5 degrees of freedom, volatility 3, limits %.2f and %.2f; P(X > x) ~ %.2f x^-2.5; %d gaps pooled over days and series" % (LO, UP, K, len(g)))
    print("   P(G > x) / (K x^(1-al) / (u (al-1))) at x = 20, 50, 100, 200, 400:", [round(float((g > x).mean() / (C * x ** (1 - al))), 2) for x in xs], "| numbers of gaps above x:", [int((g > x).sum()) for x in xs])
    print("   E[G^2; 0 < G <= c] for c = 50, 100, 200, 400, 800:", [round(float((g ** 2 * ((g > 0) & (g <= c))).mean()), 2) for c in (50, 100, 200, 400, 800)], "| grows like c^(3-al): the stationary gap has no second moment")
    for k in (250, 1000, 4000): print("   n = %4d: Var(sum of R) / Var(sum of X) = %.4f,  E G_n^2 / n = %.4f (noisy)" % (k, R[:k].sum(0).var() / X[:k].sum(0).var(), (G[k - 1] ** 2).mean() / k))

if "g" in parts:
    B = lambda lam, j: sum(lam ** -m for m in range(j + 1)); Zf = lambda lam, nu: sum(B(lam, j) ** -nu for j in range(400)) if lam < 1 else zeta(nu)
    def M(lam, nu):
        tot = 0
        for j in range(400):
            A = lam ** j * B(lam, j); tot += B(lam, j) ** -nu * lam * A / (nu - 1) * (1 - (1 + 1 / (lam * A)) ** (1 - nu))
        return tot / Zf(lam, nu)
    le = brentq(lambda l: 1 - 1 / Zf(l, 3) - 217 / 1494, .5, .999)
    print("g. lambda_eff %.3f | bound 1 - 1/zeta(3) = %.3f | M(1/2, 3) %.3f, persistence %.4f | persistence at 3.5:" % (le, 1 - 1 / zeta(3), M(.5, 3), 1 - 1 / Zf(.5, 3)), [round(1 - 1 / Zf(l, 3.5), 4) for l in (.4, .6, .8)], "| M(0.942, 3) %.3f" % M(.942, 3))
    rng = np.random.default_rng(6)
    for C in (.2, .5):
        up_n = nxt = again = 0
        for _ in range(8):
            E = .01 * rng.standard_t(3, (2000, 2500)); R = limited(E, .5, -C, C); u = R[:-1] >= C; up_n += u.sum(); nxt += R[1:][u].sum(); again += (R[1:][u] >= C).sum()
        print("   limit %.1f, 4e7 days: %d upper-limit closes, persistence %.4f, mean next-day return / limit %.3f" % (C, up_n, again / up_n, nxt / up_n / C))

if "h" in parts:
    a, b = nums or (0, 24); rng = np.random.default_rng(7); X = .03 / 3 ** .5 * rng.standard_t(3, (2700, 24)); print("h. project p1, stocks %d to %d of 24, seed 7: estimate of the carried-over share, likelihood-ratio statistic of share = 1, index" % (a, b - 1))
    for keep in (1.0, .5):
        R = limited(X, keep, lo, up)[200:]; out = []
        for j in range(a, b):
            d = split(R[:, j]); nll = lambda p: -exact(p, *d); p0 = minimize(nll, np.log([.015, 4]), method="Nelder-Mead", options={"xatol": 1e-3, "fatol": 1e-3})
            p1 = minimize(lambda p: nll(p) if 0 < p[2] <= 1.3 else 1e9, np.r_[p0.x, .8], method="Nelder-Mead", options={"xatol": 1e-3, "fatol": 1e-3}); out.append((p1.x[2], 2 * (p0.fun - p1.fun), np.exp(p1.x[1])))
        o = np.array(out); print("   true share %.1f: mean %.3f, sd %.3f, rejections %d of %d, median index %.2f | RESULTS" % (keep, o[:, 0].mean(), o[:, 0].std(), (o[:, 1] > 3.84).sum(), len(o), np.median(o[:, 2])), " ".join("%.3f,%.2f,%.2f" % tuple(r) for r in o))
