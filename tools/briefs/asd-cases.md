# Brief: the case studies (`asd-cases`), worked designs

Same reader, text rules and report as `tools/briefs/asd-readings.md` (read it first). The eight cases already have a brief, a timed protocol and a debrief of the public write-up. What is missing is a design to compare with:
the reader writes a doc, scores it, and then has only the company's post, which leaves most decisions out.

**What to write, per case (asd-cases-2 ... -9): one reading file, 2,500-4,000 words, `content/readings/ai-system-design/<lesson-id>.html`.**
It is opened after the reader's own doc and the write-up. Sections, in this order:
1. *Assumptions*: the numbers the brief leaves open (volumes, tokens, prices, tolerances), each marked given / from the write-up / assumed by us. Prices from the current official page, opened now and dated.
2. *A worked design*: the seven sections of the rubric, in the length a good design doc has. Requirements with numeric targets; data; request path with a latency budget that adds up; v0 and the condition for going beyond it; evaluation with
   sample sizes computed; cost per request and per user with the arithmetic; risks with detection.
3. *Two decisions that could go the other way*: for each, the alternative, the calculation or argument that decides, and the value of the input at which the answer flips. One of them carries a (P) short proof or a derivation worth keeping
   (for instance: how many labelled items to separate two versions, expected loss of a checker with given error rates, when a cascade is cheaper, sequential testing over many experiments, calibration of a learner model).
4. *What the write-up teaches that this design would have missed*, honestly, with the source's words paraphrased and linked; and what the write-up claims without evidence.
5. *Grading notes*: what earns full marks in each rubric row of asd-cases-1 for THIS case, and three weak answers that look good, with the reason.
Case-specific, no general lecture: concepts are in modules 1-9 of the subject, link them (`#/m/<module>/learn/<0-based index>`; take the order from the `lessons` array in `data/`). Modules 8 and 9 are being rewritten; ids and order stay.
Do not repeat module 10's own problems (`data/ai-system-design/q/asd-cases.js`): read them, and use other calculations.

**Lesson data.** `content/why/parts/<lesson-id>.json` = {title, minutes, links, focus, why}. Keep the present focus; correct what the reopened write-up contradicts, and add one sentence pointing to the worked design below, to be opened after the
debrief. Raise `minutes` by the reading time. Reopen each write-up: if it changed or is gone, say so in the lesson and the report. asd-cases-1 stays short: only fix it if it contradicts the rest.
Figure: one per case, the request path with the latency or cost budget, by `tools/figs/BRIEF.md` (`tools/figs/asd_cases_<n>.py`, `content/figs/ai-system-design/`). Own drawing, not the company's diagram.

Company facts only from their public pages, attributed; everything else is ours and called so. No company of the reader's, no student data. The "Running case" section stays generic (an exam-prep provider).
Own files only; no git, no packing except `node tools/pack-readings.mjs --check`, no servers, no sub-agents, no paid API calls; every number recomputed by a short script; commands under a minute; scratch files outside the repo.
