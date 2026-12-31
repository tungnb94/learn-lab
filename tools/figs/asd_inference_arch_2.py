"""Figures of the lesson asd-inference-arch-2 (Little's law; delay and goodput near capacity).   python tools/figs/asd_inference_arch_2.py
The second figure and the tables of the lesson come from the token-level simulation below (about 40 s; numpy only)."""
import sys
import numpy as np
from figlib import *
S = "ai-system-design"
# one GPU, 8B model: A s per step for the weights, BK s per step and cached token, TAU s per prompt token (80% of 3.35 TB/s, 50% of 989 TFLOP/s)
A, BK, TAU = 6.0e-3, 131072 / (.8 * 3.35e12), 2 * 8.03e9 / (.5 * 989e12); D = TAU * 3000 + 400 * 3200 * BK


def lognormal(r, mean, cv, n): s2 = np.log(1 + cv * cv); return r.lognormal(np.log(mean) - s2 / 2, np.sqrt(s2), n)


def run(lam, cv=1., seed=0, nreq=6000, budget=2048, cap=457000, warm=600, closed=0):
    """continuous batching: each step gives one token to every decoding request and spends the rest of the token budget on waiting prompts, first come first served.
    Arrivals: gamma gaps with coefficient of variation cv (1 = Poisson), or `closed` clients that send the next request when the last answer ends."""
    r = np.random.default_rng(seed); pin = np.clip(lognormal(r, 3000, .5, nreq), 200, 16000).round().astype(int); out = np.clip(lognormal(r, 400, .7, nreq), 10, 4000).round().astype(int)
    arr = np.zeros(nreq) if closed else np.cumsum(r.gamma(1 / cv**2, cv**2 / lam, nreq)); avail = closed or nreq
    t = 0.; p = done = held = 0; wait, cur = [], []; idx = np.zeros(0, int); left = np.zeros(0, int); res = np.zeros(0); first, end = np.zeros(nreq), np.zeros(nreq); steps = []
    while done < nreq:
        while p < avail and arr[p] <= t: wait.append(p); p += 1
        while wait and held + pin[wait[0]] + out[wait[0]] <= cap: q = wait.pop(0); held += pin[q] + out[q]; cur.append([q, pin[q]])
        n = len(idx)
        if n == 0 and not cur: t = max(t, arr[p]); continue
        b = budget - n; pf = 0; fin = []
        while cur and b > 0:
            u = min(b, cur[0][1]); cur[0][1] -= u; b -= u; pf += u
            if cur[0][1] == 0: fin.append(cur.pop(0)[0])
        dt = A + BK * res.sum() + TAU * pf; t += dt; steps.append((dt, n))
        if n:
            res = res + 1; left = left - 1; z = left == 0
            for q in idx[z]:
                end[q] = t; held -= pin[q] + out[q]; done += 1
                if avail < nreq: arr[avail] = t; avail += 1
            idx, left, res = idx[~z], left[~z], res[~z]
        if fin: f = np.array(fin); first[f] = t; idx = np.concatenate([idx, f]); left = np.concatenate([left, out[f] - 1]); res = np.concatenate([res, pin[f] * 1.])
    s = slice(warm, nreq - 200); a = arr[s]; I = np.array(steps); o = np.argsort(I[:, 0]); c = np.cumsum(I[o, 1])
    return dict(ttft=first[s] - a, tpot=(end[s] - first[s]) / (out[s] - 1), e2e=end[s] - a, rate=(len(a) - 1) / (a[-1] - a[0]), gap99=I[o, 0][np.searchsorted(c, .99 * c[-1])])


def point(lam, cv=1., closed=0):
    X = [run(lam, cv, sd, closed=closed) for sd in ((0,) if lam and lam < 2.5 else range(4))]; g = lambda k: np.concatenate([x[k] for x in X])
    tt, tp = g("ttft"), g("tpot"); ok = ((tt <= 1.5) & (tp <= .05)).mean(); rate = np.mean([x["rate"] for x in X]); lam = lam or rate
    return dict(lam=lam, rho=lam * D, form=1e3 * A / (1 - lam * D) if lam * D < 1 else np.inf, tpot=1e3 * tp.mean(), tpot95=1e3 * np.percentile(tp, 95), gap99=1e3 * np.mean([x["gap99"] for x in X]), t50=np.percentile(tt, 50), t95=np.percentile(tt, 95), t99=np.percentile(tt, 99), ok=ok, good=ok * lam, e2e=g("e2e").mean(), inside=rate * g("e2e").mean())


if __name__ == "__main__":
    rates = (1, 2, 3, 4, 4.5, 5, 5.5, 6); P = [point(l) for l in rates]; B = [point(l, 3.) for l in rates]
    show = lambda h, R: print(h, *("  ".join(f"{k} {v:.3g}" for k, v in x.items()) for x in R), sep="\n"); print("D", D, "max", 1 / D); show("Poisson", P); show("bursty cv 3", B)
    if "closed" in sys.argv: show("closed 64", [point(0, closed=64), point(4.81)])
    for x in P[:6]: assert 1 < x["tpot"] / x["form"] < 1.3
    assert max(P, key=lambda x: x["good"])["lam"] in (4.5, 5) and max(B, key=lambda x: x["good"])["lam"] < 4.6
    F = Fig("asd-inference-arch-2-load", 860, 290, "First panel: time per token against the arrival rate. A curve and simulated dots rise slowly and then steeply near 6.2 requests per second. Second panel: requests per second within the limits. With Poisson arrivals it follows the diagonal up to 4.5 and collapses; with bursty arrivals it bends away earlier.",
            "First panel: mean time per output token, the formula (line) and our simulation (dots). Second panel: goodput under the limits of the text, for Poisson and for bursty arrivals. Our own simulation: 4 runs of 6,000 requests per point (one run below 2.5 per second).", panels=(0, 430))
    a = F.ax((48, 30, 350, 210), (0, 6.6), (0, 70), equal=False); F.title(224, 16, "Time per token, ms")
    a.axes("", "", [1, 2, 3, 4, 5, 6], [20, 40, 60]); a.text((3.3, 0), "arrivals per second", "s", "mute", 12.5, dy=18)
    a.curve(lambda l: 1e3 * A / (1 - l * D), 0, (1 - A * 1e3 / 68) / D, "a", 2.2); a.line([(1 / D, 0), (1 / D, 66)], "mute", 1.2, True); a.text((1 / D, 66), "capacity", "w", "mute", 12.5, dx=2)
    for x in P: a.dot((x["lam"], x["tpot"]), "b", 4)
    a.text((4.6, 1e3 * A / (1 - 4.6 * D)), "a / (1 − ρ)", "nw", "a", 13, dx=-4, dy=-10)
    a = F.ax((478, 30, 350, 210), (0, 6.6), (0, 6.6), equal=False); F.title(654, 16, "Goodput, requests per second")
    a.axes("", "", [1, 2, 3, 4, 5, 6], [2, 4, 6]); a.text((3.3, 0), "arrivals per second", "s", "mute", 12.5, dy=18); a.line([(0, 0), (6.4, 6.4)], "mute", 1.2, True); a.text((5.4, 5.4), "all in time", "nw", "mute", 12.5)
    for R, c, d in ((P, "a", False), (B, "c", True)):
        a.line([(0, 0)] + [(x["lam"], x["good"]) for x in R], c, 2.2, d); [a.dot((x["lam"], x["good"]), c, 3.2) for x in R]
    a.text((5.35, 3.2), "Poisson", "e", "a", 13, dx=-4); a.text((2.9, 1.9), "bursty", "c", "c", 13); F.save(S)

    # Little's law: arrivals and departures of eight requests, not in the order of arrival
    arrive = [0, 1, 1.6, 3, 4.2, 5, 6.5, 7.4]; stay = [3.2, 1.1, 3.6, 2.6, 1.0, 3.2, 1.4, 1.7]; T = 10.; leave = [x + y for x, y in zip(arrive, stay)]; assert max(leave) <= T
    N = lambda t: sum(x <= t < y for x, y in zip(arrive, leave)); ev = sorted(arrive + leave + [T]); area = sum(N(u) * (v - u) for u, v in zip(ev, ev[1:])); assert abs(area - sum(stay)) < 1e-9
    print("Little: area", area, "L", area / T, "lambda", len(stay) / T, "W", sum(stay) / len(stay))
    F = Fig("asd-inference-arch-2-little", 440, 330, "Top: eight horizontal bars, one per request, from arrival to departure. Bottom: the number of bars present at each moment, as a staircase. The two shaded areas are equal.",
            "Eight requests. Above, one bar per request from arrival to departure; below, the number present at each moment. Both shaded areas are 17.8 request-seconds: counted by rows it is λT·W, counted by columns L·T.")
    a = F.ax((50, 14, 370, 150), (0, 10.4), (0, 8.4), equal=False)
    for i, (u, v) in enumerate(zip(arrive, leave)): a.poly([(u, 7.4 - i), (v, 7.4 - i), (v, 8.1 - i), (u, 8.1 - i)], "a", w=1)
    a.text((0, 4.2), "requests", "w", "mute", 11.5, dx=4)
    a = F.ax((50, 184, 370, 110), (0, 10.4), (0, 4.4), equal=False); st = []
    for u, v in zip(ev, ev[1:]): st += [(u, N(u)), (v, N(u))]
    a.poly([(0, 0)] + st + [(T, 0)], "b", w=1.4); a.axes("", "", [(T, "T")], [1, 2, 3, 4]); a.text((5, 0), "time", "s", "mute", 12.5); a.text((9.9, 3.3), "number in the system", "nw", "ink", 12.5, dx=8); F.save(S)
