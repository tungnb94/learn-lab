"""Checks behind the numbers of the lesson tail-vn-2 (no reading file, no figure) and of the problems x5, x6 and project p3.
python tools/figs/tail_vn_2_check.py [part ...]
Parts (each runs in under a minute; no part named = a b c):
a  hand calculations: days to exit, loss factors, length of a lock, hedge and margin, settlement, Brigo-Nordio example, problems x5 and x6
b  t3 moves with volatility 2.5%: VaR of one day, of a sale in eighths and of eight days held, by Fourier transform
c  1,200,000 first limit-down closes, t3 with volatility 3%, seed 8: loss until the sale, with and without the limit (table of the lesson, project p3)
Moves are log returns in per cent; the losses of part c are simple percentages of the price at the first limit-down close, and in logs.
"""
import sys, numpy as np
from scipy.stats import norm, t as student
from scipy.optimize import brentq
parts = sys.argv[1:] or list("abc"); LO, UP = 100 * np.log(.93), 100 * np.log(1.07); S3 = 3 / 3 ** .5

if "a" in parts:
    w = np.arange(8, 0, -1) / 8; print("a. days %.0f | sum w^3 = %.4f = 81/32, root %.3f, 8^(1/3) = 2 | root of sum w^2 = %.3f, root 8 = %.3f" % (32 / (.2 * 20), (w ** 3).sum(), (w ** 3).sum() ** (1 / 3), (w ** 2).sum() ** .5, 8 ** .5))
    print("   lock: %.2f days at 7%%, 0.93^3 = %.4f, last fall %.2f%% | %.2f at 10%%, %.2f at 15%%" % (np.log(.8) / np.log(.93), .93 ** 3, 100 * (1 - .8 / .93 ** 3), np.log(.8) / np.log(.9), np.log(.8) / np.log(.85)))
    x = 1.07 ** 2 - 1; print("   hedge: %.1f contracts, margin %.1f | two limit-up days %.2f%%, pay %.2f, more margin %.2f, total %.1f | settlement %.1f%%" % (100e9 / 180e6, 17., 100 * x, 100 * x, 17 * x, 17 + 100 * x + 17 * x, 100 * (1 - .93 ** 3 / 1.07)))
    mu, sg, c = -1.5, 30., .9996; q = lambda h: -mu * h / 250 + norm.ppf(c) * sg * (h / 250) ** .5; mix = lambda v: .99 * norm.cdf((-v - mu * 10 / 250) / (sg * (10 / 250) ** .5)) + .01 * norm.cdf((-v - mu * 75 / 250) / (sg * (75 / 250) ** .5)) - (1 - c)
    print("   Brigo-Nordio (mean -1.5%%, volatility 30%% a year, 99.96%%): 10 days %.2f, 75 days %.2f, mixture %.2f; mean horizon %.2f days" % (q(10), q(75), brentq(mix, 5, 80), .99 * 10 + .01 * 75))
    f = lambda n: (n + 1) ** 2 / (4 * n); s = f(2) + f(10) + f(25); s2 = f(2) + f(10) + f(13) / 8
    print("   x5: days", 10 / 5, 10 / 1, 10 / .4, "sold after five days", 10 + 5 + 2, "| sums %.3f %.3f %.3f total %.2f factor %.2f share of C %.2f capacity %.3f | d: %.2f, %.2f, factor %.2f" % (f(2), f(10), f(25), s, (s / 3) ** (1 / 3), f(25) / s, .4 / 6.4, f(13) / 8, s2, (s2 / s) ** (1 / 3)))
    A = 25.; print("   x6: a %.2f%% (loss not yet paid in the numerator: %.2f%%) | b %.1f | c usage %.1f%% (%.1f%%), cash %.2f, contracts %.1f%%, long by %.1f" % (100 * (.9 * A - 17) / 107, 100 * (.9 * A - 17) / 117, (17 + 107 * x) / .9, 100 * 18.19 / 18, 100 * (18.19 + 7) / 25, 18.19 / .85 - 18, 100 * (1 - .85 * 18 / 18.19), 107 * (1 - .85 * 18 / 18.19)))

if "b" in parts:
    s = 2.5 / 3 ** .5; dx = .01; N = 2 ** 17; x = dx * (np.arange(N) - N // 2); w = np.arange(8, 0, -1) / 8
    def quant(weights, a):
        F = np.ones(N, complex)
        for v in weights: F *= np.fft.fft(np.fft.ifftshift(student.pdf(x / (s * v), 3) / (s * v) * dx))
        return x[np.searchsorted(np.cumsum(np.fft.fftshift(np.fft.ifft(F).real)), a)]
    for a in (.99, .999):
        one, sell, hold = s * student.ppf(a, 3), quant(w, a), quant(np.ones(8), a); print("b. VaR %.1f%%: one day %.2f, sale in eighths %.2f (factor %.2f), eight days held %.2f (factor %.2f)" % (100 * a, one, sell, sell / one, hold, hold / one))

if "c" in parts:
    rng = np.random.default_rng(int(parts[parts.index("c") + 1]) if parts[-1].isdigit() else 8); n, T = 1_200_000, 400; u = rng.uniform(0, student.cdf(LO / S3, 3), n); g1 = S3 * student.ppf(u, 3) - LO   # hidden gap after the first limit-down close (log, <= 0)
    true, gap, obs = g1.copy(), g1.copy(), np.zeros(n)        # logs of the true and of the observed price, relative to the first limit-down close
    nxt = None; free_at = np.full(n, np.nan); wait = np.zeros(n, int); e_true = np.zeros(n); l_true = np.zeros(n); e_obs = np.zeros(n); l_obs = np.zeros(n); sold = np.zeros(n, int); days = np.zeros(n, int)
    for i in range(T):
        x = S3 * rng.standard_t(3, n); true = true + x; w = gap + x; r = np.clip(w, LO, UP); gap = w - r; obs = obs + r; down = r <= LO + 1e-9
        if i == 0: nxt = true.copy()
        if i < 8: e_true += np.exp(true / 100) / 8; l_true += true / 8
        new = np.isnan(free_at) & ~down & (r < UP - 1e-9); free_at[new] = obs[new]; wait[new] = i + 1
        s = ~down & (sold < 8); e_obs[s] += np.exp(obs[s] / 100) / 8; l_obs[s] += obs[s] / 8; sold[s] += 1; days[s & (sold == 8)] = i + 1
    assert not np.isnan(free_at).any() and (sold == 8).all()
    row = lambda name, loss, extra="": print("   %-44s mean %.2f, 99%% %.1f, 99.9%% %.1f%s" % (name, loss.mean(), *np.quantile(loss, [.99, .999]), extra)); sl = lambda v: 100 * (1 - np.exp(v / 100))
    print("c. further loss after the first limit-down close, simple %%; mean hidden gap in logs %.2f (Pareto rule l/2 = %.2f)" % (-g1.mean(), -LO / 2))
    row("all at the next close, limit removed", sl(nxt), " | in logs: mean %.2f" % -nxt.mean())
    row("all at the first free close", sl(free_at), " | in logs: mean %.2f | more than one day of waiting %.3f, mean %.2f days" % (-free_at.mean(), (wait > 1).mean(), wait.mean()))
    row("in eighths, limit removed", 100 * (1 - e_true), " | in logs: mean %.2f" % -l_true.mean())
    row("in eighths on closes that are not limit-down", 100 * (1 - e_obs), " | in logs: mean %.2f | longer than eight days %.3f" % (-l_obs.mean(), (days > 8).mean()))
