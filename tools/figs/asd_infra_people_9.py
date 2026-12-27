"""Figure for the lesson asd-infra-people-9 (when a reviewer beats the model).   python tools/figs/asd_infra_people_9.py"""
from figlib import *
S = "ai-system-design"
T = lambda a, x, y: a * (1 - x) + (1 - a) * y          # x = override rate when the model is right, y = when it is wrong
assert abs(T(.8, .15, .20) - .72) < 1e-12 and T(.8, .15, .20) < .8 and abs(T(.8, .15, .60) - .8) < 1e-12 and T(.8, .10, .50) > .8 and T(.95, .10, .50) < .95
F = Fig("asd-infra-people-9-override", 440, 362, "Override rate on model errors against override rate on correct answers, with break-even lines for model accuracy 0.6, 0.8 and 0.95", "Break-even lines with slope a/(1 − a) for three model accuracies a. A reviewer adds accuracy only above the line of the model in use. Shaded: where a reviewer beats a model with a = 0.8. Dashed: overriding at random. The target is the one set at the end of the lesson.")
a = F.ax((50, 38, 370, 278), (0, 1), (0, 1), equal=False)
a.poly([(0, 0), (.25, 1), (0, 1)], "g", False); a.axes("", "", [0, .25, .5, .75, 1], [0, .25, .5, .75, 1], arrows=False)
for acc, col, w in ((.6, "mute", 1.6), (.8, "g", 2.4), (.95, "b", 1.8)):
    s = acc / (1 - acc); a.line([(0, 0), (1 / s, 1)], col, w)
a.line([(0, 0), (1, 1)], "mute", 1.3, True)
a.text((.685, 1), "a = 0.6", "se", "mute", 12.5, dx=-14, dy=2); a.text((.25, .88), "a = 0.8", "e", "g", 12.5, dx=-4); a.text((.05, 1), "0.95", "e", "b", 12.5, dx=2, dy=12)
a.dot((.15, .2), "c", 4.6); a.text((.15, .2), "the example: 0.72", "e", "c", 12.5, dx=12, dy=27); a.dot((.10, .50), "a", 4.6); a.text((.10, .50), "target", "e", "a", 12.5, dx=14)
a.text((.72, .62), "random", "e", "mute", 12.5, dx=-4, dy=6); a.text((.5, 0), "overrides when the model is right", "s", "ink", 12.5, dy=18); a.text((0, 1), "overrides when it is wrong", "e", "ink", 12.5, dx=-46, dy=-19)
F.save(S)
