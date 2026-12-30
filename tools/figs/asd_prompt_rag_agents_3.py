"""Figures for the lesson asd-prompt-rag-agents-3 (untrusted text).   python tools/figs/asd_prompt_rag_agents_3.py"""
from figlib import *
S = "ai-system-design"
prec = lambda p, t, f: p * t / (p * t + (1 - p) * f)
assert round(prec(.001, .95, .02), 3) == .045 and round(prec(.001, .95, .001), 2) == .49
F = Fig("asd-prompt-rag-agents-3-base", 440, 320, "Precision of a detector against the share of hostile texts, on a logarithmic axis, for false alarm rates of 2 and 0.1 percent", "Share of alarms that are right, for a detector that catches 95% of hostile texts. f is the false alarm rate. Dots: 1 hostile text in 1,000.")
a = F.ax((52, 34, 366, 232), (-4, -1), (0, 1), equal=False)
a.axes("", "", [(-4, "0.01%"), (-3, "0.1%"), (-2, "1%"), (-1, "10%")], [(0, "0"), (.25, "25%"), (.5, "50%"), (.75, "75%"), (1, "100%")], arrows=False)
a.line([(-4, .5), (-1, .5)], "mute", 1, True)
for f, c in ((.001, "a"), (.02, "c")):
    a.curve(lambda x: prec(10 ** x, .95, f), -4, -1, c, 2.2); a.dot((-3, prec(.001, .95, f)), c, 4.6)
a.text((-2.35, .83), "f = 0.1%", "w", "a", 12.5); a.text((-1.72, .40), "f = 2%", "e", "c", 12.5, dx=8)
a.text((-3, .49), "49%", "nw", "a", 12.5, dy=-4); a.text((-3, .045), "4.5%", "n", "c", 12.5, dy=-3)
a.text((-2.5, 0), "share of texts that are hostile", "s", "ink", 12.5, dy=22); a.text((-4, 1), "alarms that are right", "e", "ink", 12.5, dx=-46, dy=-19)
F.save(S)

F = Fig("asd-prompt-rag-agents-3-flow", 440, 430, "Data flow of an upload: notes go to a quarantined reader without tools, code checks the output against a schema, and only topic ids reach the privileged model, whose calls pass a gate in code", "Red: text by unknown authors. Green: ordinary code, the only place where something is allowed or refused. The words of the file never reach the model that has tools.")
a = F.ax((0, 0, 440, 430), (0, 440), (0, 430))
Y = lambda y: 430 - y
def box(x, y, w, h, c, l1, l2=""):
    a.poly([(x, Y(y)), (x + w, Y(y)), (x + w, Y(y + h)), (x, Y(y + h))], c)
    a.text((x + w / 2, Y(y + h / 2)), l1, "c", "ink", 12.5, dy=-8 if l2 else 0)
    if l2: a.text((x + w / 2, Y(y + h / 2)), l2, "c", "mute", 11.5, dy=9)
box(20, 14, 170, 46, "c", "uploaded notes", "author unknown")
box(20, 104, 170, 50, "c", "quarantined reader", "no tools, no record")
box(20, 200, 170, 50, "g", "schema check", "ids from our lists only")
box(250, 14, 170, 46, "a", "question", "logged-in student")
box(250, 200, 170, 50, "a", "privileged model", "proposes calls")
box(250, 296, 170, 50, "g", "gate", "rights of this student")
box(20, 296, 170, 50, "g", "renderer", "links built from ids")
box(250, 372, 170, 44, "b", "library, own record")
A = lambda p, q, c="ink", d=False: a.arrow((p[0], Y(p[1])), (q[0], Y(q[1])), c, 1.8, d)
A((105, 60), (105, 103), "c"); A((105, 154), (105, 199), "c"); A((190, 225), (249, 225), "g")
A((335, 60), (335, 199)); A((325, 250), (325, 295)); A((345, 295), (345, 251), "g"); A((325, 346), (325, 371), "g"); A((345, 371), (345, 347), "g")
A((250, 246), (191, 300)); A((105, 346), (105, 392), "g")
a.text((105, Y(406)), "answer to the student", "c", "ink", 12.5)
a.text((220, Y(214)), "ids", "c", "g", 12.5)
F.save(S)
