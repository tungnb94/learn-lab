"""Figure of the lesson asd-cases-2 (latency of one tutor turn).   python tools/figs/asd_cases_2.py"""
from asd_cases_2_5_lib import path
P = [("route, load context", .15, "a"), ("read the claim", .75, "b"), ("check by code", .05, "g"), ("judge (some turns)", 2.10, "c"), ("tutor, first token", .60, "a"), ("first sentence", .30, "a"), ("check the sentence", .05, "g")]
rows, t = [], 0
for lab, d, c in P: rows.append((lab, t, d, c, f"{d:.2f} s")); t += d
assert abs(t - 4.0) < 1e-9 and abs(t - 2.10 - 1.90) < 1e-9
path("asd-cases-2-path", rows, 4.2, [0, 1, 2, 3, 4], "seconds after sending",
     "Seven steps of a tutor turn drawn one after the other as bars on a time axis. The judge takes 2.1 of the 4 seconds.",
     "The longest path of our design, 4.0 seconds to the first visible sentence. Without the judge everything after it moves left and the total is 1.9 seconds. Assumed typical times, not Khan Academy's.")
