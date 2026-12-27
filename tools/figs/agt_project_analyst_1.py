"""Figures for the lesson agt-project-analyst-1 (the agent loop).   python tools/figs/agt_project_analyst_1.py"""
from figlib import *
S = "ai-agents"; B, G, W = 2400, 1100, 1.25
unc = lambda n: n * B + G * n * (n - 1) / 2
def cac(n, r): return W * (B + (n - 1) * G) + r * ((n - 1) * B + G * (n - 1) * (n - 2) / 2)
assert unc(8) == 50000 and abs(cac(8, .05) - 14620) < 1e-6 and abs(cac(8, .1) - 16615) < 1e-6 and unc(1) < cac(1, .05) and unc(2) > cac(2, .05)

F = Fig("agt-project-analyst-1-cost", 440, 280, "Input cost in full-price tokens against the number of requests, without and with prompt caching", "Input tokens of the worked example, converted to full-price tokens, as the number of requests grows. The dot at 8 requests: 50,000 without caching, 14,620 with it.")
a = F.ax((60, 16, 364, 216), (0, 13), (0, 120000), equal=False); a.axes("", "", [1, 4, 8, 12], [(0, "0"), (40000, "40,000"), (80000, "80,000"), (120000, "120,000")], arrows=False)
X = range(1, 13); a.line([(n, unc(n)) for n in X], "c", 2.2); a.line([(n, cac(n, .05)) for n in X], "a", 2.4)
a.dot((8, unc(8)), "c", 4.2); a.dot((8, cac(8, .05)), "a", 4.2); a.text((9.4, unc(9.4)), "no cache", "w", "c", 12.5, dx=-10, dy=-8); a.text((11, cac(11, .05)), "cached prefix", "s", "a", 12.5, dx=-14, dy=6)
a.text((6.5, 0), "requests in one run", "s", "mute", 12, dy=18); F.save(S)

# the message list as sent in requests 1, 2 and 3
F = Fig("agt-project-analyst-1-trace", 460, 300, "The messages sent in three successive requests of one run, each request repeating the earlier ones and adding two", "The message list in three requests of one run. Every request repeats all earlier messages (gray) and adds the assistant turn and one user message with all the results (colored). Two calls in one turn get two results in one message.")
a = F.ax((0, 0, 460, 300), (0, 460), (0, 300), equal=False)
def box(x, y, w, h, c, t, new): a.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], c if new else "mute", True, 1.4); a.text((x + w / 2, y + h / 2), t, "c", c if new else "mute", 11.5)
M = [("ink", "user: question", 30), ("a", "call 1, call 2", 40), ("g", "result 1, result 2", 40), ("a", "call 3", 30), ("g", "result 3", 30)]
for j, k in enumerate((1, 3, 5)):
    x, y = 8 + 152 * j, 262; a.text((x + 70, 280), f"request {j + 1}", "c", "ink", 13)
    for i, (c, t, h) in enumerate(M[:k]): y -= h + 6; box(x, y, 140, h, c, t, i >= k - 2)
a.text((8, 66), "blue: assistant turn", "e", "a", 12, dx=-8); a.text((8, 46), "green: user turn", "e", "g", 12, dx=-8); F.save(S)
