# Brief: the two post-training modules (subject `ai-agents`: `agt-finetune`, `agt-preference`)

The approved table of contents is `local/post-training-toc-draft.md`: read all of it, then write exactly what your rows say, marked
(P) proof, (C) hand calculation, (L) lab. It is private: do not quote its notes on the machine's owner or on the roadmap.
Rules for the text: `content/readings/README.md` and, for accuracy, `tools/briefs/ai-agents-readings.md` ("Accuracy rules").
Read `content/readings/ai-agents/agt-self-improving-4.html` once for tone. American spelling, own wording, plain sentences.

- **Sources.** Text of the papers and of Lambert's RLHF book (v7) is in `local/sources/text/post-training/*.txt`, PDFs in
  `local/sources/post-training/`. TRL, PEFT, bitsandbytes and CS336 pages: open them online; state the library version you read.
  A claim taken from a source is checked in that source now, with its section or table number.
- **Structure.** There is no lecture to follow: the first `<p>` names the sources of the lesson, and says so when the lesson has no single
  source. `<h3>` per idea, last section `<h3>Summary</h3>`. 3,000-5,500 words for a FULL lesson, 1,200-2,000 for a SHORT one.
- **Mathematics.** Every (P) complete, every (C) worked with its numbers. Check each number and each identity with a short Python
  script before writing it. State the assumptions a result needs and where practice breaks them.
- **Labs.** Nothing has been run on a GPU. A lab is written as: what to run (a compact, readable script or config fragment, API checked in the
  current docs), what to predict before running, what to measure, how to read the result. Say plainly in the lab that the script has
  not been run on the target card. **Never** give a measured result, loss curve, memory figure or accuracy that nobody measured. Toy experiments
  that you do run yourself (numpy, seconds on a CPU) are welcome; label them "Our own run" with sizes and seed.
  The reader lets AI write scripts: explain what every important line does and what goes wrong without it.
- **Running project**: the hint tutor for finance exam questions. Example questions are written by you, never taken from an exam body,
  a prep provider or a book. No company of the reader's, no student data.
- **Do not repeat** what the site has (list in the table of contents): link to it, `<a href="#/m/<module>/learn/<0-based index>">`.
- Other lessons of these two modules are named by topic ("the lesson on preferences"), linked if useful, never by number.
- **Figures**, one to three per lesson where a picture teaches something: rules in `tools/figs/BRIEF.md`; your own script
  `tools/figs/<lesson-id with _>.py`, drawings in `content/figs/ai-agents/`. Look at the rendered sheet before you finish.
- **Files.** `content/readings/ai-agents/<lesson-id>.html`; also `content/why/parts/<lesson-id>.json`, one object
  `{"focus": "...", "why": {...}}`: `focus` = the short overview shown above the lesson, HTML with the four parts "Watch for", "Predict before
  you read", "Leave with", "Equity-QR angle" exactly in the style of the `focus` strings in `data/ai-agents/agt-self-improving.js`; `why` = the
  box described in `content/why/README.md`. Lesson ids: `agt-finetune-1..5`, `agt-preference-1..5`.
- Do not touch other files, do not run git, do not pack (only `node tools/pack-readings.mjs --check`), no installs of large packages,
  no scratch files in the repo. Do not spawn agents. Keep experiments under a minute.
- **Report**, under 250 words: word count per lesson, claims you could not verify and what you did, corrections you made to the table of contents,
  and what the reviewer should check first.
