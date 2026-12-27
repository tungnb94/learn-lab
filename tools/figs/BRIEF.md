# Drawing the figures of the written lessons

Many lessons describe a picture of the book or slides in words ("The picture. ...") but show none. We draw our own.
Pattern to copy: `tools/figs/cvx_sets.py` (library `tools/figs/figlib.py`, read its docstrings first).

1. Find every place in your lessons (`content/readings/<subject>/<lesson>.html`) that describes a figure, plot or panel: read
   the lesson around it, not only the sentence. One script per module: `tools/figs/<module with _>.py`, figure names
   `<lesson-id>-<word>`, saved with `F.save("<subject>")`.
2. Put `<!--fig <name>-->` on a line of its own after the paragraph that describes the picture (inside the same `ex`/`thm`
   box if it is in one, never inside a `<p>` or a list). Several panels described together are one figure. Change nothing else in the lesson,
   except a sentence that is wrong or no longer fits the drawing: list every such change in your report.
3. **Compute, do not trace.** The source figures are copyrighted: never open, copy or imitate their artwork. Build the picture
   from the mathematics in the lesson: curves from formulas, iterates by running the algorithm, optimal points by solving the
   problem (numpy and scipy are fine; fixed random seed). Use `assert` for each claim the picture must show (minimal, inside,
   tangent, decreasing ...).
4. Plots of numerical experiments: run your own small instance with the setup in the text. The caption then says so
   ("Our own run: ..."), with the sizes used. Where the text quotes the source's numbers and ours differ, the caption says that the
   numbers in the text are the source's. Never invent data to match. If the original data cannot be had (a real data set),
   use a synthetic one and say "synthetic" in the caption, or skip the figure and report it.
5. The picture must match the lesson's words and symbols: same names, same side, same order. Caption: one or two short sentences, Unicode math, saying
   how to read the picture, not repeating the paragraph. Say "first/second", not "left/right", for panels: they stack on phones.
6. Readable on a phone: each panel at most 460 px wide (`panels=`), labels 11.5 px or more, few of them. Colour is
   never the only cue: label curves directly or use dashes. Do not put labels on lines. For long curves use at most ~150 points; one SVG under ~40 KB.
7. Check: `python tools/figs/<module>.py`, then `python tools/figs/check.py <subject> <prefix> <your scratch folder>` and
   **look at every sheet** it writes (Read the PNG); fix overlaps, wrong shapes, unreadable labels. Then `node tools/pack-readings.mjs --check`.
   Do not run pack-readings without `--check`, make-precache, or git commands that change anything. Do not edit figlib.py, check.py or files of
   other modules: other people are working at the same time. If the library lacks something, add a helper in your own script.
8. Report: figures made per lesson, places skipped with the reason, sentences changed, anything in a lesson that your computation contradicts.
