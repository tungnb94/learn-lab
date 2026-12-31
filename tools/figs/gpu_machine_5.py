"""Figures of the lesson gpu-machine-5 (moving data).   python tools/figs/gpu_machine_5.py"""
from figlib import *
S = "gpu"
def rect(a, x, y, w, h, col): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], col)
F = Fig("gpu-machine-5-path", 460, 250, "Path of an array from ordinary host memory through a pinned staging buffer over PCIe into graphics memory and to the SMs, with the measured bandwidth of every step.",
        "The way of an array to the arithmetic units, with bandwidths measured on our machine (GB/s). A pinned array skips the first step.")
a = F.ax((6, 6, 448, 238), (0, 448), (0, 238)); T = lambda x, y, t, c="ink", s=12: a.text((x, y), t, "c", c, s)
a.poly([(0, 0), (208, 0), (208, 238), (0, 238)], "mute"); a.poly([(296, 0), (448, 0), (448, 238), (296, 238)], "mute")
T(104, 222, "host"); T(372, 222, "graphics card")
rect(a, 14, 146, 180, 50, "b"); T(104, 178, "ordinary array"); T(104, 161, "(pageable)")
rect(a, 14, 24, 180, 50, "g"); T(104, 56, "pinned buffer or"); T(104, 39, "pinned array")
a.arrow((104, 146), (104, 76), "ink", 2); a.text((98, 111), "CPU copy", "w", "ink", 12); a.text((110, 111), "7 to 11", "e", "ink", 12)
rect(a, 306, 24, 132, 50, "c"); T(372, 56, "graphics memory"); T(372, 39, "12 GB")
a.arrow((194, 49), (304, 49), "ink", 2); a.text((252, 66), "PCIe", "c", "ink", 12); a.text((252, 34), "17 to 24", "c", "ink", 12)
rect(a, 306, 146, 132, 50, "a"); T(372, 171, "28 SMs"); a.arrow((372, 74), (372, 144), "ink", 5); a.text((362, 111), "330", "w", "ink", 12)
F.save(S)

# our own run (first of three): k in-place passes over 256 MB, ms; transfers included on the GPU side
TI, TO, TH, TG = 256e-3 * 2 ** 20 / 1e3 / 22.3 * 1.0, 256e-3 * 2 ** 20 / 1e3 / 22.5, 2 * 268.4 / 19.8, 2 * 268.4 / 331
k = [1, 2, 3, 5, 10, 20]; C = [27, 52, 85, 154, 271, 553]; G = [26, 30, 29, 38, 40, 57]
assert abs((TI + TO) / (TH - TG) - .94) < .02
F = Fig("gpu-machine-5-passes", 460, 290, "Time of k passes over an array on CPU and GPU; the GPU line starts at 24 milliseconds and is almost flat, the CPU line rises steeply through the origin.",
        "Our own run, 256 MB array, in-place passes. Lines: the bandwidth model. Dots: measured. They cross near k = 1.")
a = F.ax((50, 14, 392, 226), (0, 11), (0, 310), equal=False)
a.axes("", "", [(0, "0"), 1, 2, 3, 5, 10], [100, 200, 300], arrows=False)
a.line([(0, 0), (11, 11 * TH)], "b", 2); a.line([(0, TI + TO), (11, TI + TO + 11 * TG)], "a", 2)
for x, c, g in zip(k[:5], C, G): a.dot((x, c), "b"); a.dot((x, g), "a")
a.text((7.2, 7.2 * TH), "CPU, six threads", "nw", "b"); a.text((7.6, 36), "GPU, transfers included", "n", "a", dy=-2); a.text((.15, 302), "ms", "e"); a.text((8, 0), "passes k", "s", dy=20)
F.save(S)
