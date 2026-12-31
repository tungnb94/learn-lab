"""Figures of the lesson gpu-machine-1 (throughput and latency).   python tools/figs/gpu_machine_1.py"""
from figlib import *
S = "gpu"; L = math.log10

def upright(F):
    """units on the axes in roman, not italic"""
    F.items = [(p, t.replace('<tspan class="i">', "<tspan>") if t.startswith('<text class="t-mute"') else t) for p, t in F.items]

# our own measurement (RTX 3060, i5-14500): microseconds for y = 1.5 x on n float32 values
N = [1, 1e4, 1e5, 3e5, 1e6, 1e7, 1e8]
CPU = [1.5, 2.4, 8.9, 40.5, 134.3, 5513.6, 59876.9]; GPU = [8.7, 8.6, 9.3, 12.5, 32.9, 254.5, 2419.4]
T0, R = 8.6, 1e8 / (2419.4 - 8.6)                          # start-up cost and rate (elements per us) from the two ends
assert all(abs((T0 + n / R) / g - 1) < .30 for n, g in zip(N, GPU)) and CPU[2] < GPU[2] and CPU[3] > GPU[3]
F = Fig("gpu-machine-1-cross", 460, 320, "Time of one array operation against array length for CPU and GPU on logarithmic axes; the curves cross a little above one hundred thousand elements.",
        "Our own run. Dots: best time for y = 1.5x on n float32 values. Dashed: start-up cost plus n divided by the rate. The curves cross just above n = 100,000.")
a = F.ax((56, 14, 384, 254), (0, 8.2), (0, 5), equal=False)
a.axes("", "", [(0, "1"), (2, "100"), (4, "10^4"), (6, "10^6"), (8, "10^8")], [(0, "1 µs"), (1, "10 µs"), (2, "100 µs"), (3, "1 ms"), (4, "10 ms")], arrows=False)
a.curve(lambda x: L(T0 + 10 ** x / R), 0, 8, "a", 1.6, True)
a.line([(L(n), L(t)) for n, t in zip(N, CPU)], "b", 2)
for n, c, g in zip(N, CPU, GPU): a.dot((L(n), L(c)), "b"); a.dot((L(n), L(g)), "a")
a.text((7, L(5513.6)), "CPU, NumPy", "nw", "b"); a.text((7, L(254.5)), "GPU, CuPy", "se", "a", dy=6)
a.text((8.2, 0), "elements n", "s", dy=20, dx=-30)
upright(F); F.save(S)

# Amdahl's law
am = lambda s, x: 1 / (s + (1 - s) / x)
assert am(.1, 1e9) < 10 and abs(am(.087, 25) - 8.1) < .05 and abs(am(.1, 81) - 9) < 1e-9
F = Fig("gpu-machine-1-amdahl", 460, 300, "Overall speed-up against the speed-up of the parallel part, for serial fractions of 1, 5, 8.7, 10 and 25 percent; every curve flattens at one over the serial fraction.",
        "Amdahl's law. Dashed lines: the limits 1/s for s = 5% and 10%. Dot: our backtest (s = 8.7%, parallel part 25 times faster), measured 7.8 to 8.2.")
a = F.ax((44, 16, 396, 236), (0, 3), (0, 30), equal=False)
a.axes("", "", [(0, "1"), (1, "10"), (2, "100"), (3, "1000")], [10, 20, 30], arrows=False)
a.clip()
for s, c, d in ((.01, "g", False), (.05, "a", False), (.10, "b", False), (.25, "c", False)): a.curve(lambda x: am(s, 10 ** x), 0, 3, c, 2.2, d)
a.clip(False)
a.line([(1.2, 10), (3, 10)], "b", 1.2, True); a.line([(1.6, 20), (3, 20)], "a", 1.2, True)
a.dot((L(25), 8.0), "ink", 4.4)
a.text((1.42, 24), "s = 1%", "w", "g"); a.text((2.1, am(.05, 10 ** 2.1)), "s = 5%", "se", "a", dy=4); a.text((2.4, am(.1, 10 ** 2.4)), "s = 10%", "s", "b", dy=2); a.text((2.4, am(.25, 10 ** 2.4)), "s = 25%", "s", "c", dy=2)
a.text((1.5, 0), "speed-up of the parallel part", "s", dy=20)
F.save(S)
