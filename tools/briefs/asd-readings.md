# Brief: AI System Design, modules 4 and 5 rebuilt (`asd-deploy-monitor`, `asd-infra-people`)

The approved table of contents is `local/asd-toc-draft.md`: read all of it and write exactly what your rows say. (P) = complete proof with its assumptions,
(C) = worked hand calculation, (D) = design exercise with a worked answer. Text rules: `content/readings/README.md`; accuracy rules:
`tools/briefs/ai-agents-readings.md`. Tone: read `content/readings/ai-agents/agt-evaluation-3.html` once. American spelling.

**Reader.** A working equity quant researcher who also designs learning and analytics products with AI in them; lets AI write code but must be able to
explain and design every part. Small team, a few thousand users. Say what matters only at a larger scale.

**Running example**: a fictitious online course provider ("the provider", no name) with (a) an at-risk flag for students and (b) an LLM study assistant on a
hosted model. Side example: the question recommender. Every lesson adds one part to a single design document: end the lesson, before the
Summary, with `<h3>For the design document</h3>`: what the reader writes down now, with a filled-in example. All data invented and called so.

**Sources.** Spine: Kästner, *Machine Learning in Production*, https://mlip-cmu.github.io/book/ (CC BY-NC-ND: own words, own examples, never copy
or closely paraphrase, no figures). Second sources named in your rows: open and check them now. The book's text dates from late 2023: tools, LLM
practice, prices and regulation come from current pages, with the date you read them. Huyen's books are on this computer as text
(`local/sources/text/huyen-*.txt`) for checking only. A number or claim whose source you could not open is left out.
If a site refuses automated access, use another source; do not work around it.

**Lesson ids** (existing ids keep the reader's completion marks; id numbers are not the order)
- Module 4, in order 1..12: `asd-deploy-monitor-` 1, 2, 8, 3, 9, 10, 4, 5, 11, 12, 6, 7
- Module 5, in order 1..10: `asd-infra-people-` 3, 8, 1, 4, 5, 9, 6, 10, 11, 7

**What to write per lesson**
- `content/why/parts/<lesson-id>.json`: `{ "title", "minutes", "links": [{label,url}], "focus": "<html>", "why": {...} }`.
  `focus` keeps the format of the subject's present lessons (`data/ai-system-design/*.js`: Outline, Key ideas, Running case, Predict before you read, Leave with,
  Equity-QR angle). For a SHORT lesson the `focus` is the lesson: 900-1,600 words of real content with its (C) worked in it, no reading file.
  For a FULL lesson: the usual overview. `why`: rules in `content/why/README.md`.
- FULL lessons also: `content/readings/ai-system-design/<lesson-id>.html`, 3,000-5,000 words, `<h3>` per idea, last section `<h3>Summary</h3>`.
- Each lesson marked NEW and FULL also: `content/why/parts/<lesson-id>.q.json`: `{ "questions": [one deep question], "problems": [one problem] }` in the formats
  of `tools/SCHEMA.md` (ids `<lesson-id>-q`, `<lesson-id>-x`).
- Reuse what is right in the present short lesson; correct what is wrong and say so in the report.
- Do not repeat what other lessons explain; link `<a href="#/m/<module>/learn/<0-based index>">` (order above for modules 4 and 5).
- Verify every number and identity with a short Python script. One or two figures in a FULL lesson where a picture teaches something: `tools/figs/BRIEF.md`,
  script `tools/figs/<lesson-id with _>.py`, drawings in `content/figs/ai-system-design/`; look at the rendered sheets.
- Security topics are defensive only: what to protect and how to check it, no attack recipes.

Do not touch `data/`, other lessons' files or `figlib.py`; no git, no packing (only `node tools/pack-readings.mjs --check`), no agents, no scratch files in the
repo, commands under a minute.
**Report**, under 250 words: words per lesson, what you could not verify and did, changes against the table of contents, what the reviewer should check first.
