"""Figure of the lesson asd-cases-4 (building one lesson).   python tools/figs/asd_cases_4.py"""
from asd_cases_2_5_lib import path
P = [("learner state", 10, "a"), ("candidates", 25, "a"), ("features", 15, "a"), ("score 200", 5, "c"), ("choose 15", 15, "b"), ("write the log", 10, "g"), ("load the content", 40, "a")]
rows, t = [], 0
for lab, d, c in P: rows.append((lab, t, d, c, f"{d} ms")); t += d
assert t == 120
path("asd-cases-4-path", rows, 128, [0, 40, 80, 120], "milliseconds",
     "Seven steps for building a lesson as bars on a time axis, 120 milliseconds in all. Scoring by the model takes 5 of them.",
     "Building one lesson in our design: 120 milliseconds in the server, of which the model needs 5. Assumed typical times, not Duolingo's.", left=132)
