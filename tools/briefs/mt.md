# Brief: subject "mt" (Signals, Information and Change Points)

Reader: a working equity quant researcher (long-only or futures-hedged books). Probability, time series, martingales, statistics and convex optimisation known. Goal: read a signal by frequency and scale, measure information in it, know when it has changed, and read kernel and wide-network papers with the maths behind them.
Wants short complete proofs of the theorems papers rely on, small hand calculations, code for the large ones. Language: English, plain and direct, British spelling. No filler.

**What to write:** the row of your lesson in the outline (never mention any local path in published files), with its header, its "link only" list and its notes on what was not verified.
(P) = complete proof with every assumption named where it is used, (C) = hand calculation, (L) = lab, (S) = exact statement, assumptions, idea, what fails without them.
FULL = `focus` overview plus a reading file of 3,000-5,500 words. SHORT = the lesson is the `focus`, 900-1,600 words with one worked calculation, no reading file.

**Rules that apply in full:** `content/readings/README.md`, `tools/SCHEMA.md`, `content/why/README.md`, `tools/figs/BRIEF.md`. Models for depth, tone and format: `content/readings/hds/hds-conc-3.html`, `data/hds/hds-conc.js`, `data/hds/q/hds-conc.js`.

## Rules for this subject
- Read the source, not memory. Source files that could not be read as text can be rendered to images with PyMuPDF (`import fitz`) in a scratch folder and looked at. If a source cannot be opened, do not cite details from it; say so in the report. Never spoof a browser; leave a site that refuses.
- The proofs in the outline were only sketched. Write each one out, check it numerically, and if a claim is false or needs another assumption, write the correct version and tell us.
- Do not re-teach what is already on the site; link it. The stochastic notes and the intraday book are separate books on the same site: look in `content/` and `data/` how existing lessons link to them, and use the same form.
- Equity examples throughout; state what depends on the sample. No invented empirical claims: every number is from a computation you ran or a source you opened. No investment advice.
- Lab data: Kenneth French daily factors and 49 industries, FRED series (download with a plain client, small files, to a folder outside the repo; never commit data; say the download date and sample), or simulation with the seed stated. No licensed, employer or private data;
  do not use or mention the reader's own files.
- Labs run in Python with numpy, scipy, pandas, statsmodels, `arch` only if installed (install nothing); runs under a minute. Lesson code is short, complete and was run.
- Refer to other modules of this subject by module name as "an earlier module" / "a later module"; links `#/m/<module>/learn/<0-based index>` are fine for this subject's own modules (`mt-spec`, `mt-info`, `mt-cp`, `mt-hilb`, `mt-dist`).
- One Fourier convention for the whole subject: frequency omega in cycles per observation, spectrum without 2 pi, so the long-run variance is f(0).
- Any filter, transform or change-point rule applied to returns: say whether it is causal; mark every full-sample fit as retrospective.
- Paid books are optional reading by chapter title only. Own words, own examples, no copied sentences, tables or figures. Never use Roitman (arXiv 2606.24937).

## Files (only your own module)
- `content/readings/mt/<lesson-id>.html` (FULL), ids `<module>-<n>`
- `data/mt/<module>.js` with complete lessons, cheatsheet and flashcards (12-18 each), 2-3 projects (one a replication where a paper allows it; run the acceptance criteria before writing them), frontier (3-5 recent papers, opened and dated);
  `data/mt/q/<module>.js` with 6-8 deep open questions and 5-7 multi-part scored problems with worked solutions. No multiple choice. Problems do not repeat a proof or example of the lesson.
- `content/why/<module>.json` in the format of the existing ones
- figures 1-3 per FULL lesson: `tools/figs/<lesson-id with _>.py`, drawings in `content/figs/mt/`
Not `data/index.js`, `subject.js`, labs, git, packing (except `node tools/pack-readings.mjs <module> --check`), servers or sub-agents. Commands under a minute. Scratch files outside the repo.
Checks: `node --check` on both data files, formulas compile in KaTeX, rubric points add up, every number recomputed by a script.

## Report (under 500 words)
Files; claims of the outline that turned out false or needed more; labs and their results; what could not be verified or opened; what the reviewer should look at first.
